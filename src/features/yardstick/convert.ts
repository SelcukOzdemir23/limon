import { assetById, type AssetId } from '@/features/prices/assets';
import { isStale } from '@/features/prices/freshness';
import type { Quote } from '@/features/prices/types';
import { ZERO, div, frac, isZero, mul, sub, sum, type Fraction } from '@/features/ledger/fraction';
import { foldIn, ledgerOrder, liraAmount } from '@/features/ledger/ledger';
import type { Holding, Summary, Transaction } from '@/features/ledger/types';
import {
  isMissing,
  rateOn,
  todayRate,
  type Basis,
  type History,
  type MissingReason,
  type RateKind,
} from './rates';
import type { YardstickId } from './units';

const MINOR4 = frac(10_000n);
const RANK: Record<RateKind, number> = { published: 0, record: 1, approximate: 2 };

/** Why a figure has no number: which reason, from which transaction date. */
export type Gap = { reason: MissingReason; date: string };

/** data-model.md Yardstick holding; money is Minor4 of the unit (1/10,000 of it). */
export type UnitHolding = {
  asset: AssetId;
  quantity: bigint;
  /** The asset's own quote (002), for the row's age. */
  quote: Quote | null;
  value: Fraction | null;
  cost: Fraction | null;
  averageCost: Fraction | null;
  realised: Fraction | null;
  gain: Fraction | null;
  gainPercent: Fraction | null;
  approximate: boolean;
  gap: Gap | null;
  bases: Basis[];
};

/** data-model.md Yardstick summary. */
export type UnitSummary = {
  unit: YardstickId;
  /** False only when the unit has no price today: nothing can be shown in it. */
  priced: boolean;
  value: Fraction;
  cost: Fraction;
  gain: Fraction;
  gainPercent: Fraction | null;
  missingPrice: AssetId[];
  /** Held assets left out of cost and gain, with the reason. */
  missingCost: { asset: AssetId; gap: Gap }[];
  approximate: boolean;
  stale: boolean;
  /** Quotes behind the figure: the assets' and, for a foreign unit, the unit's own. */
  quotes: Quote[];
  bases: Basis[];
};

/** A lira holding as shown: nothing approximate, nothing missing. */
export function fromLira(h: Holding): UnitHolding {
  return { ...h, approximate: false, gap: null, bases: [] };
}

export function fromLiraSummary(s: Summary): UnitSummary {
  return {
    ...s,
    unit: 'TRY',
    priced: true,
    missingCost: [],
    approximate: false,
    bases: [],
  };
}

/** A lira amount (Minor4) in the unit, at `rate` lira per unit (Minor4). */
const inUnit = (lira: Fraction, rate: Fraction): Fraction => div(mul(lira, MINOR4), rate);

type Converted = { amounts: Map<number, Fraction>; kind: RateKind; bases: Basis[] } | Gap;

/** Every transaction's amount in the unit at its date, or the first gap (research R7). */
function convertAll(
  txs: readonly Transaction[],
  unit: Exclude<YardstickId, 'TRY'>,
  history: History,
): Converted {
  const amounts = new Map<number, Fraction>();
  const bases = new Map<string, Basis>();
  let kind: RateKind = 'published';
  for (const tx of ledgerOrder(txs)) {
    const r = rateOn(history, unit, tx.date);
    if (isMissing(r)) return { reason: r.missing, date: tx.date };
    amounts.set(tx.id, inUnit(liraAmount(tx), r.rate));
    if (RANK[r.kind] > RANK[kind]) kind = r.kind;
    const b = r.basis;
    bases.set(b.kind === 'approximate' ? `m${b.month}` : `${b.kind}${b.day}`, b);
  }
  return { amounts, kind, bases: [...bases.values()] };
}

/**
 * A 002 holding in a unit other than lira (research R4, R7). `unitQuote` is today's
 * quote of the unit's own asset.
 */
export function unitHolding(
  h: Holding,
  txs: readonly Transaction[],
  unit: Exclude<YardstickId, 'TRY'>,
  history: History,
  unitQuote: Quote | null,
): UnitHolding {
  const scale = 10n ** BigInt(assetById(h.asset).quantityDecimals);
  const units = frac(h.quantity, scale);
  const value =
    h.asset === unit
      ? mul(units, MINOR4)
      : h.value && unitQuote
        ? inUnit(h.value, todayRate(unitQuote))
        : null;

  const own = txs.filter((t) => t.asset === h.asset);
  const converted = convertAll(own, unit, history);
  const base = { asset: h.asset, quantity: h.quantity, quote: h.quote, value };
  if ('reason' in converted) {
    return {
      ...base,
      cost: null,
      averageCost: null,
      realised: null,
      gain: null,
      gainPercent: null,
      approximate: false,
      gap: converted,
      bases: [],
    };
  }
  const folded = foldIn(h.asset, own, (tx) => converted.amounts.get(tx.id) ?? ZERO);
  // A stored ledger never oversells (002 FR-006); this only guards the types.
  if (!('position' in folded)) throw new Error('Ledger violation in a stored ledger');
  const { cost, realised } = folded.position;
  const gain = value ? sub(value, cost) : null;
  return {
    ...base,
    cost,
    averageCost: h.quantity > 0n ? div(cost, units) : null,
    realised,
    gain,
    gainPercent: gain && !isZero(cost) ? div(gain, cost) : null,
    approximate: converted.kind === 'approximate',
    gap: null,
    bases: converted.bases,
  };
}

/** Totals in the unit (data-model.md Yardstick summary, research R7). */
export function unitSummary(
  holdings: readonly UnitHolding[],
  unit: Exclude<YardstickId, 'TRY'>,
  unitQuote: Quote | null,
  now: number,
): UnitSummary {
  const held = holdings.filter((h) => h.quantity > 0n);
  const valued = held.filter((h) => h.value !== null);
  const costed = valued.filter((h) => h.cost !== null);
  const value = sum(valued.map((h) => h.value ?? ZERO));
  const costedValue = sum(costed.map((h) => h.value ?? ZERO));
  const cost = sum(costed.map((h) => h.cost ?? ZERO));
  const gain = sub(costedValue, cost);
  const quotes = valued.flatMap((h) => (h.quote && h.asset !== unit ? [h.quote] : []));
  if (unitQuote && valued.some((h) => h.asset !== unit)) quotes.push(unitQuote);
  return {
    unit,
    priced: unitQuote !== null || held.every((h) => h.asset === unit),
    value,
    cost,
    gain,
    gainPercent: isZero(cost) ? null : div(gain, cost),
    missingPrice: held.filter((h) => h.value === null).map((h) => h.asset),
    missingCost: valued.flatMap((h) => (h.gap ? [{ asset: h.asset, gap: h.gap }] : [])),
    approximate: valued.some((h) => h.approximate),
    stale: quotes.some((q) => isStale(q.fetchedAt, now)),
    quotes,
    bases: valued.flatMap((h) => h.bases),
  };
}

/** One transaction's total in the unit at its date (spec FR-004). */
export type UnitTotal = { value: Fraction; approximate: boolean } | { gap: Gap };

export function transactionTotal(
  tx: Transaction,
  unit: Exclude<YardstickId, 'TRY'>,
  history: History,
): UnitTotal {
  const r = rateOn(history, unit, tx.date);
  if (isMissing(r)) return { gap: { reason: r.missing, date: tx.date } };
  return { value: inUnit(liraAmount(tx), r.rate), approximate: r.kind === 'approximate' };
}
