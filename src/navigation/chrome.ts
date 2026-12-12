import { createContext, useContext } from 'react';
import { create } from 'zustand';
import type { SheetMode } from '@/features/ledger/components/TransactionSheet';

/**
 * How much of the bottom edge the floating navigation bar covers, bar and margins
 * included (DESIGN.md navigation bar). 0 on screens without the bar.
 */
export const BarInset = createContext(0);
export const useBarInset = () => useContext(BarInset);

/** The bar's add action, wherever it is pressed from (008 research R3). */
type AddState = {
  /** The transaction sheet the tab container shows. */
  transaction: SheetMode | null;
  /** Bumped when the Goals tab should open its add sheet. */
  goalRequest: number;
  addTransaction: (mode?: SheetMode) => void;
  closeTransaction: () => void;
  addGoal: () => void;
};

export const useAdd = create<AddState>((set) => ({
  transaction: null,
  goalRequest: 0,
  addTransaction: (mode = { kind: 'add' }) => set({ transaction: mode }),
  closeTransaction: () => set({ transaction: null }),
  addGoal: () => set((s) => ({ goalRequest: s.goalRequest + 1 })),
}));
