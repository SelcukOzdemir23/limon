import { getDb } from '@/shared/db';
import { isAssetId } from '@/features/prices/assets';
import type { Transaction } from './types';

type Row = {
  id: number;
  asset_id: string;
  side: string;
  date: string;
  quantity: number;
  unit_price: number;
  note: string | null;
  created_at: number;
};

const COLUMNS = 'id, asset_id, side, date, quantity, unit_price, note, created_at';

/** Every stored transaction (research R5); rows for unknown assets are skipped. */
export async function readAll(): Promise<Transaction[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Row>(`SELECT ${COLUMNS} FROM transactions`);
  return rows.flatMap((r) =>
    isAssetId(r.asset_id) && (r.side === 'buy' || r.side === 'sell')
      ? [
          {
            id: r.id,
            asset: r.asset_id,
            side: r.side,
            date: r.date,
            quantity: r.quantity,
            unitPrice: r.unit_price,
            note: r.note,
            createdAt: r.created_at,
          },
        ]
      : [],
  );
}

const values = (t: Omit<Transaction, 'id'>) =>
  [t.asset, t.side, t.date, t.quantity, t.unitPrice, t.note, t.createdAt] as const;

/** Stores a new transaction and returns its id. */
export async function insert(t: Omit<Transaction, 'id'>): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    `INSERT INTO transactions (asset_id, side, date, quantity, unit_price, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ...values(t),
  );
  return result.lastInsertRowId;
}

/** Puts a deleted row back with its id and entry time (undo, research R6). */
export async function restore(t: Transaction): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO transactions (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    t.id,
    ...values(t),
  );
}

/** Rewrites a transaction; `created_at` never changes. */
export async function update(t: Transaction): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE transactions SET asset_id = ?, side = ?, date = ?, quantity = ?, unit_price = ?, note = ?
     WHERE id = ?`,
    t.asset,
    t.side,
    t.date,
    t.quantity,
    t.unitPrice,
    t.note,
    t.id,
  );
}

export async function remove(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM transactions WHERE id = ?', id);
}
