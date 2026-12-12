import { eq, frac, ZERO, type Fraction } from '@/features/ledger/fraction';
import { holding, summary } from '@/features/ledger/holdings';
import { fold, foldIn, liraAmount } from '@/features/ledger/ledger';
import type { Transaction } from '@/features/ledger/types';
import type { Quote } from '@/features/prices/types';
import type { AssetId } from '@/features/prices/assets';
import { contrast } from './contrast';
import { pastPrice } from './pastPrice';
import { fromLiraSummary, unitHolding, unitSummary, type UnitSummary } from './convert';
import { buildHistory, rateOn, todayRate, type History } from './rates';

// Rates: 2024-03-01 (Fri) $ = 40 / 1.25 = 32 ₺, € = 40 ₺; 2024-03-04 (Mon) $ = 36 ₺, € = 45 ₺.
const history: History = buildHistory(
  [
    { date: '2024-03-01', eurTry: 400_000, eurUsd: 12_500 },
    { date: '2024-03-04', eurTry: 450_000, eurUsd: 12_500 },
  ],
  [{ month: '2024-03', usdPerOunce: 20_000_000 }],
  '2024-03-10',
  [
    { date: '2024-03-10', asset: 'USD', bidPlusAsk: 740_000, source: 'tcmb' },
    { date: '2024-03-05', asset: 'GOLD_GRAM', bidPlusAsk: 50_000_000, source: 'truncgil' },
  ],
);

const m4 = (n: number): Fraction => frac(BigInt(Math.round(n * 10_000)));
const rate = (unit: 'USD' | 'EUR' | 'GOLD_GRAM', date: string) => {
  const r = rateOn(history, unit, date);
  if ('missing' in r) throw new Error(r.missing);
  return r;
};

let nextId = 1;
function tx(
  side: Transaction['side'],
  date: string,
  quantity: number,
  lira: number,
  asset: AssetId = 'GOLD_QUARTER',
): Transaction {
  const scale = asset === 'GOLD_QUARTER' ? 1 : 100;
  const id = nextId++;
  return {
    id,
    asset,
    side,
    date,
    quantity: Math.round(quantity * scale),
    unitPrice: lira * 10_000,
    note: null,
    createdAt: id,
  };
}

const quote = (asset: AssetId, bid: number, ask: number): Quote => ({
  asset,
  bid: bid * 10_000,
  ask: ask * 10_000,
  source: 'truncgil',
  fetchedAt: Date.now(),
  sourceTime: null,
});

function liraHolding(txs: Transaction[], asset: AssetId, q: Quote | null) {
  const r = fold(asset, txs);
  if (!('position' in r)) throw new Error('violation');
  return holding(asset, r.position, q);
}

describe('rateOn (contracts/yardstick.md 5–12)', () => {
  test('5. dollar on an ECB day before the fetch: published', () => {
    const r = rate('USD', '2024-03-04');
    expect(r.kind).toBe('published');
    expect(eq(r.rate, m4(36))).toBe(true);
  });
  test('6. a Saturday takes Friday', () => {
    const r = rate('USD', '2024-03-02');
    expect(eq(r.rate, m4(32))).toBe(true);
    expect(r.basis).toEqual({ kind: 'published', unit: 'USD', day: '2024-03-01' });
  });
  test('7. the fetch day with a record: record midpoint', () => {
    const r = rate('USD', '2024-03-10');
    expect(r.kind).toBe('record');
    expect(eq(r.rate, m4(37))).toBe(true);
  });
  test('8. the fetch day without a record: not yet', () => {
    expect(rateOn(history, 'USD', '2024-03-11')).toEqual({ missing: 'notYet' });
  });
  test('9. before 2005: before data', () => {
    expect(rateOn(history, 'EUR', '2004-06-01')).toEqual({ missing: 'beforeData' });
  });
  test('10. gold with a record of that day', () => {
    const r = rate('GOLD_GRAM', '2024-03-05');
    expect(r.kind).toBe('record');
    expect(eq(r.rate, m4(2500))).toBe(true);
  });
  test('11. gold without a record: monthly approximation', () => {
    const r = rate('GOLD_GRAM', '2024-03-20');
    expect(r.kind).toBe('approximate');
    // 2,000 $/oz × (mean € in ₺ 42.5 ÷ mean € in $ 1.25 = 34 ₺) ÷ 31.1035 g, in Minor4.
    expect(eq(r.rate, frac(2000n * 340_000n * 10_000n, 311_035n))).toBe(true);
  });
  test('12. gold in a month not published yet: not yet', () => {
    expect(rateOn(history, 'GOLD_GRAM', '2024-05-05')).toEqual({ missing: 'notYet' });
  });
  test('today: midpoint of the quote', () => {
    expect(eq(todayRate(quote('USD', 39, 41)), m4(40))).toBe(true);
  });
});

