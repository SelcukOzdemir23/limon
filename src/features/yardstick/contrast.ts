import type { Fraction } from '@/features/ledger/fraction';
import { percentDirection } from '@/features/ledger/format';
import type { UnitSummary } from './convert';

export type Contrast = { lira: Fraction; unit: Fraction };

/**
 * The lira and unit percents when they point opposite ways (spec FR-014, research R8);
 * null in lira, when either percent shows as 0.0 or is unknown, or a holding is left out.
 */
export function contrast(lira: UnitSummary, yard: UnitSummary): Contrast | null {
  if (yard.unit === 'TRY' || !yard.priced) return null;
  if (yard.missingCost.length > 0 || yard.missingPrice.length > 0) return null;
  if (!lira.gainPercent || !yard.gainPercent) return null;
  // Compared as shown: a percent that rounds to 0.0 is no direction at all.
  const a = percentDirection(lira.gainPercent);
  const b = percentDirection(yard.gainPercent);
  if (a === 'flat' || b === 'flat' || a === b) return null;
  return { lira: lira.gainPercent, unit: yard.gainPercent };
}
