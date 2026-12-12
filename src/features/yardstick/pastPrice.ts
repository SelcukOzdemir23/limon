import type { AssetId } from '@/features/prices/assets';
import { isMissing, rateOn, type Basis, type History } from './rates';
import { FOREIGN_UNITS } from './units';

/** One asset's lira price on a past day, rounded to whole kuruş as Minor4 (fix: backdated hint). */
export type PastPrice = { minor4: number; basis: Basis };

/**
 * The price the sheet can offer for a backdated transaction: the yardstick rate of that
 * day (003 research R3) for the assets that have one (USD, EUR, gram gold); null for the
 * others, before 2005 and while history is missing. Never filled in without a tap.
 */
export function pastPrice(history: History, asset: AssetId, date: string): PastPrice | null {
  const unit = FOREIGN_UNITS.find((u) => u === asset);
  if (!unit) return null;
  const r = rateOn(history, unit, date);
  if (isMissing(r)) return null;
  // Minor4 → whole kuruş (100 Minor4), half up; rates are positive.
  const kurus = (r.rate.n + r.rate.d * 50n) / (r.rate.d * 100n);
  return { minor4: Number(kurus * 100n), basis: r.basis };
}
