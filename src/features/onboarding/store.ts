import { create } from 'zustand';
import { getDb } from '@/shared/db';

const KEY = 'onboarded';

/**
 * What to do on start (spec FR-001, FR-004): show the introduction only on a first run
 * with no data; an app that already holds data marks it seen without showing it.
 */
export function decide(seen: boolean, dataRows: number): 'show' | 'skip' | 'markSeen' {
  if (seen) return 'skip';
  return dataRows > 0 ? 'markSeen' : 'show';
}

type OnboardingState = {
  loaded: boolean;
  /** True while the introduction is on screen. */
  showing: boolean;
  load: () => Promise<void>;
  finish: () => Promise<void>;
};

async function markSeen(): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    "INSERT INTO settings (key, value) VALUES (?, '1') ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    KEY,
  );
}

export const useOnboarding = create<OnboardingState>((set) => ({
  loaded: false,
  showing: false,

  async load() {
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<{ seen: number; rows: number }>(
        `SELECT EXISTS (SELECT 1 FROM settings WHERE key = ?) AS seen,
                (SELECT count(*) FROM transactions) + (SELECT count(*) FROM goals) AS rows`,
        KEY,
      );
      const action = decide(row?.seen === 1, row?.rows ?? 0);
      if (action === 'markSeen') await markSeen();
      set({ showing: action === 'show' });
    } finally {
      set({ loaded: true }); // unreadable: straight to Overview, as before this feature
    }
  },

  async finish() {
    set({ showing: false });
    await markSeen().catch(() => undefined); // worst case it shows once more
  },
}));
