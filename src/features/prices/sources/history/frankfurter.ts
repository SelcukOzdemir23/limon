import { parseDot } from '@/shared/money/minor4';
import { toIsoDate } from '@/features/ledger/format';
import { ParseError } from '../../types';
import type { FxDay, HistorySource } from './types';

const DAY_MS = 86_400_000;
const DAY = /"(\d{4}-\d{2}-\d{2})":\{([^}]*)\}/g;
const rate = (block: string, code: string): string | null =>
  new RegExp(`"${code}":([0-9.]+)`).exec(block)?.[1] ?? null;

/** Reads ECB days from the raw JSON text, numbers as written (research R1, contract 1–2). */
export function parseFrankfurter(body: string): FxDay[] {
  const start = body.indexOf('"rates":');
  if (start < 0) throw new ParseError('frankfurter: no rates');
  const days: FxDay[] = [];
  for (const match of body.slice(start).matchAll(DAY)) {
    const date = match[1] ?? '';
    const eurTry = parseDot(rate(match[2] ?? '', 'TRY') ?? '');
    const eurUsd = parseDot(rate(match[2] ?? '', 'USD') ?? '');
    if (eurTry === null || eurUsd === null || eurTry <= 0 || eurUsd <= 0) {
      throw new ParseError(`frankfurter: bad rates on ${date}`);
    }
    const previous = days[days.length - 1];
    if (previous && previous.date >= date) throw new ParseError('frankfurter: days out of order');
    days.push({ date, eurTry, eurUsd });
  }
  if (days.length === 0) throw new ParseError('frankfurter: no days');
  return days;
}

export const frankfurter: HistorySource<FxDay> = {
  id: 'frankfurter',
  name: 'ECB · Frankfurter',
  website: 'https://frankfurter.dev',
  url: 'https://api.frankfurter.dev/v1/2005-01-01..?base=EUR&symbols=TRY,USD',
  maxAgeMs: 12 * 3_600_000,
  parse: parseFrankfurter,
  cover(body) {
    const days = parseFrankfurter(body);
    return { first: days[0]?.date ?? '', last: days[days.length - 1]?.date ?? '' };
  },
  acceptable: ({ first, last }, now) =>
    first <= '2005-01-03' && last >= toIsoDate(new Date(now - 10 * DAY_MS)),
};
