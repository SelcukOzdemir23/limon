import type { Minor4 } from '@/shared/money/minor4';

/** One ECB working day: euro in lira and in dollars, both ×10,000 (research R1). */
export type FxDay = { date: string; eurTry: Minor4; eurUsd: Minor4 };

/** One month's world gold price, US dollars per troy ounce ×10,000 (research R2). */
export type GoldMonth = { month: string; usdPerOunce: Minor4 };

export type HistorySourceId = 'frankfurter' | 'goldMonthly';

/** What a parsed body covers, for the cache row and the sources list. */
export type Coverage = { first: string; last: string };

export type HistorySource<T> = {
  id: HistorySourceId;
  name: string;
  website: string;
  /** One fixed URL, the same for every user (spec FR-012). */
  url: string;
  /** Refetch when the cached body is older than this. */
  maxAgeMs: number;
  /** Throws ParseError on an unexpected shape. */
  parse(body: string): T[];
  /** Parses `body` and says what it covers; throws ParseError like `parse`. */
  cover(body: string): Coverage;
  /** Whether a fresh body may replace the cache (research R6). */
  acceptable(coverage: Coverage, now: number): boolean;
};
