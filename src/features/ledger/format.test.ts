import { dayBefore, toIsoDate } from './format';

// 008 contracts/treemap.md, Dates.
describe('dayBefore', () => {
  it('crosses month, leap-year and year ends', () => {
    expect(dayBefore('2026-03-01')).toBe('2026-02-28');
    expect(dayBefore('2024-03-01')).toBe('2024-02-29');
    expect(dayBefore('2027-01-01')).toBe('2026-12-31');
    expect(dayBefore('2026-12-12')).toBe('2026-12-11');
  });

  it('today is the local calendar day', () => {
    expect(toIsoDate(new Date(2026, 11, 12, 23, 30))).toBe('2026-12-12');
  });
});
