import { getDb } from '@/shared/db';
import type { HistorySourceId } from '@/features/prices/sources/history';
import type { SourceId } from '@/features/prices/types';
import type { DailyRecord } from './rates';
import { FOREIGN_UNITS, isYardstickId, type ForeignUnit, type YardstickId } from './units';

/** The chosen unit; anything unreadable is lira (spec FR-002). */
export async function readYardstick(): Promise<YardstickId> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM settings WHERE key = 'yardstick'",
  );
  return isYardstickId(row?.value) ? row.value : 'TRY';
}

export async function writeYardstick(unit: YardstickId): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    "INSERT INTO settings (key, value) VALUES ('yardstick', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    unit,
  );
}

/** data-model.md History cache. */
export type HistoryRow = {
  source: HistorySourceId;
  body: string;
  fetchedAt: number;
  first: string;
  last: string;
};

export async function readHistory(): Promise<HistoryRow[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    source_id: HistorySourceId;
    body: string;
    fetched_at: number;
    first_period: string;
    last_period: string;
  }>('SELECT * FROM history_cache');
  return rows.map((r) => ({
    source: r.source_id,
    body: r.body,
    fetchedAt: r.fetched_at,
    first: r.first_period,
    last: r.last_period,
  }));
}

export async function writeHistory(row: HistoryRow): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO history_cache (source_id, body, fetched_at, first_period, last_period) VALUES (?, ?, ?, ?, ?)',
    row.source,
    row.body,
    row.fetchedAt,
    row.first,
    row.last,
  );
}

const isForeignUnit = (v: string): v is ForeignUnit =>
  (FOREIGN_UNITS as readonly string[]).includes(v);

export async function readRecords(): Promise<DailyRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    date: string;
    asset_id: string;
    bid_plus_ask: number;
    source_id: SourceId;
  }>('SELECT * FROM daily_records');
  return rows.flatMap((r) =>
    isForeignUnit(r.asset_id)
      ? [{ date: r.date, asset: r.asset_id, bidPlusAsk: r.bid_plus_ask, source: r.source_id }]
      : [],
  );
}

/** The last refresh of a day replaces earlier ones (research R5). */
export async function writeRecords(records: readonly DailyRecord[]): Promise<void> {
  if (records.length === 0) return;
  const db = await getDb();
  await db.withExclusiveTransactionAsync(async (tx) => {
    for (const r of records) {
      await tx.runAsync(
        'INSERT OR REPLACE INTO daily_records (date, asset_id, bid_plus_ask, source_id) VALUES (?, ?, ?, ?)',
        r.date,
        r.asset,
        r.bidPlusAsk,
        r.source,
      );
    }
  });
}
