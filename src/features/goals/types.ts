import type { AssetId } from '@/features/prices/assets';

/** data-model.md Goal; `target` is scaled by the asset's quantityDecimals. */
export type Goal = {
  id: number;
  name: string;
  asset: AssetId;
  target: number;
  /** `YYYY-MM`, or null when the goal has no target month. */
  targetMonth: string | null;
  createdAt: number;
};

/** A goal as the sheet saves it: new when `id` is missing. */
export type GoalDraft = Omit<Goal, 'id' | 'createdAt'> & { id?: number };

/** data-model.md Goal progress; derived from the ledger, never stored. */
export type GoalProgress =
  | { state: 'short'; held: bigint; target: bigint; left: bigint; fill: number }
  | { state: 'reached'; held: bigint; target: bigint; fill: 1 }
  | { state: 'over'; held: bigint; target: bigint; over: bigint; fill: 1 };
