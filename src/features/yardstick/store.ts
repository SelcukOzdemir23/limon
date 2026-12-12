import { useMemo } from 'react';
import { create } from 'zustand';
import { toIsoDate } from '@/features/ledger/format';
import { useHoldings, useLedger } from '@/features/ledger/store';
import { summary } from '@/features/ledger/holdings';
import type { Transaction } from '@/features/ledger/types';
import { FetchError, fetchText } from '@/features/prices/http';
import {
  frankfurter,
  goldMonthly,
  HISTORY_SOURCES,
  type Coverage,
  type HistorySourceId,
} from '@/features/prices/sources/history';
import { usePrices } from '@/features/prices/store';
import { ParseError, type ErrorKind, type Quote } from '@/features/prices/types';
import {
  fromLira,
  fromLiraSummary,
  transactionTotal,
  unitHolding,
  unitSummary,
  type UnitHolding,
  type UnitSummary,
  type UnitTotal,
} from './convert';
import { contrast, type Contrast } from './contrast';
import { buildHistory, EMPTY_HISTORY, withRecord, type DailyRecord, type History } from './rates';
import * as repo from './repository';
import { FOREIGN_UNITS, type YardstickId } from './units';

const HISTORY_TIMEOUT_MS = 20_000;

/** A history source as the sources list shows it (spec US4). */
export type HistoryStatus = {
  coverage: (Coverage & { fetchedAt: number }) | null;
  lastError: { kind: ErrorKind; at: number } | null;
};

type YardstickState = {
  loaded: boolean;
  unit: YardstickId;
  /** Raw cached bodies; parsed only once a unit other than lira needs them (FR-013). */
  rows: ReadonlyMap<HistorySourceId, repo.HistoryRow>;
  records: readonly DailyRecord[];
  history: History;
  parsed: boolean;
  statuses: ReadonlyMap<HistorySourceId, HistoryStatus>;
  loadingHistory: boolean;
  load: () => Promise<void>;
  choose: (unit: YardstickId) => Promise<void>;
  /** In lira it does nothing unless `anyUnit`, as for a backdated price hint. */
  refreshHistory: (anyUnit?: boolean) => Promise<void>;
  /** Parses cached history and fetches what is due, whatever the unit (sheet price hint). */
  ensureHistory: () => Promise<void>;
  record: (quotes: Iterable<Quote>) => Promise<void>;
};

/** Parses whatever is cached; a body that no longer parses is simply not used. */
function parseRows(
  rows: ReadonlyMap<HistorySourceId, repo.HistoryRow>,
  records: readonly DailyRecord[],
): History {
  const fxRow = rows.get('frankfurter');
  const goldRow = rows.get('goldMonthly');
  const safe = <T>(parse: () => T[]): T[] => {
    try {
      return parse();
    } catch (error) {
      if (error instanceof ParseError) return [];
      throw error;
    }
  };
  return buildHistory(
    fxRow ? safe(() => frankfurter.parse(fxRow.body)) : [],
    goldRow ? safe(() => goldMonthly.parse(goldRow.body)) : [],
    fxRow ? toIsoDate(new Date(fxRow.fetchedAt)) : null,
    records,
  );
}

const statusOf = (row: repo.HistoryRow | undefined, prev?: HistoryStatus): HistoryStatus => ({
  coverage: row ? { first: row.first, last: row.last, fetchedAt: row.fetchedAt } : null,
  lastError: prev?.lastError ?? null,
});

