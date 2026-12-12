import { assetById, type AssetId } from '@/features/prices/assets';
import { ZERO, add, frac, mul, sub, type Fraction } from './fraction';
import type { Change, FoldResult, Transaction, Violation } from './types';

/** Ledger order: date ascending, then entry time ascending (data-model.md). */
export function ledgerOrder(txs: readonly Transaction[]): Transaction[] {
  return [...txs].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : a.createdAt - b.createdAt || a.id - b.id,
  );
}

/**
 * Average cost fold (research R3, FR-008) over any money: `amountOf` gives what a
 * transaction paid or received, in lira or in a yardstick (003 research R7). A buy adds
 * it; a sale removes cost in proportion to the quantity sold and books the rest of its
 * proceeds as realised.
 */
export function foldIn(
  asset: AssetId,
  txs: readonly Transaction[],
  amountOf: (tx: Transaction) => Fraction,
): FoldResult {
  let quantity = 0n;
  let cost = ZERO;
  // Realised = proceeds − cost removed, and cost removed = paid − cost left. Summing the
  // two totals keeps the fractions small when amounts have many denominators (003 R7).
  let paid = ZERO;
  let proceeds = ZERO;
  for (const tx of ledgerOrder(txs.filter((t) => t.asset === asset))) {
    const q = BigInt(tx.quantity);
    const amount = amountOf(tx);
    if (tx.side === 'buy') {
      quantity += q;
      cost = add(cost, amount);
      paid = add(paid, amount);
      continue;
    }
    if (q > quantity) return { violation: { date: tx.date, held: quantity, selling: q } };
    // What remains is cost × (held − sold) / held.
    cost = mul(cost, frac(quantity - q, quantity));
    quantity -= q;
    proceeds = add(proceeds, amount);
  }
  return { position: { quantity, cost, realised: sub(proceeds, sub(paid, cost)) } };
}

/** What a transaction paid or received in lira, Minor4: quantity × unit price. */
export function liraAmount(tx: Transaction): Fraction {
  const scale = 10n ** BigInt(assetById(tx.asset).quantityDecimals);
  return frac(BigInt(tx.quantity) * BigInt(tx.unitPrice), scale);
}

/** The lira fold of 002. */
export const fold = (asset: AssetId, txs: readonly Transaction[]): FoldResult =>
  foldIn(asset, txs, liraAmount);

/**
 * The ledger after `change`, and the first violation it would cause in any asset it
 * touches (research R4). `txs` is not modified; an edit may move a row to another asset,
 * so both are checked.
 */
export function applyChange(
  txs: readonly Transaction[],
  change: Change,
): { next: Transaction[]; violation: (Violation & { asset: AssetId }) | null } {
  const touched = new Set<AssetId>();
  let next: Transaction[];
  if ('insert' in change) {
    next = [...txs, change.insert];
    touched.add(change.insert.asset);
  } else if ('update' in change) {
    const before = txs.find((t) => t.id === change.update.id);
    if (before) touched.add(before.asset);
    touched.add(change.update.asset);
    next = txs.map((t) => (t.id === change.update.id ? change.update : t));
  } else {
    const before = txs.find((t) => t.id === change.delete);
    if (before) touched.add(before.asset);
    next = txs.filter((t) => t.id !== change.delete);
  }
  for (const asset of touched) {
    const result = fold(asset, next);
    if ('violation' in result) return { next, violation: { asset, ...result.violation } };
  }
  return { next, violation: null };
}
