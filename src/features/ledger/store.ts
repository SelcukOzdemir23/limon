import { useMemo } from 'react';
import { create } from 'zustand';
import { ASSETS, type AssetId } from '@/features/prices/assets';
import { usePrices } from '@/features/prices/store';
import { byCatalogOrder, holding, summary } from './holdings';
import { applyChange, fold } from './ledger';
import * as repo from './repository';
import type { Holding, Position, Summary, Transaction, Violation } from './types';

export type Refusal = Violation & { asset: AssetId };
export type Outcome = { ok: true } | { ok: false; refusal: Refusal };

/** A transaction as the form hands it over: no id for a new one. */
export type Draft = Omit<Transaction, 'id' | 'createdAt'> & { id?: number };

type LedgerState = {
  loaded: boolean;
  transactions: readonly Transaction[];
  /** Folded per asset; recomputed whenever the transactions change (FR-007). */
  positions: ReadonlyMap<AssetId, Position>;
  /** The last deleted row while its undo is offered (research R6). */
  lastDeleted: Transaction | null;
  load: () => Promise<void>;
  save: (draft: Draft) => Promise<Outcome>;
  remove: (id: number) => Promise<Outcome>;
  undo: () => Promise<void>;
  dropUndo: () => void;
};

function positionsOf(txs: readonly Transaction[]): Map<AssetId, Position> {
  const positions = new Map<AssetId, Position>();
  for (const { id } of ASSETS) {
    if (!txs.some((t) => t.asset === id)) continue;
    const result = fold(id, txs);
    // A stored ledger is valid by construction; a broken one still shows what it can.
    if ('position' in result) positions.set(id, result.position);
  }
  return positions;
}

const withTransactions = (transactions: Transaction[]) => ({
  transactions,
  positions: positionsOf(transactions),
});

export const useLedger = create<LedgerState>((set, get) => ({
  loaded: false,
  transactions: [],
  positions: new Map(),
  lastDeleted: null,

  async load() {
    try {
      set(withTransactions(await repo.readAll()));
    } finally {
      set({ loaded: true });
    }
  },

  async save(draft) {
    const { transactions } = get();
    const before = draft.id === undefined ? undefined : transactions.find((t) => t.id === draft.id);
    const candidate: Transaction = before
      ? { ...draft, id: before.id, createdAt: before.createdAt }
      : { ...draft, id: -1, createdAt: Date.now() };
    const { next, violation } = applyChange(
      transactions,
      before ? { update: candidate } : { insert: candidate },
    );
    if (violation) return { ok: false, refusal: violation };

    if (before) {
      await repo.update(candidate);
      set(withTransactions(next));
    } else {
      const id = await repo.insert(candidate);
      set(withTransactions(next.map((t) => (t === candidate ? { ...t, id } : t))));
    }
    return { ok: true };
  },

  async remove(id) {
    const { transactions } = get();
    const row = transactions.find((t) => t.id === id);
    if (!row) return { ok: true };
    const { next, violation } = applyChange(transactions, { delete: id });
    if (violation) return { ok: false, refusal: violation };
    await repo.remove(id);
    set({ ...withTransactions(next), lastDeleted: row });
    return { ok: true };
  },

  async undo() {
    const row = get().lastDeleted;
    if (!row) return;
    // Something changed since the delete that the row would now break: keep it deleted.
    if (applyChange(get().transactions, { insert: row }).violation) {
      set({ lastDeleted: null });
      return;
    }
    await repo.restore(row);
    set({ ...withTransactions([...get().transactions, row]), lastDeleted: null });
  },

  dropUndo() {
    set({ lastDeleted: null });
  },
}));

/** Every asset's holding with today's quote, in catalog order. */
export function useHoldings(): Holding[] {
  const positions = useLedger((s) => s.positions);
  const quotes = usePrices((s) => s.quotes);
  return useMemo(
    () =>
      [...positions]
        .map(([asset, position]) => holding(asset, position, quotes.get(asset) ?? null))
        .sort(byCatalogOrder),
    [positions, quotes],
  );
}

export function useSummary(holdings: readonly Holding[], now: number): Summary {
  return useMemo(() => summary(holdings, now), [holdings, now]);
}

/** Quantity held of `asset` just before a new entry dated `date` (sell hint, US3). */
export function heldOn(
  txs: readonly Transaction[],
  asset: AssetId,
  date: string,
  excludeId?: number,
): bigint {
  const upTo = txs.filter((t) => t.asset === asset && t.date <= date && t.id !== excludeId);
  const result = fold(asset, upTo);
  return 'position' in result ? result.position.quantity : 0n;
}
