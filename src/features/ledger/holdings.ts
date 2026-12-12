import { ASSETS, assetById, type AssetId } from '@/features/prices/assets';
import { isStale } from '@/features/prices/freshness';
import type { Quote } from '@/features/prices/types';
import { ZERO, div, frac, isZero, sub, sum } from './fraction';
import type { Holding, Position, Summary } from './types';

/** data-model.md Holding: value at the dealer buying price (bid), none without a quote. */
export function holding(asset: AssetId, position: Position, quote: Quote | null): Holding {
  const { quantity, cost, realised } = position;
  const scale = 10n ** BigInt(assetById(asset).quantityDecimals);
  const units = frac(quantity, scale);
  const value = quote ? frac(quantity * BigInt(quote.bid), scale) : null;
  const gain = value ? sub(value, cost) : null;
  return {
    asset,
    quantity,
    cost,
    averageCost: quantity > 0n ? div(cost, units) : null,
    realised,
    quote,
    value,
    gain,
    gainPercent: gain && !isZero(cost) ? div(gain, cost) : null,
  };
}

/** data-model.md Portfolio summary over held assets; assets without a price are named, not zeroed. */
export function summary(holdings: readonly Holding[], now: number): Summary {
  const held = holdings.filter((h) => h.quantity > 0n);
  const priced = held.filter((h) => h.value !== null);
  const value = sum(priced.map((h) => h.value ?? ZERO));
  const cost = sum(priced.map((h) => h.cost));
  const gain = sub(value, cost);
  const quotes = priced.flatMap((h) => (h.quote ? [h.quote] : []));
  return {
    value,
    cost,
    gain,
    gainPercent: isZero(cost) ? null : div(gain, cost),
    missingPrice: held.filter((h) => h.value === null).map((h) => h.asset),
    stale: quotes.some((q) => isStale(q.fetchedAt, now)),
    quotes,
  };
}

/** Catalog order (Asset.order), for lists. */
export const byCatalogOrder = (a: { asset: AssetId }, b: { asset: AssetId }): number =>
  ASSETS.findIndex((x) => x.id === a.asset) - ASSETS.findIndex((x) => x.id === b.asset);