describe('unit holdings (contracts/yardstick.md 13–18)', () => {
  const usd = quote('USD', 39, 41); // midpoint 40 ₺

  test('13. two buys in dollars: Σ paid ÷ rate of its day', () => {
    const txs = [tx('buy', '2024-03-01', 1, 3200), tx('buy', '2024-03-04', 1, 3600)];
    const h = liraHolding(txs, 'GOLD_QUARTER', quote('GOLD_QUARTER', 4400, 4500));
    const u = unitHolding(h, txs, 'USD', history, usd);
    expect(eq(u.cost ?? ZERO, m4(200))).toBe(true); // 100 $ + 100 $
    expect(eq(u.value ?? ZERO, m4(220))).toBe(true); // 8,800 ₺ ÷ 40
    expect(eq(u.gain ?? ZERO, m4(20))).toBe(true);
    expect(eq(u.gainPercent ?? ZERO, frac(1n, 10n))).toBe(true);
    expect(u.approximate).toBe(false);
  });
  test('14. buy two, sell one: cost halves, realised at the sale day', () => {
    const txs = [tx('buy', '2024-03-01', 2, 3200), tx('sell', '2024-03-04', 1, 4500)];
    const h = liraHolding(txs, 'GOLD_QUARTER', quote('GOLD_QUARTER', 4400, 4500));
    const u = unitHolding(h, txs, 'USD', history, usd);
    expect(eq(u.cost ?? ZERO, m4(100))).toBe(true);
    expect(eq(u.realised ?? ZERO, m4(25))).toBe(true); // 125 $ − 100 $
  });
  test('15. one approximate rate makes the holding approximate', () => {
    const txs = [tx('buy', '2024-03-05', 1, 5000), tx('buy', '2024-03-20', 1, 5000)];
    const h = liraHolding(txs, 'GOLD_QUARTER', quote('GOLD_QUARTER', 4400, 4500));
    const u = unitHolding(h, txs, 'GOLD_GRAM', history, quote('GOLD_GRAM', 2900, 3100));
    expect(u.approximate).toBe(true);
    expect(u.bases.map((b) => b.kind).sort()).toEqual(['approximate', 'record']);
  });
  test('16. a missing rate: cost missing with its reason, value kept', () => {
    const txs = [tx('buy', '2003-05-01', 1, 100), tx('buy', '2024-03-04', 1, 3600)];
    const h = liraHolding(txs, 'GOLD_QUARTER', quote('GOLD_QUARTER', 4400, 4500));
    const u = unitHolding(h, txs, 'USD', history, usd);
    expect(u.cost).toBeNull();
    expect(u.gap).toEqual({ reason: 'beforeData', date: '2003-05-01' });
    expect(eq(u.value ?? ZERO, m4(220))).toBe(true);
  });
  test('17. ten grams held, measured in grams: exactly 10', () => {
    const txs = [tx('buy', '2024-03-05', 10, 2400, 'GOLD_GRAM')];
    const h = liraHolding(txs, 'GOLD_GRAM', quote('GOLD_GRAM', 2900, 3100));
    const u = unitHolding(h, txs, 'GOLD_GRAM', history, quote('GOLD_GRAM', 2900, 3100));
    expect(eq(u.value ?? ZERO, m4(10))).toBe(true);
    expect(eq(u.cost ?? ZERO, m4(9.6))).toBe(true); // 24,000 ₺ ÷ 2,500 ₺ a gram
  });
  test('18. foldIn with lira amounts is the 002 fold', () => {
    const txs = [
      tx('buy', '2024-01-01', 3, 1000),
      tx('sell', '2024-02-01', 1, 1500),
      tx('buy', '2024-03-01', 2, 1200),
    ];
    expect(foldIn('GOLD_QUARTER', txs, liraAmount)).toEqual(fold('GOLD_QUARTER', txs));
  });
  test('summary: left-out holdings are named, unit quote joins the stamp', () => {
    const old = [tx('buy', '2003-05-01', 1, 100)];
    const recent = [tx('buy', '2024-03-04', 10, 36, 'USD')];
    const a = unitHolding(
      liraHolding(old, 'GOLD_QUARTER', quote('GOLD_QUARTER', 4400, 4500)),
      old,
      'USD',
      history,
      usd,
    );
    const b = unitHolding(liraHolding(recent, 'USD', usd), recent, 'USD', history, usd);
    const s = unitSummary([a, b], 'USD', usd, Date.now());
    expect(s.missingCost.map((m) => m.asset)).toEqual(['GOLD_QUARTER']);
    expect(eq(s.value, m4(120))).toBe(true); // 110 $ + 10 $
    expect(eq(s.cost, m4(10))).toBe(true); // only the dollars: 360 ₺ ÷ 36
    expect(s.quotes).toContain(usd);
  });
});

