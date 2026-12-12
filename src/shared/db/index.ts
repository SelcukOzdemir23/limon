import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

/**
 * Ordered migrations; index + 1 is the `user_version` after it runs (research R8).
 * Never edit a shipped migration: append a new one.
 */
const migrations: readonly string[] = [
  `CREATE TABLE quote_cache (
     asset_id TEXT PRIMARY KEY NOT NULL,
     source_id TEXT NOT NULL,
     bid INTEGER NOT NULL CHECK (bid > 0),
     ask INTEGER NOT NULL CHECK (ask >= bid),
     fetched_at INTEGER NOT NULL,
     source_time INTEGER
   );
   CREATE TABLE source_status (
     source_id TEXT PRIMARY KEY NOT NULL,
     last_success_at INTEGER,
     last_error_at INTEGER,
     last_error TEXT
   );`,
  // 002 data-model.md Transaction.
  `CREATE TABLE transactions (
     id INTEGER PRIMARY KEY,
     asset_id TEXT NOT NULL,
     side TEXT NOT NULL CHECK (side IN ('buy', 'sell')),
     date TEXT NOT NULL,
     quantity INTEGER NOT NULL CHECK (quantity > 0),
     unit_price INTEGER NOT NULL CHECK (unit_price > 0 AND unit_price % 100 = 0),
     note TEXT CHECK (note IS NULL OR length(note) <= 200),
     created_at INTEGER NOT NULL
   );
   CREATE INDEX transactions_by_asset ON transactions (asset_id, date, created_at);`,
  // 003 data-model.md Setting, History cache, Daily record.
  `CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
   CREATE TABLE history_cache (
     source_id TEXT PRIMARY KEY NOT NULL,
     body TEXT NOT NULL,
     fetched_at INTEGER NOT NULL,
     first_period TEXT NOT NULL,
     last_period TEXT NOT NULL
   );
   CREATE TABLE daily_records (
     date TEXT NOT NULL,
     asset_id TEXT NOT NULL,
     bid_plus_ask INTEGER NOT NULL CHECK (bid_plus_ask > 0),
     source_id TEXT NOT NULL,
     PRIMARY KEY (date, asset_id)
   );`,
];

let opening: Promise<SQLiteDatabase> | null = null;

async function migrate(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  for (let version = current; version < migrations.length; version++) {
    await db.withExclusiveTransactionAsync(async (tx) => {
      await tx.execAsync(migrations[version] ?? '');
      await tx.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}

/** The app's single database, opened and migrated once. */
export function getDb(): Promise<SQLiteDatabase> {
  opening ??= openDatabaseAsync('app.db').then(async (db) => {
    await db.execAsync('PRAGMA journal_mode = WAL');
    await migrate(db);
    return db;
  });
  return opening;
}
