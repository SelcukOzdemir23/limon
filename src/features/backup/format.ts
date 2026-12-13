import { ASSETS, isAssetId } from '@/features/prices/assets';
import { fold } from '@/features/ledger/ledger';
import type { Transaction } from '@/features/ledger/types';
import type { Goal } from '@/features/goals/types';
import { NAME_MAX } from '@/features/goals/progress';
import type { DailyRecord } from '@/features/yardstick/rates';
import { FOREIGN_UNITS, isYardstickId, type YardstickId } from '@/features/yardstick/units';
import type { SourceId } from '@/features/prices/types';
import type { LanguageChoice } from '@/shared/i18n/language';

/** data-model.md Export file. Everything the user made; prices and history are left out. */
export type Backup = {
  exportedAt: string;
  transactions: Transaction[];
  goals: Goal[];
  settings: { yardstick: YardstickId; language: LanguageChoice };
  dailyRecords: DailyRecord[];
};

import product from '@/shared/product.json';

export const FORMAT = `${product.slug}-export`;
/** Files exported while the app was still called Limon (DECISIONS D14). */
const LEGACY_FORMATS = ['limon-export'];
export const VERSION = 1;

/** Why a file was refused (contracts/export.md); `at` is 1-based within its list. */
export type ImportError =
  | { code: 'notJson' }
  | { code: 'notOurs' }
  | { code: 'newer' }
  | { code: 'invalid'; list: 'transactions' | 'goals' | 'dailyRecords' | 'settings'; at: number }
  | { code: 'sale'; asset: Transaction['asset']; date: string };

export type Parsed = { ok: true; backup: Backup } | { ok: false; error: ImportError };

/** `mihenk-YYYY-MM-DD.json` for the given local date. */
export const fileName = (isoDate: string) => `${product.slug}-${isoDate}.json`;

/** The file's text: indented so a person can read it, keys in a fixed order. */
export function serialize(backup: Backup): string {
  return `${JSON.stringify(
    {
      format: FORMAT,
      version: VERSION,
      exportedAt: backup.exportedAt,
      settings: backup.settings,
      transactions: backup.transactions.map((t) => ({
        id: t.id,
        asset: t.asset,
        side: t.side,
        date: t.date,
        quantity: t.quantity,
        unitPrice: t.unitPrice,
        note: t.note,
        createdAt: t.createdAt,
      })),
      goals: backup.goals.map((g) => ({
        id: g.id,
        name: g.name,
        asset: g.asset,
        target: g.target,
        targetMonth: g.targetMonth,
        createdAt: g.createdAt,
      })),
      dailyRecords: backup.dailyRecords.map((r) => ({
        date: r.date,
        asset: r.asset,
        bidPlusAsk: r.bidPlusAsk,
        source: r.source,
      })),
    },
    null,
    2,
  )}\n`;
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) > 0;
const isTime = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;

