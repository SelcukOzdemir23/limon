import { parseDot } from '@/shared/money/minor4';
import { toIsoDate } from '@/features/ledger/format';
import { ParseError } from '../../types';
import type { GoldMonth, HistorySource } from './types';

const DAY_MS = 86_400_000;
/** History starts with the 2005 lira (spec Assumptions). */
const FIRST_MONTH = '2005-01';

/** Reads `Date,Price` rows; months before 2005 are dropped (research R2, contract 3–4). */
export function parseGoldMonthly(body: string): GoldMonth[] {
  const lines = body.trim().split(/\r?\n/);
  if (lines[0]?.trim() !== 'Date,Price') throw new ParseError('gold: unexpected header');
  const months: GoldMonth[] = [];
  for (const line of lines.slice(1)) {
    const [month = '', price = ''] = line.trim().split(',');
    if (!/^\d{4}-\d{2}$/.test(month)) throw new ParseError(`gold: bad month ${month}`);
    const usdPerOunce = parseDot(price);
    if (usdPerOunce === null || usdPerOunce <= 0) throw new ParseError(`gold: bad price ${month}`);
    if (month < FIRST_MONTH) continue;
    const previous = months[months.length - 1];
    if (previous && previous.month >= month) throw new ParseError('gold: months out of order');
    months.push({ month, usdPerOunce });
  }
  if (months.length === 0) throw new ParseError('gold: no months');
  return months;
}

export const goldMonthly: HistorySource<GoldMonth> = {
  id: 'goldMonthly',
  name: 'World Bank · datasets/gold-prices',
  website: 'https://github.com/datasets/gold-prices',
  url: 'https://raw.githubusercontent.com/datasets/gold-prices/main/data/monthly.csv',
  maxAgeMs: 24 * 3_600_000,
  parse: parseGoldMonthly,
  cover(body) {
    const months = parseGoldMonthly(body);
    return { first: months[0]?.month ?? '', last: months[months.length - 1]?.month ?? '' };
  },
  acceptable: ({ first, last }, now) =>
    first <= FIRST_MONTH && last >= toIsoDate(new Date(now - 70 * DAY_MS)).slice(0, 7),
};
