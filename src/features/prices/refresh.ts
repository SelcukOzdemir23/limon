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
 * Fetches every source in parallel, then for each asset takes the first valid quote in
 * its source order (contracts/source-adapter.md, fallback contract).
 */
export async function refresh(
  sources: readonly SourceAdapter[],
  fetchText: FetchText,
  cached: ReadonlyMap<AssetId, Quote>,
  now: () => number,
): Promise<RefreshResult> {
  const outcomes = new Map<SourceId, Outcome>(
    await Promise.all(sources.map(async (s) => [s.id, await load(s, fetchText)] as const)),
  );
  const fetchedAt = now();
  const invalid = new Set<SourceId>();
  const quotes: Quote[] = [];

  for (const { id: asset } of ASSETS) {
    for (const source of sourceOrder(asset, sources)) {
      const outcome = outcomes.get(source.id);
      const raw = outcome?.ok ? outcome.quotes.find((q) => q.asset === asset) : undefined;
      if (!raw) continue;
      if (!isValidQuote(raw, cached.get(asset))) {
        invalid.add(source.id);
        continue;
      }
      quotes.push({ ...raw, source: source.id, fetchedAt });
      break;
    }
  }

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
