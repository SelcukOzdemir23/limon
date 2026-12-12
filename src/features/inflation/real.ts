import { ZERO, div, isZero, mul, sub, sum, type Fraction } from '@/features/ledger/fraction';
import { foldIn, liraAmount } from '@/features/ledger/ledger';
import type { Holding, Transaction } from '@/features/ledger/types';
import { factor, type PriceIndex } from './priceIndex';

/** data-model.md RealReturn; money in Minor4 lira. */
export type RealReturn = {
  /** What the remaining position cost, in the index's last-month lira. */
  cost: Fraction;
  value: Fraction;
  gain: Fraction;
  percent: Fraction | null;
  from: string;
  to: string;
  /** Some transaction falls after the index's last month and counts at face value. */
  beyond: boolean;
};

const result = (
  cost: Fraction,
  value: Fraction,
  from: string,
  to: string,
  beyond: boolean,
): RealReturn => {
  const gain = sub(value, cost);
  return { cost, value, gain, percent: isZero(cost) ? null : div(gain, cost), from, to, beyond };
};

/**
 * One holding's real return (contract 7–10): every lira amount scaled to the index's
 * last month, then the same average-cost fold as lira (002), so sales act alike.
 */
export function realHolding(
  h: Holding,
  txs: readonly Transaction[],
  index: PriceIndex,
): RealReturn | null {
  if (h.quantity <= 0n || !h.value) return null;
  const own = txs.filter((t) => t.asset === h.asset);
  const factors = new Map<number, Fraction>();
  let from = index.last;
  let beyond = false;
  for (const tx of own) {
    const month = tx.date.slice(0, 7);
    const f = factor(index, month);
    if (!f) return null;
    factors.set(tx.id, f);
    if (month < from) from = month;
    if (month > index.last) beyond = true;
  }
  const folded = foldIn(h.asset, own, (tx) => mul(liraAmount(tx), factors.get(tx.id) ?? ZERO));
  if (!('position' in folded)) return null;
  return result(folded.position.cost, h.value, from, index.last, beyond);
}

/** The held, priced holdings together (contract 11); null if any cannot be adjusted. */
export function realTotal(
  holdings: readonly Holding[],
  txs: readonly Transaction[],
  index: PriceIndex,
): RealReturn | null {
  const parts: RealReturn[] = [];
  for (const h of holdings) {
    if (h.quantity <= 0n || !h.value) continue;
    const r = realHolding(h, txs, index);
    if (!r) return null;
    parts.push(r);
  }
  if (parts.length === 0) return null;
  const cost = sum(parts.map((p) => p.cost));
  if (isZero(cost)) return null;
  return result(
    cost,
    sum(parts.map((p) => p.value)),
    parts.reduce((m, p) => (p.from < m ? p.from : m), index.last),
    index.last,
    parts.some((p) => p.beyond),
  );
}
