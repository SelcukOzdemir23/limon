import type { AssetId } from '@/features/prices/assets';
import type { Quote } from '@/features/prices/types';
import type { Minor4 } from '@/shared/money/minor4';
import type { Fraction } from './fraction';

export type Side = 'buy' | 'sell';

/** data-model.md Transaction; quantity is scaled by Asset.quantityDecimals. */
export type Transaction = {
  id: number;
  asset: AssetId;
  side: Side;
  /** Local calendar date, `YYYY-MM-DD`. */
  date: string;
  quantity: number;
  /** Minor4, a whole number of kuruş. */
  unitPrice: Minor4;
  note: string | null;
  createdAt: number;
};

/** One asset's ledger folded in order (research R3). Money in Minor4, quantity scaled. */
export type Position = {
  quantity: bigint;
  cost: Fraction;
  realised: Fraction;
};

/** The first sale that sells more than was held on its date (FR-006). */
export type Violation = { date: string; held: bigint; selling: bigint };

export type FoldResult = { position: Position } | { violation: Violation };

export type Change = { insert: Transaction } | { update: Transaction } | { delete: number };

/** data-model.md Holding, derived on every read. */
export type Holding = {
  asset: AssetId;
  quantity: bigint;
  cost: Fraction;
  averageCost: Fraction | null;
  realised: Fraction;
  quote: Quote | null;
  value: Fraction | null;
  gain: Fraction | null;
  gainPercent: Fraction | null;
};

/** data-model.md Portfolio summary. */
export type Summary = {
  value: Fraction;
  cost: Fraction;
  gain: Fraction;
  gainPercent: Fraction | null;
  missingPrice: AssetId[];
  stale: boolean;
  /** Quotes behind the totals, for the source stamp. */
  quotes: Quote[];
};
