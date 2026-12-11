import { assetById, type AssetId } from '@/features/prices/assets';
import { ZERO, add, div, frac, mul, sub } from './fraction';
import type { Change, FoldResult, Position, Transaction, Violation } from './types';

/** Ledger order: date ascending, then entry time ascending (data-model.md). */
export function ledgerOrder(txs: readonly Transaction[]): Transaction[] {
  return [...txs].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : a.createdAt - b.createdAt || a.id - b.id,
  );
}

/**
 * Average cost fold (research R3, FR-008). A buy adds what was paid; a sale removes cost
 * in proportion to the quantity sold and books the rest of its proceeds as realised.
 */
export function fold(asset: AssetId, txs: readonly Transaction[]): FoldResult {
  // Quantities are scaled integers; money is Minor4 per whole unit.
  const scale = 10n ** BigInt(assetById(asset).quantityDecimals);
  let position: Position = { quantity: 0n, cost: ZERO, realised: ZERO };
  for (const tx of ledgerOrder(txs.filter((t) => t.asset === asset))) {
    const quantity = BigInt(tx.quantity);
    const amount = frac(quantity * BigInt(tx.unitPrice), scale);
    if (tx.side === 'buy') {
      position = {
        ...position,
        quantity: position.quantity + quantity,
        cost: add(position.cost, amount),
      };
      continue;
    }
    if (quantity > position.quantity) {
      return { violation: { date: tx.date, held: position.quantity, selling: quantity } };
    }
    const removed = mul(position.cost, div(frac(quantity), frac(position.quantity)));
    position = {
      quantity: position.quantity - quantity,
      cost: sub(position.cost, removed),
      realised: add(position.realised, sub(amount, removed)),
    };
  }
  return { position };
}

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
