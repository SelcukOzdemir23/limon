import type { Quote, RawQuote } from './types';

/** Largest accepted move of the bid against the cached bid (research R7). */
export const MAX_JUMP = 0.2;

/** data-model.md Quote validation: positive prices, bid ≤ ask, no implausible jump. */
export function isValidQuote(quote: RawQuote, cached: Quote | undefined): boolean {
  if (!(quote.bid > 0) || !(quote.ask > 0) || quote.bid > quote.ask) return false;
  if (!cached) return true;
  return Math.abs(quote.bid - cached.bid) <= cached.bid * MAX_JUMP;
}
