import { ageOf, FRESH_FOR_MS, isStale, mayAutoRefresh, MIN_INTERVAL_MS } from './freshness';

describe('freshness', () => {
  it('is fresh up to one hour and stale after', () => {
    expect(isStale(0, FRESH_FOR_MS)).toBe(false);
    expect(isStale(0, FRESH_FOR_MS + 1)).toBe(true);
  });
  it('never reports a negative age', () => {
    expect(ageOf(10_000, 5_000)).toBe(0);
    expect(isStale(10_000, 5_000)).toBe(false);
  });
});

describe('mayAutoRefresh', () => {
  it('allows the first refresh and then once a minute', () => {
    expect(mayAutoRefresh(null, 0)).toBe(true);
    expect(mayAutoRefresh(0, MIN_INTERVAL_MS - 1)).toBe(false);
    expect(mayAutoRefresh(0, MIN_INTERVAL_MS)).toBe(true);
  });
  it('allows a refresh when the clock moved back', () => {
    expect(mayAutoRefresh(10_000, 5_000)).toBe(true);
  });
});
