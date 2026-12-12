import { decide } from './store';

jest.mock('@/shared/db', () => ({ getDb: jest.fn() }));

describe('first-run decision (contracts/onboarding.md)', () => {
  it('1: fresh install shows it', () => expect(decide(false, 0)).toBe('show'));
  it('2: update with data marks it seen silently', () => expect(decide(false, 3)).toBe('markSeen'));
  it('3: seen never shows again, data or not', () => {
    expect(decide(true, 0)).toBe('skip');
    expect(decide(true, 12)).toBe('skip');
  });
});
