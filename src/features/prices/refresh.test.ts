import { readFileSync } from 'fs';
import { join } from 'path';
import { FetchError, type FetchText } from './http';
import { refresh } from './refresh';
import { SOURCES } from './sources';
import type { AssetId } from './assets';
import type { Quote } from './types';
import { isValidQuote } from './validate';

const fixtures: Record<string, string> = {
  'https://finans.truncgil.com/v4/today.json': 'truncgil-v4.json',
  'https://static.altinkaynak.com/public/Gold': 'altinkaynak-gold.json',
  'https://static.altinkaynak.com/public/Currency': 'altinkaynak-currency.json',
  'https://www.tcmb.gov.tr/kurlar/today.xml': 'tcmb-today.xml',
};
const body = (url: string) =>
  readFileSync(join(__dirname, 'sources', '__fixtures__', fixtures[url] ?? ''), 'utf8');

const serve =
  (down: string[] = [], override: Record<string, string> = {}): FetchText =>
  async (url) => {
    if (down.some((host) => url.includes(host))) throw new FetchError('network');
    return override[url] ?? body(url);
  };

const NOW = 1_000_000;
const none = new Map<AssetId, Quote>();
const sourceOf = (quotes: Quote[], asset: AssetId) => quotes.find((q) => q.asset === asset)?.source;

describe('isValidQuote', () => {
  const q = { asset: 'USD' as const, bid: 500_000, ask: 501_000, sourceTime: null };
  const cached: Quote = { ...q, source: 'truncgil', fetchedAt: 0 };
  it('accepts a sane quote', () => expect(isValidQuote(q, cached)).toBe(true));
  it('rejects zero, bid above ask, and jumps over 20%', () => {
    expect(isValidQuote({ ...q, bid: 0 }, undefined)).toBe(false);
    expect(isValidQuote({ ...q, bid: 502_000 }, undefined)).toBe(false);
    expect(isValidQuote({ ...q, bid: 601_000, ask: 602_000 }, cached)).toBe(false);
    expect(isValidQuote({ ...q, bid: 599_000, ask: 600_000 }, cached)).toBe(true);
  });
});

describe('refresh', () => {
  it('takes every asset from the first source when all are up', async () => {
    const r = await refresh(SOURCES, serve(), none, () => NOW);
    expect(r.quotes).toHaveLength(8);
    expect(r.quotes.every((q) => q.source === 'truncgil' && q.fetchedAt === NOW)).toBe(true);
    expect(r.offline).toBe(false);
  });

  it('falls back per asset when the first source is down', async () => {
    const r = await refresh(SOURCES, serve(['truncgil']), none, () => NOW);
    expect(r.quotes).toHaveLength(8);
    expect(sourceOf(r.quotes, 'GOLD_GRAM')).toBe('altinkaynak');
    expect(r.statuses.find((s) => s.source === 'truncgil')).toMatchObject({
      lastSuccessAt: null,
      lastError: 'network',
    });
  });

  it('falls back to TCMB for currencies when both dealers are down', async () => {
    const r = await refresh(SOURCES, serve(['truncgil', 'altinkaynak']), none, () => NOW);
    expect(r.quotes.map((q) => q.asset).sort()).toEqual(['EUR', 'GBP', 'USD']);
    expect(sourceOf(r.quotes, 'USD')).toBe('tcmb');
  });

  it('skips an invalid price from the first source for that asset only', async () => {
    const bad = JSON.parse(body('https://finans.truncgil.com/v4/today.json'));
    bad.USD.Buying = 0;
    const r = await refresh(
      SOURCES,
      serve([], { 'https://finans.truncgil.com/v4/today.json': JSON.stringify(bad) }),
      none,
      () => NOW,
    );
    expect(sourceOf(r.quotes, 'USD')).toBe('altinkaynak');
    expect(sourceOf(r.quotes, 'EUR')).toBe('truncgil');
  });

  it('marks a source invalid when its price jumps against the cache', async () => {
    const cached = new Map<AssetId, Quote>([
      [
        'GOLD_GRAM',
        {
          asset: 'GOLD_GRAM',
          bid: 40_000_000,
          ask: 40_100_000,
          sourceTime: null,
          source: 'truncgil',
          fetchedAt: 0,
        },
      ],
    ]);
    const r = await refresh(SOURCES, serve(), cached, () => NOW);
    expect(sourceOf(r.quotes, 'GOLD_GRAM')).toBeUndefined();
    expect(r.statuses.find((s) => s.source === 'truncgil')?.lastError).toBe('invalid');
  });

  it('shows decided prices before a slow source answers', async () => {
    let release = () => {};
    const tcmbAnswered = new Promise<void>((resolve) => (release = resolve));
    const slowTcmb: FetchText = async (url) => {
      if (url.includes('tcmb')) await tcmbAnswered;
      return body(url);
    };
    const shown: Quote[] = [];
    const done = refresh(
      SOURCES,
      slowTcmb,
      none,
      () => NOW,
      (q) => shown.push(...q),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(shown).toHaveLength(8);
    release();
    expect((await done).quotes).toEqual(shown);
  });

  it('reports offline when every source has no connection', async () => {
    const r = await refresh(SOURCES, serve(['truncgil', 'altinkaynak', 'tcmb']), none, () => NOW);
    expect(r.quotes).toHaveLength(0);
    expect(r.offline).toBe(true);
  });
});
