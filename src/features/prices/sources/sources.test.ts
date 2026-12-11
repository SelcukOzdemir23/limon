import { readFileSync } from 'fs';
import { join } from 'path';
import { altinkaynak } from './altinkaynak';
import { tcmb } from './tcmb';
import { truncgil } from './truncgil';
import { ParseError, type RawQuote } from '../types';

const fixture = (name: string) => readFileSync(join(__dirname, '__fixtures__', name), 'utf8');
const bidOf = (quotes: RawQuote[], asset: string) => quotes.find((q) => q.asset === asset)?.bid;

describe('truncgil', () => {
  const quotes = truncgil.parse([fixture('truncgil-v4.json')]);
  it('reads all eight assets with the contract values', () => {
    expect(quotes).toHaveLength(8);
    expect(bidOf(quotes, 'GOLD_GRAM')).toBe(61_212_400);
    expect(bidOf(quotes, 'USD')).toBe(511_982);
    expect(quotes.find((q) => q.asset === 'GOLD_REPUBLIC')).toMatchObject({
      bid: 411_050_000,
      ask: 414_880_000,
    });
  });
  it('reads Update_Date as Istanbul time', () => {
    expect(quotes[0]?.sourceTime).toBe(Date.UTC(2026, 11, 11, 19, 23, 1));
  });
  it('rejects a body that is not JSON', () => {
    expect(() => truncgil.parse(['<html>'])).toThrow(ParseError);
  });
});

describe('altinkaynak', () => {
  const quotes = altinkaynak.parse([
    fixture('altinkaynak-gold.json'),
    fixture('altinkaynak-currency.json'),
  ]);
  it('reads all eight assets with the contract values', () => {
    expect(quotes).toHaveLength(8);
    expect(bidOf(quotes, 'GOLD_GRAM')).toBe(61_250_000);
    expect(bidOf(quotes, 'USD')).toBe(511_070);
    expect(bidOf(quotes, 'GOLD_FULL')).toBe(396_640_000);
  });
  it('reads GuncellenmeZamani as Istanbul time', () => {
    expect(quotes[0]?.sourceTime).toBe(Date.UTC(2026, 11, 11, 19, 23, 44));
  });
});

describe('tcmb', () => {
  const quotes = tcmb.parse([fixture('tcmb-today.xml')]);
  it('reads the three currencies with the contract values', () => {
    expect(quotes.map((q) => q.asset).sort()).toEqual(['EUR', 'GBP', 'USD']);
    expect(bidOf(quotes, 'USD')).toBe(510_188);
  });
  it('rejects a body without a bulletin', () => {
    expect(() => tcmb.parse(['<x/>'])).toThrow(ParseError);
  });
});
