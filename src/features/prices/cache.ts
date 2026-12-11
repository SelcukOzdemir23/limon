import { getDb } from '@/shared/db';
import { isAssetId, type AssetId } from './assets';
import type { ErrorKind, Quote, SourceId, SourceStatus } from './types';

type QuoteRow = {
  asset_id: string;
  source_id: SourceId;
  bid: number;
  ask: number;
  fetched_at: number;
  source_time: number | null;
};

type StatusRow = {
  source_id: SourceId;
  last_success_at: number | null;
  last_error_at: number | null;
  last_error: ErrorKind | null;
};

export async function readQuotes(): Promise<Map<AssetId, Quote>> {
  const db = await getDb();
  const rows = await db.getAllAsync<QuoteRow>('SELECT * FROM quote_cache');
  const quotes = new Map<AssetId, Quote>();
  for (const r of rows) {
    if (!isAssetId(r.asset_id)) continue;
    quotes.set(r.asset_id, {
      asset: r.asset_id,
      source: r.source_id,
      bid: r.bid,
      ask: r.ask,
      fetchedAt: r.fetched_at,
      sourceTime: r.source_time,
    });
  }
  return quotes;
}

export async function readStatuses(): Promise<SourceStatus[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<StatusRow>('SELECT * FROM source_status');
  return rows.map((r) => ({
    source: r.source_id,
    lastSuccessAt: r.last_success_at,
    lastErrorAt: r.last_error_at,
    lastError: r.last_error,
  }));
}

/**
 * Saves accepted quotes and the new source statuses in one transaction. A status keeps
 * its previous success or error time when this refresh did not change it.
 */
export async function save(quotes: Quote[], statuses: SourceStatus[]): Promise<void> {
  const db = await getDb();
  await db.withExclusiveTransactionAsync(async (tx) => {
    for (const q of quotes) {
      await tx.runAsync(
        `INSERT OR REPLACE INTO quote_cache (asset_id, source_id, bid, ask, fetched_at, source_time)
         VALUES (?, ?, ?, ?, ?, ?)`,
        q.asset,
        q.source,
        q.bid,
        q.ask,
        q.fetchedAt,
        q.sourceTime,
      );
    }
    for (const s of statuses) {
      await tx.runAsync(
        `INSERT INTO source_status (source_id, last_success_at, last_error_at, last_error)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(source_id) DO UPDATE SET
           last_success_at = COALESCE(excluded.last_success_at, last_success_at),
           last_error_at = COALESCE(excluded.last_error_at, last_error_at),
           last_error = CASE WHEN excluded.last_error_at IS NULL THEN last_error ELSE excluded.last_error END`,
        s.source,
        s.lastSuccessAt,
        s.lastErrorAt,
        s.lastError,
      );
    }
  });
}
