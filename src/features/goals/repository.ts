import { getDb } from '@/shared/db';
import { isAssetId } from '@/features/prices/assets';
import type { Goal } from './types';

type Row = {
  id: number;
  name: string;
  asset_id: string;
  target: number;
  target_month: string | null;
  created_at: number;
};

const COLUMNS = 'id, name, asset_id, target, target_month, created_at';

/** Every stored goal in creation order (research R6); unknown assets are skipped. */
export async function readAll(): Promise<Goal[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Row>(`SELECT ${COLUMNS} FROM goals ORDER BY id`);
  return rows.flatMap((r) =>
    isAssetId(r.asset_id)
      ? [
          {
            id: r.id,
            name: r.name,
            asset: r.asset_id,
            target: r.target,
            targetMonth: r.target_month,
            createdAt: r.created_at,
          },
        ]
      : [],
  );
}

const values = (g: Omit<Goal, 'id'>) =>
  [g.name, g.asset, g.target, g.targetMonth, g.createdAt] as const;

/** Stores a new goal and returns its id. */
export async function insert(g: Omit<Goal, 'id'>): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    'INSERT INTO goals (name, asset_id, target, target_month, created_at) VALUES (?, ?, ?, ?, ?)',
    ...values(g),
  );
  return result.lastInsertRowId;
}

/** Puts a deleted goal back with its id, so it keeps its place (undo, research R4). */
export async function restore(g: Goal): Promise<void> {
  const db = await getDb();
  await db.runAsync(`INSERT INTO goals (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?)`, g.id, ...values(g));
}

export async function update(g: Goal): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE goals SET name = ?, asset_id = ?, target = ?, target_month = ? WHERE id = ?',
    g.name,
    g.asset,
    g.target,
    g.targetMonth,
    g.id,
  );
}

export async function remove(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM goals WHERE id = ?', id);
}
