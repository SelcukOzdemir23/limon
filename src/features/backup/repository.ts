import { getDb } from '@/shared/db';
import * as ledger from '@/features/ledger/repository';
import * as goals from '@/features/goals/repository';
import * as yardstick from '@/features/yardstick/repository';
import { useLanguage } from '@/shared/i18n/language';
import type { Backup } from './format';

/** Everything the user made, as stored now (spec FR-003). */
export async function readBackup(exportedAt: string): Promise<Backup> {
  const [transactions, goalList, unit, dailyRecords] = await Promise.all([
    ledger.readAll(),
    goals.readAll(),
    yardstick.readYardstick(),
    yardstick.readRecords(),
  ]);
  return {
    exportedAt,
    transactions: transactions.sort((a, b) => a.id - b.id),
    goals: goalList,
    settings: { yardstick: unit, language: useLanguage.getState().choice },
    dailyRecords: dailyRecords.sort((a, b) =>
      a.date === b.date ? a.asset.localeCompare(b.asset) : a.date < b.date ? -1 : 1,
    ),
  };
}

const SETTING =
  'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value';

/**
 * Replaces all user data in one transaction (spec FR-005): if any statement fails,
 * nothing changes. Cached prices and history are kept; they are not the user's.
 */
export async function replaceAll(backup: Backup): Promise<void> {
  const db = await getDb();
  await db.withExclusiveTransactionAsync(async (tx) => {
    await tx.execAsync('DELETE FROM transactions; DELETE FROM goals; DELETE FROM daily_records;');
    // One prepared statement for the many rows (SC-002).
    const insert = await tx.prepareAsync(
      `INSERT INTO transactions (id, asset_id, side, date, quantity, unit_price, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    try {
      for (const t of backup.transactions) {
        await insert.executeAsync(
          t.id,
          t.asset,
          t.side,
          t.date,
          t.quantity,
          t.unitPrice,
          t.note,
          t.createdAt,
        );
      }
    } finally {
      await insert.finalizeAsync();
    }
    for (const g of backup.goals) {
      await tx.runAsync(
        'INSERT INTO goals (id, name, asset_id, target, target_month, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        g.id,
        g.name,
        g.asset,
        g.target,
        g.targetMonth,
        g.createdAt,
      );
    }
    for (const r of backup.dailyRecords) {
      await tx.runAsync(
        'INSERT INTO daily_records (date, asset_id, bid_plus_ask, source_id) VALUES (?, ?, ?, ?)',
        r.date,
        r.asset,
        r.bidPlusAsk,
        r.source,
      );
    }
    await tx.runAsync(SETTING, 'yardstick', backup.settings.yardstick);
    await tx.runAsync(SETTING, 'language', backup.settings.language);
  });
}