export const useYardstick = create<YardstickState>((set, get) => ({
  loaded: false,
  unit: 'TRY',
  rows: new Map(),
  records: [],
  history: EMPTY_HISTORY,
  parsed: false,
  statuses: new Map(),
  loadingHistory: false,

  async load() {
    try {
      const [unit, rows, records] = await Promise.all([
        repo.readYardstick(),
        repo.readHistory(),
        repo.readRecords(),
      ]);
      const byId = new Map(rows.map((r) => [r.source, r]));
      const parsed = unit !== 'TRY';
      set({
        unit,
        rows: byId,
        records,
        parsed,
        history: parsed ? parseRows(byId, records) : EMPTY_HISTORY,
        statuses: new Map(HISTORY_SOURCES.map((s) => [s.id, statusOf(byId.get(s.id))])),
      });
    } finally {
      set({ loaded: true }); // an unreadable setting or cache falls back to lira, no history
    }
  },

  async choose(unit) {
    const { rows, records, parsed } = get();
    set({
      unit,
      ...(unit !== 'TRY' && !parsed ? { parsed: true, history: parseRows(rows, records) } : {}),
    });
    await repo.writeYardstick(unit);
    if (unit !== 'TRY') await get().refreshHistory();
  },

  /** Fetches each history source that is missing or old (research R6); never throws. */
  async refreshHistory(anyUnit = false) {
    const state = get();
    if ((state.unit === 'TRY' && !anyUnit) || state.loadingHistory) return;
    const now = Date.now();
    const due = HISTORY_SOURCES.filter((s) => {
      const row = state.rows.get(s.id);
      return !row || now - row.fetchedAt > s.maxAgeMs;
    });
    if (due.length === 0) return;
    set({ loadingHistory: true });
    try {
      for (const source of due) {
        let error: ErrorKind | null = null;
        try {
          const body = await fetchText(source.url, HISTORY_TIMEOUT_MS);
          const coverage = source.cover(body);
          if (source.acceptable(coverage, Date.now())) {
            const row: repo.HistoryRow = {
              source: source.id,
              body,
              fetchedAt: Date.now(),
              ...coverage,
            };
            await repo.writeHistory(row);
            set({ rows: new Map(get().rows).set(source.id, row) });
          } else error = 'invalid';
        } catch (e) {
          if (e instanceof FetchError) error = e.kind;
          else if (e instanceof ParseError) error = 'parse';
          else throw e;
        }
        const statuses = new Map(get().statuses);
        const prev = statuses.get(source.id);
        statuses.set(source.id, {
          ...statusOf(get().rows.get(source.id), prev),
          lastError: error ? { kind: error, at: Date.now() } : (prev?.lastError ?? null),
        });
        set({ statuses });
      }
      set({ history: parseRows(get().rows, get().records), parsed: true });
    } finally {
      set({ loadingHistory: false });
    }
  },

  async ensureHistory() {
    const { parsed, rows, records } = get();
    if (!parsed) set({ parsed: true, history: parseRows(rows, records) });
    await get().refreshHistory(true);
  },

  /** Keeps one price per unit per day from the app's own fetches (FR-010, research R5). */
  async record(quotes) {
    const fresh: DailyRecord[] = [];
    for (const q of quotes) {
      const asset = FOREIGN_UNITS.find((u) => u === q.asset);
      if (!asset) continue;
      const r: DailyRecord = {
        date: toIsoDate(new Date(q.fetchedAt)),
        asset,
        bidPlusAsk: q.bid + q.ask,
        source: q.source,
      };
      const known = get().records.find((x) => x.date === r.date && x.asset === r.asset);
      if (known?.bidPlusAsk === r.bidPlusAsk && known.source === r.source) continue;
      fresh.push(r);
    }
    if (fresh.length === 0) return;
    await repo.writeRecords(fresh);
    const keys = new Set(fresh.map((r) => `${r.asset}:${r.date}`));
    const records = [...get().records.filter((r) => !keys.has(`${r.asset}:${r.date}`)), ...fresh];
    set({ records, history: fresh.reduce(withRecord, get().history) });
  },
}));

/** Every holding in the chosen unit (in lira: the 002 holdings, unchanged). */
export function useUnitHoldings(): UnitHolding[] {
  const holdings = useHoldings();
  const unit = useYardstick((s) => s.unit);
  const history = useYardstick((s) => s.history);
  const txs = useLedger((s) => s.transactions);
  const quotes = usePrices((s) => s.quotes);
  return useMemo(() => {
    if (unit === 'TRY') return holdings.map(fromLira);
    const unitQuote = quotes.get(unit) ?? null;
    return holdings.map((h) => unitHolding(h, txs, unit, history, unitQuote));
  }, [holdings, unit, history, txs, quotes]);
}

/** Totals in the chosen unit, and the contrast with lira (spec FR-014). */
export function useUnitSummary(
  holdings: readonly UnitHolding[],
  now: number,
): { summary: UnitSummary; contrast: Contrast | null } {
  const unit = useYardstick((s) => s.unit);
  const liraHoldings = useHoldings();
  const quotes = usePrices((s) => s.quotes);
  return useMemo(() => {
    const lira = fromLiraSummary(summary(liraHoldings, now));
    if (unit === 'TRY') return { summary: lira, contrast: null };
    const yard = unitSummary(holdings, unit, quotes.get(unit) ?? null, now);
    return { summary: yard, contrast: contrast(lira, yard) };
  }, [holdings, unit, liraHoldings, quotes, now]);
}

/** A transaction's total in the chosen unit at its date; null in lira (spec FR-004). */
export function useTransactionTotal(tx: Transaction): UnitTotal | null {
  const unit = useYardstick((s) => s.unit);
  const history = useYardstick((s) => s.history);
  return useMemo(
    () => (unit === 'TRY' ? null : transactionTotal(tx, unit, history)),
    [tx, unit, history],
  );
}
