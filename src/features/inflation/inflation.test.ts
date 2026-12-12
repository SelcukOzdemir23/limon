import { add, div, eq, frac, mul, sub, type Fraction } from '@/features/ledger/fraction';
import type { Holding, Transaction } from '@/features/ledger/types';
import bundled from './cpi.json';
import { factor, readIndex, type IndexFile, type PriceIndex } from './priceIndex';
import { realHolding, realTotal } from './real';

const file = (over: Partial<IndexFile> = {}): IndexFile => ({
  index: 'Test index',
  website: 'https://example.org',
  license: 'CC BY 4.0',
  updated: '2026-12-12',
  link: '2025-12',
  old: {
    base: '2015=100',
    dataset: 'o',
    months: { '2025-10': '50.0', '2025-11': '80.0', '2025-12': '100.0' },
  },
  new: { base: '2025=100', dataset: 'n', months: { '2025-12': '10.0', '2026-01': '12.5' } },
  ...over,
});

const index = (): PriceIndex => {
  const i = readIndex(file());
  if (!i) throw new Error('index did not read');
  return i;
};

let nextId = 1;
const tx = (
  side: Transaction['side'],
  date: string,
  quantity: number,
  lira: number,
): Transaction => {
  const id = nextId++;
  return {
    id,
    asset: 'GOLD_QUARTER',
    side,
    date,
    quantity,
    unitPrice: lira * 10_000,
    note: null,
    createdAt: id,
  };
};
const lira = (n: number): Fraction => frac(BigInt(n * 10_000));
const held = (quantity: number, value: number): Holding => ({
  asset: 'GOLD_QUARTER',
  quantity: BigInt(quantity),
  cost: lira(0),
  averageCost: null,
  realised: lira(0),
  quote: null,
  value: lira(value),
  gain: null,
  gainPercent: null,
});
const same = (a: Fraction | null | undefined, b: Fraction) => expect(a && eq(a, b)).toBe(true);

describe('readIndex', () => {
  test('1. a valid file runs from the first old month to the last new one', () => {
    const i = index();
    expect([i.first, i.last]).toEqual(['2025-10', '2026-01']);
  });
  test('2. an old month reads exactly', () => same(index().values.get('2025-11'), frac(80n)));
  test('3. a new month is linked: new × old(link) ÷ new(link)', () =>
    same(index().values.get('2026-01'), frac(125n)));
  test('4. a gap, a zero, a bad month or a link mismatch gives null', () => {
    const months = { '2025-10': '50.0', '2025-12': '100.0' };
    expect(readIndex(file({ old: { base: '', dataset: '', months } }))).toBeNull();
    const zero = { '2025-11': '0', '2025-12': '100.0' };
    expect(readIndex(file({ old: { base: '', dataset: '', months: zero } }))).toBeNull();
    const bad = { '2025-13': '1.0', '2025-12': '100.0' };
    expect(readIndex(file({ old: { base: '', dataset: '', months: bad } }))).toBeNull();
    expect(readIndex(file({ link: '2025-11' }))).toBeNull();
  });
  test('the bundled file reads, from 2005-01, linked at 2025-12', () => {
    const i = readIndex(bundled as IndexFile);
    expect(i?.first).toBe('2005-01');
    expect(i && i.last >= '2026-10').toBe(true);
    same(i?.values.get('2005-01'), frac(44n));
  });
});

describe('factor', () => {
  test('5. last month → 1, before the first → null, after the last → 1', () => {
    const i = index();
    same(factor(i, '2026-01'), frac(1n));
    expect(factor(i, '2025-09')).toBeNull();
    same(factor(i, '2026-05'), frac(1n));
  });
  test('6. the first month: I(last) ÷ I(first)', () =>
    same(factor(index(), '2025-10'), frac(125n, 50n)));
});

describe('realHolding', () => {
  test('7. one buy: cost scaled to the last month; gain = value − cost', () => {
    const r = realHolding(held(1, 3_000), [tx('buy', '2025-10-05', 1, 1_000)], index());
    same(r?.cost, lira(2_500));
    same(r?.gain, lira(500));
    same(r?.percent, frac(1n, 5n));
    expect([r?.from, r?.to, r?.beyond]).toEqual(['2025-10', '2026-01', false]);
  });
  test('8. selling half halves the real cost, as in lira', () => {
    const txs = [tx('buy', '2025-10-05', 2, 1_000), tx('sell', '2025-12-01', 1, 1_500)];
    const r = realHolding(held(1, 3_000), txs, index());
    same(r?.cost, lira(2_500));
  });
  test('9. a transaction before the index → null', () =>
    expect(realHolding(held(1, 3_000), [tx('buy', '2004-06-01', 1, 1_000)], index())).toBeNull());
  test('10. after the last month: face value, beyond', () => {
    const r = realHolding(held(1, 3_000), [tx('buy', '2026-03-01', 1, 1_000)], index());
    same(r?.cost, lira(1_000));
    expect(r?.beyond).toBe(true);
  });
});

describe('realTotal', () => {
  test('11. sums held, priced holdings; from is the earliest month', () => {
    const txs = [tx('buy', '2025-11-01', 1, 1_000), tx('buy', '2026-01-10', 1, 1_000)];
    const r = realTotal([held(2, 4_000)], txs, index());
    // 1,000 × 125/80 + 1,000 × 1
    const cost = add(lira(1_000), mul(lira(1_000), frac(125n, 80n)));
    same(r?.cost, cost);
    same(r?.percent, div(sub(lira(4_000), cost), cost));
    expect(r?.from).toBe('2025-11');
    expect(realTotal([held(0, 0)], [], index())).toBeNull();
  });
});
