import { create } from 'zustand';
import { getDb } from '@/shared/db';

/** The app's language: the phone's (default) or one chosen in Settings. */
export type LanguageChoice = 'system' | 'tr' | 'en';

const KEY = 'language';
const isChoice = (v: unknown): v is LanguageChoice => v === 'system' || v === 'tr' || v === 'en';

type LanguageState = {
  loaded: boolean;
  choice: LanguageChoice;
  load: () => Promise<void>;
  choose: (choice: LanguageChoice) => Promise<void>;
};

export const useLanguage = create<LanguageState>((set) => ({
  loaded: false,
  choice: 'system',

  async load() {
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<{ value: string }>(
        'SELECT value FROM settings WHERE key = ?',
        KEY,
      );
      if (isChoice(row?.value)) set({ choice: row.value });
    } finally {
      set({ loaded: true }); // unreadable: the phone's language
    }
  },

  async choose(choice) {
    set({ choice });
    const db = await getDb();
    await db.runAsync(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      KEY,
      choice,
    );
  },
}));
