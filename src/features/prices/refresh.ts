import { ASSETS, type AssetId } from './assets';
import { FetchError, type FetchText } from './http';
import { sourceOrder } from './sources';
import {
  ParseError,
  type ErrorKind,
  type Quote,
  type RawQuote,
  type SourceAdapter,
  type SourceId,
  type SourceStatus,
} from './types';
import { isValidQuote } from './validate';

type Outcome = { ok: true; quotes: RawQuote[] } | { ok: false; error: ErrorKind };

export type RefreshResult = {
  /** Newly accepted quotes, one per asset at most. */
  quotes: Quote[];
  statuses: SourceStatus[];
  /** Every source failed with a network or timeout error. */
  offline: boolean;
};

async function load(source: SourceAdapter, fetchText: FetchText): Promise<Outcome> {
  try {
    const bodies = await Promise.all(source.urls.map((url) => fetchText(url)));
    return { ok: true, quotes: source.parse(bodies) };
  } catch (error) {
    if (error instanceof FetchError) return { ok: false, error: error.kind };
    if (error instanceof ParseError) return { ok: false, error: 'parse' };
    throw error;
  }
}

/**
 * Fetches every source in parallel; for each asset takes the first valid quote in its
 * source order (contracts/source-adapter.md, fallback contract). An asset is decided as
 * soon as every source before the winning one has answered, and `onQuotes` receives it
 * then, so one slow source never holds back prices another source already gave.
 */
export async function refresh(
  sources: readonly SourceAdapter[],
  fetchText: FetchText,
  cached: ReadonlyMap<AssetId, Quote>,
  now: () => number,
  onQuotes?: (quotes: Quote[]) => void,
): Promise<RefreshResult> {
  const outcomes = new Map<SourceId, Outcome>();
  const decided = new Map<AssetId, Quote>();
  const invalid = new Set<SourceId>();

  const decide = () => {
    const fresh: Quote[] = [];
    for (const { id: asset } of ASSETS) {
      if (decided.has(asset)) continue;
      for (const source of sourceOrder(asset, sources)) {
        const outcome = outcomes.get(source.id);
        if (!outcome) break; // a preferred source is still loading
        const raw = outcome.ok ? outcome.quotes.find((q) => q.asset === asset) : undefined;
        if (!raw) continue;
        if (!isValidQuote(raw, cached.get(asset))) {
          invalid.add(source.id);
          continue;
        }
        const quote: Quote = { ...raw, source: source.id, fetchedAt: now() };
        decided.set(asset, quote);
        fresh.push(quote);
        break;
      }
    }
    if (fresh.length > 0) onQuotes?.(fresh);
  };

  await Promise.all(
    sources.map(async (source) => {
      outcomes.set(source.id, await load(source, fetchText));
      decide();
    }),
  );
  const fetchedAt = now();
  const quotes = ASSETS.flatMap(({ id }) => decided.get(id) ?? []);

  const statuses = sources.map((source): SourceStatus => {
    const outcome = outcomes.get(source.id);
    const error: ErrorKind | null =
      outcome && !outcome.ok ? outcome.error : invalid.has(source.id) ? 'invalid' : null;
    return {
      source: source.id,
      lastSuccessAt: outcome?.ok ? fetchedAt : null,
      lastErrorAt: error ? fetchedAt : null,
      lastError: error,
    };
  });

  const offline =
    sources.length > 0 &&
    [...outcomes.values()].every((o) => !o.ok && (o.error === 'network' || o.error === 'timeout'));

  return { quotes, statuses, offline };
}