describe('contrast (contracts/yardstick.md 19–21)', () => {
  const lira = fromLiraSummary(
    summary(
      [
        liraHolding(
          [tx('buy', '2024-03-04', 1, 3600)],
          'GOLD_QUARTER',
          quote('GOLD_QUARTER', 4400, 4500),
        ),
      ],
      Date.now(),
    ),
  );
  const yard = (gain: number, extra: Partial<UnitSummary> = {}): UnitSummary => ({
    ...lira,
    unit: 'GOLD_GRAM',
    gain: m4(gain),
    gainPercent: frac(BigInt(gain), 100n),
    ...extra,
  });

  test('19. lira up, gold down: both percents', () => {
    const c = contrast(lira, yard(-3));
    expect(c).not.toBeNull();
    expect(eq(c?.unit ?? ZERO, frac(-3n, 100n))).toBe(true);
  });
  test('20. both up: nothing', () => {
    expect(contrast(lira, yard(5))).toBeNull();
  });
  test('21. flat, or a holding left out: nothing', () => {
    expect(contrast(lira, yard(0))).toBeNull();
    expect(contrast(lira, { ...yard(-3), gainPercent: frac(-4n, 10_000n) })).toBeNull(); // −0.04 %
    expect(
      contrast(
        lira,
        yard(-3, {
          missingCost: [{ asset: 'USD', gap: { reason: 'notYet', date: '2026-12-12' } }],
        }),
      ),
    ).toBeNull();
    expect(contrast(lira, { ...yard(-3), unit: 'TRY' })).toBeNull();
  });
});

describe('pastPrice (backdated price hint)', () => {
  test('dollar on an ECB day: that rate in whole kuruş', () => {
    expect(pastPrice(history, 'USD', '2024-03-04')).toEqual({
      minor4: 360_000,
      basis: { kind: 'published', unit: 'USD', day: '2024-03-04' },
    });
  });
  test('gram gold without a record: the monthly approximation, rounded to kuruş', () => {
    const p = pastPrice(history, 'GOLD_GRAM', '2024-03-20');
    expect(p?.basis.kind).toBe('approximate');
    expect((p?.minor4 ?? 1) % 100).toBe(0);
  });
  test('assets without history and days before 2005 offer nothing', () => {
    expect(pastPrice(history, 'GBP', '2024-03-04')).toBeNull();
    expect(pastPrice(history, 'GOLD_QUARTER', '2024-03-04')).toBeNull();
    expect(pastPrice(history, 'USD', '2004-06-01')).toBeNull();
  });
});
