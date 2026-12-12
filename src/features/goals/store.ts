import { useMemo } from 'react';
import { create } from 'zustand';
import { useLedger } from '@/features/ledger/store';
import { progress } from './progress';
import * as repo from './repository';
import type { Goal, GoalDraft, GoalProgress } from './types';

type GoalsState = {
  loaded: boolean;
  goals: readonly Goal[];
  /** The last deleted goal while its undo is offered (research R4). */
  lastDeleted: Goal | null;
  load: () => Promise<void>;
  save: (draft: GoalDraft) => Promise<void>;
  remove: (id: number) => Promise<void>;
  undo: () => Promise<void>;
  dropUndo: () => void;
};

const byId = (a: Goal, b: Goal) => a.id - b.id;

export const useGoals = create<GoalsState>((set, get) => ({
  loaded: false,
  goals: [],
  lastDeleted: null,

  async load() {
    try {
      set({ goals: await repo.readAll() });
    } finally {
      set({ loaded: true });
    }
  },

  async save(draft) {
    const { id, ...fields } = draft;
    const existing = id === undefined ? undefined : get().goals.find((g) => g.id === id);
    if (existing) {
      const goal = { ...existing, ...fields };
      await repo.update(goal);
      set({ goals: get().goals.map((g) => (g.id === goal.id ? goal : g)) });
      return;
    }
    const createdAt = Date.now();
    const newId = await repo.insert({ ...fields, createdAt });
    set({ goals: [...get().goals, { ...fields, id: newId, createdAt }] });
  },

  async remove(id) {
    const goal = get().goals.find((g) => g.id === id);
    if (!goal) return;
    await repo.remove(id);
    set({ goals: get().goals.filter((g) => g.id !== id), lastDeleted: goal });
  },

  async undo() {
    const goal = get().lastDeleted;
    if (!goal) return;
    await repo.restore(goal);
    set({ goals: [...get().goals, goal].sort(byId), lastDeleted: null });
  },

  dropUndo() {
    set({ lastDeleted: null });
  },
}));

/** Each goal with where it stands today, from the ledger's positions (FR-003, FR-013). */
export function useGoalProgress(): { goal: Goal; progress: GoalProgress }[] {
  const goals = useGoals((s) => s.goals);
  const positions = useLedger((s) => s.positions);
  return useMemo(
    () =>
      goals.map((goal) => ({
        goal,
        progress: progress(BigInt(goal.target), positions.get(goal.asset)?.quantity ?? 0n),
      })),
    [goals, positions],
  );
}
