import { create } from 'zustand';
import type { AssetId } from './assets';
import { readQuotes, readStatuses, save } from './cache';
import { mayAutoRefresh } from './freshness';
import { fetchText } from './http';
import { refresh } from './refresh';
import { SOURCES } from './sources';
import type { Quote, SourceId, SourceStatus } from './types';

type PriceState = {
  loaded: boolean;
  quotes: ReadonlyMap<AssetId, Quote>;
  statuses: ReadonlyMap<SourceId, SourceStatus>;
  refreshing: boolean;
  offline: boolean;
  lastAttemptAt: number | null;
  /** Development builds only: sources switched off to test fallback (quickstart row 6). */
  disabled: ReadonlySet<SourceId>;
  load: () => Promise<void>;
  refresh: (opts?: { auto?: boolean }) => Promise<void>;
  toggleDisabled: (id: SourceId) => void;
};

const mergeStatuses = (
  current: ReadonlyMap<SourceId, SourceStatus>,
  next: SourceStatus[],
): Map<SourceId, SourceStatus> => {
  const merged = new Map(current);
  for (const s of next) {
    const prev = merged.get(s.source);
    merged.set(s.source, {
      source: s.source,
      lastSuccessAt: s.lastSuccessAt ?? prev?.lastSuccessAt ?? null,
      lastErrorAt: s.lastErrorAt ?? prev?.lastErrorAt ?? null,
      lastError: s.lastErrorAt ? s.lastError : (prev?.lastError ?? null),
    });
  }
  return merged;
};

export const usePrices = create<PriceState>((set, get) => ({
  loaded: false,
  quotes: new Map(),
  statuses: new Map(),
  refreshing: false,
  offline: false,
  lastAttemptAt: null,
  disabled: new Set(),

  async load() {
    try {
      const [quotes, statuses] = await Promise.all([readQuotes(), readStatuses()]);
      set({ quotes, statuses: new Map(statuses.map((s) => [s.source, s])) });
    } finally {
      set({ loaded: true }); // also on an unreadable cache: the refresh fills the list
    }
  },

  async refresh({ auto = false } = {}) {
    const state = get();
    const now = Date.now();
    if (state.refreshing) return;
    if (auto && !mayAutoRefresh(state.lastAttemptAt, now)) return;
    set({ refreshing: true, lastAttemptAt: now });
    try {
      const sources = __DEV__ ? SOURCES.filter((s) => !state.disabled.has(s.id)) : SOURCES;
      // Show each price as soon as it is decided; the cache is written once at the end.
      const show = (fresh: Quote[]) => {
        const quotes = new Map(get().quotes);
        for (const q of fresh) quotes.set(q.asset, q);
        set({ quotes, offline: false });
      };
      const result = await refresh(sources, fetchText, state.quotes, Date.now, show);
      await save(result.quotes, result.statuses);
      set({
        statuses: mergeStatuses(get().statuses, result.statuses),
        offline: result.offline,
      });
    } finally {
      set({ refreshing: false });
    }
  },

  toggleDisabled(id) {
    if (!__DEV__) return;
    const disabled = new Set(get().disabled);
    if (!disabled.delete(id)) disabled.add(id);
    set({ disabled });
  },
}));
