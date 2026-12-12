import { readFileSync } from 'fs';
import { join } from 'path';
import { ParseError } from '../../types';
import { frankfurter, parseFrankfurter } from './frankfurter';
import { goldMonthly, parseGoldMonthly } from './goldMonthly';

const fixture = (name: string) => readFileSync(join(__dirname, '__fixtures__', name), 'utf8');

describe('history sources (contracts/yardstick.md 1–4)', () => {
  test('1. Frankfurter: days with rates read from text', () => {
    const days = parseFrankfurter(fixture('frankfurter.json'));
    expect(days).toHaveLength(3);
    expect(days[0]).toEqual({ date: '2004-12-31', eurTry: 18_362, eurUsd: 13_621 });
    expect(days[1]?.eurTry).toBe(18_150);
  });
  test('2. Frankfurter: a body without rates is refused', () => {
    expect(() => parseFrankfurter('{"amount":1}')).toThrow(ParseError);
    expect(() => parseFrankfurter('{"rates":{"2005-01-03":{"TRY":0,"USD":1.3}}}')).toThrow(
      ParseError,
    );
  });
  test('3. gold: months from 2005 on', () => {
    const months = parseGoldMonthly(fixture('gold-monthly.csv'));
    expect(months.map((m) => m.month)).toEqual(['2005-01', '2005-02', '2005-03']);
    expect(months[0]?.usdPerOunce).toBe(4_241_500);
  });
  test('4. gold: a bad row is refused', () => {
    expect(() => parseGoldMonthly('Date,Price\n2026-11,abc\n')).toThrow(ParseError);
    expect(() => parseGoldMonthly('<html>')).toThrow(ParseError);
  });
  test('fixed URLs and acceptance windows (FR-012, research R6)', () => {
    expect(frankfurter.url).not.toMatch(/\d{4}-\d{2}-\d{2}\.\.\d/); // open end, fixed start
    const now = Date.UTC(2026, 11, 12);
    expect(frankfurter.acceptable({ first: '2004-12-31', last: '2026-12-11' }, now)).toBe(true);
    expect(frankfurter.acceptable({ first: '2004-12-31', last: '2026-10-01' }, now)).toBe(false);
    expect(goldMonthly.acceptable({ first: '2005-01', last: '2026-11' }, now)).toBe(true);
    expect(goldMonthly.acceptable({ first: '2010-01', last: '2026-11' }, now)).toBe(false);
  });
});
