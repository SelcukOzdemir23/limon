import { formatAmount, formatLira, parseDot, parseJsonNumber, parseTurkish } from './minor4';

describe('parseDot', () => {
  it('reads plain decimals', () => {
    expect(parseDot('6121.24')).toBe(61_212_400);
    expect(parseDot('51.1982')).toBe(511_982);
    expect(parseDot('40374')).toBe(403_740_000);
  });
  it('rounds past the fourth decimal half up', () => {
    expect(parseDot('1.23455')).toBe(12_346);
    expect(parseDot('1.23454')).toBe(12_345);
  });
  it('rejects anything else', () => {
    expect(parseDot('')).toBeNull();
    expect(parseDot('-1')).toBeNull();
    expect(parseDot('1,5')).toBeNull();
    expect(parseDot('abc')).toBeNull();
  });
});

describe('parseTurkish', () => {
  it('reads thousands dots and decimal commas', () => {
    expect(parseTurkish('6.125')).toBe(61_250_000);
    expect(parseTurkish('51,107')).toBe(511_070);
    expect(parseTurkish('3.058.342')).toBe(30_583_420_000);
    expect(parseTurkish('0,3124')).toBe(3_124);
  });
  it('rejects malformed groups', () => {
    expect(parseTurkish('61.25')).toBeNull();
    expect(parseTurkish('1,2,3')).toBeNull();
  });
});

describe('parseJsonNumber', () => {
  it('keeps the literal the source wrote', () => {
    expect(parseJsonNumber(51.1982)).toBe(511_982);
    expect(parseJsonNumber(6121.24)).toBe(61_212_400);
    expect(parseJsonNumber(10132)).toBe(101_320_000);
  });
  it('rejects non-numbers and negatives', () => {
    expect(parseJsonNumber('51.2')).toBeNull();
    expect(parseJsonNumber(-1)).toBeNull();
    expect(parseJsonNumber(Number.NaN)).toBeNull();
  });
});

describe('formatting', () => {
  it('groups and rounds per locale', () => {
    expect(formatAmount(61_212_400, 2, 'tr')).toBe('6.121,24');
    expect(formatAmount(61_212_400, 2, 'en')).toBe('6,121.24');
    expect(formatAmount(511_982, 4, 'tr')).toBe('51,1982');
    expect(formatAmount(100_075_000, 0, 'tr')).toBe('10.008');
    expect(formatAmount(5, 2, 'en')).toBe('0.00');
    expect(formatAmount(50, 2, 'en')).toBe('0.01');
  });
  it('places the lira sign per locale', () => {
    expect(formatLira(61_212_400, 2, 'tr')).toBe('6.121,24 ₺');
    expect(formatLira(61_212_400, 2, 'en')).toBe('₺6,121.24');
  });
});