/** A real calendar date `YYYY-MM-DD` (no 31 February). */
export function isDate(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m, d] = v.split('-').map(Number) as [number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

const isMonth = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const isLanguage = (v: unknown): v is LanguageChoice => v === 'system' || v === 'tr' || v === 'en';
const SOURCE_IDS: readonly SourceId[] = ['truncgil', 'altinkaynak', 'tcmb'];
const isSource = (v: unknown): v is SourceId => SOURCE_IDS.includes(v as SourceId);
const isForeign = (v: unknown): v is DailyRecord['asset'] =>
  FOREIGN_UNITS.includes(v as DailyRecord['asset']);

function transaction(v: unknown): Transaction | null {
  if (!isObj(v)) return null;
  const { id, asset, side, date, quantity, unitPrice, note, createdAt } = v;
  if (!isCount(id) || typeof asset !== 'string' || !isAssetId(asset)) return null;
  if (side !== 'buy' && side !== 'sell') return null;
  if (!isDate(date) || !isCount(quantity) || !isTime(createdAt)) return null;
  // Minor4 holding a whole number of kuruş, as the app stores it (002 data-model.md).
  if (!isCount(unitPrice) || unitPrice % 100 !== 0) return null;
  if (note !== null && (typeof note !== 'string' || note.length > 200)) return null;
  return { id, asset, side, date, quantity, unitPrice, note, createdAt };
}

function goal(v: unknown): Goal | null {
  if (!isObj(v)) return null;
  const { id, name, asset, target, targetMonth, createdAt } = v;
  if (!isCount(id) || typeof asset !== 'string' || !isAssetId(asset)) return null;
  if (typeof name !== 'string' || name.trim() === '' || name.length > NAME_MAX) return null;
  if (!isCount(target) || !isTime(createdAt)) return null;
  if (targetMonth !== null && !isMonth(targetMonth)) return null;
  return { id, name, asset, target, targetMonth, createdAt };
}

function record(v: unknown): DailyRecord | null {
  if (!isObj(v)) return null;
  const { date, asset, bidPlusAsk, source } = v;
  if (!isDate(date) || !isForeign(asset) || !isCount(bidPlusAsk) || !isSource(source)) return null;
  return { date, asset, bidPlusAsk, source };
}

/** Reads a list, refusing the first bad or duplicate entry by its 1-based place. */
function list<T>(
  value: unknown,
  name: 'transactions' | 'goals' | 'dailyRecords',
  read: (v: unknown) => T | null,
  key: (t: T) => string | number,
): T[] | ImportError {
  if (!Array.isArray(value)) return { code: 'invalid', list: name, at: 0 };
  const seen = new Set<string | number>();
  const out: T[] = [];
  for (const [i, v] of value.entries()) {
    const item = read(v);
    if (!item || seen.has(key(item))) return { code: 'invalid', list: name, at: i + 1 };
    seen.add(key(item));
    out.push(item);
  }
  return out;
}

const failed = (v: unknown): v is ImportError => isObj(v) && 'code' in v;

/** Checks the whole file before anything changes (spec FR-004, FR-006). */
export function parse(text: string): Parsed {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: { code: 'notJson' } };
  }
  if (
    !isObj(raw) ||
    (raw.format !== FORMAT && !LEGACY_FORMATS.includes(raw.format as string)) ||
    !Number.isSafeInteger(raw.version)
  ) {
    return { ok: false, error: { code: 'notOurs' } };
  }
  if ((raw.version as number) > VERSION) return { ok: false, error: { code: 'newer' } };
  if (
    (raw.version as number) < 1 ||
    typeof raw.exportedAt !== 'string' ||
    Number.isNaN(Date.parse(raw.exportedAt))
  ) {
    return { ok: false, error: { code: 'notOurs' } };
  }

  const s = raw.settings;
  if (!isObj(s) || !isYardstickId(s.yardstick) || !isLanguage(s.language)) {
    return { ok: false, error: { code: 'invalid', list: 'settings', at: 0 } };
  }

  const transactions = list(raw.transactions, 'transactions', transaction, (t) => t.id);
  if (failed(transactions)) return { ok: false, error: transactions };
  const goals = list(raw.goals, 'goals', goal, (g) => g.id);
  if (failed(goals)) return { ok: false, error: goals };
  const dailyRecords = list(
    raw.dailyRecords,
    'dailyRecords',
    record,
    (r) => `${r.asset}:${r.date}`,
  );
  if (failed(dailyRecords)) return { ok: false, error: dailyRecords };

  // The sale rule, as on every change in the app (002 FR-006).
  for (const { id } of ASSETS) {
    const result = fold(id, transactions);
    if ('violation' in result) {
      return { ok: false, error: { code: 'sale', asset: id, date: result.violation.date } };
    }
  }

  return {
    ok: true,
    backup: {
      exportedAt: raw.exportedAt,
      transactions,
      goals,
      settings: { yardstick: s.yardstick, language: s.language },
      dailyRecords,
    },
  };
}
