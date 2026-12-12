import type { SourceId, Quote } from '@/features/prices/types';
import type { FxDay, GoldMonth } from '@/features/prices/sources/history';
import { div, frac, mul, type Fraction } from '@/features/ledger/fraction';
import type { Minor4 } from '@/shared/money/minor4';
import type { ForeignUnit } from './units';

/** The app's own price of a unit on a day it fetched prices (data-model.md Daily record). */
export type DailyRecord = {
  date: string;
  asset: ForeignUnit;
  bidPlusAsk: Minor4;
  source: SourceId;
};

/** What a rate rests on, for the explanation sheet (data-model.md Rate.basis). */
export type Basis =
  | { kind: 'published'; unit: ForeignUnit; day: string }
  | { kind: 'record'; unit: ForeignUnit; day: string; source: SourceId }
  | { kind: 'approximate'; unit: ForeignUnit; month: string };

export type RateKind = Basis['kind'];

/** Lira per one unit, in Minor4 (data-model.md Rate). */
export type Rate = { rate: Fraction; kind: RateKind; basis: Basis };
export type MissingReason = 'notYet' | 'beforeData';
export type Missing = { missing: MissingReason };

/** The first day any rate exists for: the 2005 lira (spec Assumptions). */
export const FIRST_DAY = '2005-01-01';
/** Grams in a troy ounce, as an exact fraction. */
const GRAMS_PER_OUNCE = frac(311_035n, 10_000n);
const MINOR4 = 10_000n;

export type History = {
  fx: readonly FxDay[];
  /** Local date of the fetch that gave `fx`: days before it are final (research R3). */
  fxFetchedOn: string | null;
  gold: ReadonlyMap<string, GoldMonth>;
  records: ReadonlyMap<string, DailyRecord>;
  /** Monthly dollar rates, computed once per month on demand. */
  monthUsd: Map<string, Fraction | null>;
};

const recordKey = (unit: ForeignUnit, date: string) => `${unit}:${date}`;

export function buildHistory(
  fx: readonly FxDay[],
  gold: readonly GoldMonth[],
  fxFetchedOn: string | null,
  records: readonly DailyRecord[],
): History {
  return {
    fx,
    fxFetchedOn,
    gold: new Map(gold.map((g) => [g.month, g])),
    records: new Map(records.map((r) => [recordKey(r.asset, r.date), r])),
    monthUsd: new Map(),
  };
}

export const EMPTY_HISTORY = buildHistory([], [], null, []);

/** A copy with one more daily record (the last of a day wins). */
export function withRecord(history: History, record: DailyRecord): History {
  const records = new Map(history.records);
  records.set(recordKey(record.asset, record.date), record);
  return { ...history, records };
}

/** Dollar in lira on an ECB day: `eurTry ÷ eurUsd`, as Minor4. */
const usdOf = (day: FxDay): Fraction => frac(BigInt(day.eurTry) * MINOR4, BigInt(day.eurUsd));
const eurOf = (day: FxDay): Fraction => frac(BigInt(day.eurTry));

/** Index of the last ECB day on or before `date`, or −1. */
function dayOnOrBefore(fx: readonly FxDay[], date: string): number {
  let lo = 0;
  let hi = fx.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if ((fx[mid]?.date ?? '') <= date) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found;
}

/**
 * The month's dollar rate in lira, Minor4: the cross of the month's mean euro rates,
 * mean(EUR→TRY) ÷ mean(EUR→USD) over its ECB days (research R2). Null without days.
 */
function monthUsd(history: History, month: string): Fraction | null {
  const cached = history.monthUsd.get(month);
  if (cached !== undefined) return cached;
  let eurTry = 0n;
  let eurUsd = 0n;
  for (const d of history.fx) {
    if (!d.date.startsWith(month)) continue;
    eurTry += BigInt(d.eurTry);
    eurUsd += BigInt(d.eurUsd);
  }
  const rate = eurUsd > 0n ? frac(eurTry * MINOR4, eurUsd) : null;
  history.monthUsd.set(month, rate);
  return rate;
}

/**
 * The unit's price on `date`, by spec FR-008: published day (or the nearest earlier
 * one) → the app's own record → for gram gold the monthly approximation → missing.
 */
export function rateOn(history: History, unit: ForeignUnit, date: string): Rate | Missing {
  if (date < FIRST_DAY) return { missing: 'beforeData' };

  if (unit !== 'GOLD_GRAM' && history.fxFetchedOn !== null && date < history.fxFetchedOn) {
    const i = dayOnOrBefore(history.fx, date);
    const day = history.fx[i];
    if (day) {
      return {
        rate: unit === 'USD' ? usdOf(day) : eurOf(day),
        kind: 'published',
        basis: { kind: 'published', unit, day: day.date },
      };
    }
  }

  const record = history.records.get(recordKey(unit, date));
  if (record) {
    return {
      rate: frac(BigInt(record.bidPlusAsk), 2n),
      kind: 'record',
      basis: { kind: 'record', unit, day: date, source: record.source },
    };
  }

  if (unit === 'GOLD_GRAM') {
    const month = date.slice(0, 7);
    const gold = history.gold.get(month);
    const usd = gold ? monthUsd(history, month) : null;
    if (gold && usd) {
      // (usdPerOunce ÷ 10,000) × usd ÷ 31.1035, in Minor4 lira per gram.
      const rate = div(mul(frac(BigInt(gold.usdPerOunce), MINOR4), usd), GRAMS_PER_OUNCE);
      return { rate, kind: 'approximate', basis: { kind: 'approximate', unit, month } };
    }
  }

  return { missing: 'notYet' };
}

/** Today's price of the unit: the midpoint of its quote (spec FR-006, research R4). */
export const todayRate = (quote: Quote): Fraction =>
  frac(BigInt(quote.bid) + BigInt(quote.ask), 2n);

export const isMissing = (r: Rate | Missing): r is Missing => 'missing' in r;
