import { add, div, eq, frac, ZERO } from './fraction';
import { formatFraction, formatMoney, formatQuantity, formatSignedPercent } from './format';
import { holding, summary } from './holdings';
import { parsePrice, parseQuantity } from './input';
import { applyChange, fold } from './ledger';
import type { Position, Transaction } from './types';

let nextId = 1;
/** A transaction; quantity in whole units (scaled here), price in lira. */
function tx(
  side: Transaction['side'],
  date: string,
  quantity: number,
  lira: number,
  asset: Transaction['asset'] = 'GOLD_QUARTER',
): Transaction {
  const scale = asset === 'GOLD_QUARTER' || asset === 'GOLD_FULL' ? 1 : 100;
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

const position = (txs: Transaction[], asset: Transaction['asset'] = 'GOLD_QUARTER'): Position => {
  const result = fold(asset, txs);
  if ('violation' in result) throw new Error(`violation on ${result.violation.date}`);
  return result.position;
};

const lira = (n: number) => frac(BigInt(n * 10_000));

describe('fold: average cost', () => {
  test('1. two buys: cost is the sum, average cost is cost ÷ quantity', () => {
    const p = position([tx('buy', '2024-01-10', 2, 5000), tx('buy', '2025-03-01', 1, 8000)]);
    expect(p.quantity).toBe(3n);
    expect(eq(p.cost, lira(18_000))).toBe(true);
    const h = holding('GOLD_QUARTER', p, null);
    expect(eq(h.averageCost ?? ZERO, lira(6000))).toBe(true);
  });

  test('2. partial sale keeps the average cost; thirds leave cost exactly 0', () => {
    const buys = [tx('buy', '2024-01-10', 2, 5000), tx('buy', '2025-03-01', 1, 8000)];
    const p = position([...buys, tx('sell', '2025-06-01', 1, 9000)]);
    expect(p.quantity).toBe(2n);
    expect(eq(p.cost, lira(12_000))).toBe(true); // average 6,000 unchanged
    expect(eq(p.realised, lira(3000))).toBe(true); // 9,000 − 6,000

    const thirds = [
      tx('buy', '2024-01-01', 3, 10_000, 'GOLD_GRAM'),
      tx('buy', '2024-01-02', 0.01, 1, 'GOLD_GRAM'),
    ];
    // 3.01 g for 30,001 lira, sold in three uneven parts that do not divide the cost evenly.
    const sold = [
      tx('sell', '2024-02-01', 1, 9000, 'GOLD_GRAM'),
      tx('sell', '2024-02-02', 1, 9000, 'GOLD_GRAM'),
      tx('sell', '2024-02-03', 1.01, 9000, 'GOLD_GRAM'),
    ];
    const g = position([...thirds, ...sold], 'GOLD_GRAM');
    expect(g.quantity).toBe(0n);
    expect(eq(g.cost, ZERO)).toBe(true);
  });

  test('3. selling more than held is a violation naming the date and quantity held', () => {
    const result = fold('GOLD_QUARTER', [
      tx('buy', '2024-01-10', 2, 5000),
      tx('sell', '2024-05-01', 3, 6000),
    ]);
    expect(result).toEqual({ violation: { date: '2024-05-01', held: 2n, selling: 3n } });
  });

  test('4. a past-dated sale before the buy that would cover it is a violation', () => {
    const txs = [tx('buy', '2024-06-01', 2, 5000)];
    const { violation } = applyChange(txs, { insert: tx('sell', '2024-03-01', 1, 6000) });
    expect(violation).toMatchObject({ date: '2024-03-01', held: 0n });
  });

  test('5. deleting a buy a later sale needs is refused; an unrelated delete is fine', () => {
    const needed = tx('buy', '2024-01-10', 2, 5000);
    const other = tx('buy', '2024-02-10', 5, 100, 'GOLD_GRAM');
    const txs = [needed, other, tx('sell', '2024-05-01', 1, 6000)];
    expect(applyChange(txs, { delete: needed.id }).violation).not.toBeNull();
    expect(applyChange(txs, { delete: other.id }).violation).toBeNull();
  });

  test('6. same date: buy then sell is fine, sell then buy is not', () => {
    const buy = tx('buy', '2024-01-10', 1, 5000);
    const sell = tx('sell', '2024-01-10', 1, 5100);
    expect('position' in fold('GOLD_QUARTER', [buy, sell])).toBe(true);
    const early = { ...sell, createdAt: buy.createdAt - 1 };
    expect('violation' in fold('GOLD_QUARTER', [buy, early])).toBe(true);
  });

  test('an edit that moves a sale to another asset checks both assets', () => {
    const buy = tx('buy', '2024-01-10', 2, 5000);
    const sell = tx('sell', '2024-02-10', 1, 6000);
    const moved = { ...sell, asset: 'GOLD_FULL' as const };
    expect(applyChange([buy, sell], { update: moved }).violation).toMatchObject({
      asset: 'GOLD_FULL',
    });
  });
});

describe('input', () => {
  test('7. quantities: either decimal mark, decimals per asset, positive only', () => {
    expect(parseQuantity('2,5', 2, 'tr')).toEqual({ ok: true, value: 250 });
    expect(parseQuantity('2.5', 2, 'tr')).toEqual({ ok: true, value: 250 });
    expect(parseQuantity('2.5', 2, 'en')).toEqual({ ok: true, value: 250 });
    expect(parseQuantity('2,555', 2, 'tr')).toEqual({ ok: false, error: 'tooManyDecimals' });
    expect(parseQuantity('1,5', 0, 'tr')).toEqual({ ok: false, error: 'tooManyDecimals' });
    expect(parseQuantity('0', 0, 'tr')).toEqual({ ok: false, error: 'notPositive' });
    expect(parseQuantity('', 0, 'tr')).toEqual({ ok: false, error: 'empty' });
    expect(parseQuantity('abc', 2, 'en')).toEqual({ ok: false, error: 'notNumber' });
    expect(parseQuantity('-3', 2, 'en')).toEqual({ ok: false, error: 'notNumber' });
    expect(parseQuantity('2,50', 2, 'tr')).toEqual({ ok: true, value: 250 });
  });

  test('prices: locale grouping, whole kuruş, Minor4', () => {
    expect(parsePrice('2.450', 'tr')).toEqual({ ok: true, value: 24_500_000 });
    expect(parsePrice('2,450', 'en')).toEqual({ ok: true, value: 24_500_000 });
    expect(parsePrice('1.234,56', 'tr')).toEqual({ ok: true, value: 12_345_600 });
    expect(parsePrice('1,234.56', 'tr')).toEqual({ ok: true, value: 12_345_600 });
    expect(parsePrice('6121,245', 'tr')).toEqual({ ok: false, error: 'tooManyDecimals' });
    expect(parsePrice('1.2.3', 'en')).toEqual({ ok: false, error: 'notNumber' });
  });
});

describe('format', () => {
  test('8. exact cost of 10,000/3 lira; totals sum exact parts before rounding', () => {
    const third = frac(100_000_000n, 3n); // Minor4
    expect(formatMoney(third, 'tr')).toBe('3.333,33 ₺');
    expect(formatMoney(third, 'en')).toBe('₺3,333.33');
    // Three thirds total exactly 10,000, not 9,999.99.
    expect(formatMoney(add(add(third, third), third), 'tr')).toBe('10.000,00 ₺');
  });

  test('quantities, signs and percents', () => {
    expect(formatQuantity(250n, 2, 'tr')).toBe('2,5');
    expect(formatQuantity(1200n, 2, 'en')).toBe('12');
    expect(formatQuantity(3n, 0, 'tr')).toBe('3');
    expect(formatFraction(frac(-5n, 2n), 0, 'en')).toBe('−3');
    expect(formatSignedPercent(frac(38n, 1000n), 'tr')).toBe('+%3,8');
    expect(formatSignedPercent(frac(-38n, 1000n), 'tr')).toBe('−%3,8');
    expect(formatSignedPercent(frac(-38n, 1000n), 'en')).toBe('−3.8%');
  });
});

describe('holdings and summary', () => {
  const quote = (asset: Transaction['asset'], bidLira: number, fetchedAt = 0) => ({
    asset,
    bid: bidLira * 10_000,
    ask: bidLira * 10_000,
    sourceTime: null,
    source: 'truncgil' as const,
    fetchedAt,
  });

  test('value at bid, gain and percent; unpriced assets are named, not zeroed', () => {
    const quarters = holding(
      'GOLD_QUARTER',
      position([tx('buy', '2024-01-10', 2, 5000)]),
      quote('GOLD_QUARTER', 6000),
    );
    expect(eq(quarters.value ?? ZERO, lira(12_000))).toBe(true);
    expect(eq(quarters.gain ?? ZERO, lira(2000))).toBe(true);
    expect(eq(quarters.gainPercent ?? ZERO, frac(1n, 5n))).toBe(true);

    const grams = holding(
      'GOLD_GRAM',
      position([tx('buy', '2024-01-10', 2.5, 2000, 'GOLD_GRAM')], 'GOLD_GRAM'),
      null,
    );
    expect(grams.value).toBeNull();

    const s = summary([quarters, grams], 0);
    expect(eq(s.value, lira(12_000))).toBe(true);
    expect(eq(s.gainPercent ?? ZERO, div(lira(2000), lira(10_000)))).toBe(true);
    expect(s.missingPrice).toEqual(['GOLD_GRAM']);
    expect(s.stale).toBe(false);
    expect(summary([quarters], 2 * 60 * 60 * 1000).stale).toBe(true);
  });
});
