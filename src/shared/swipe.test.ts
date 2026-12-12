import { isHorizontal, swipeOutcome, swipeThreshold } from './swipe';

describe('swipe (contracts/swipe.md)', () => {
  it('1: threshold is 35% of the width, capped at 140', () => {
    expect(swipeThreshold(200)).toBe(70);
    expect(swipeThreshold(1000)).toBe(140);
  });
  it('2: far left deletes, far right edits', () => {
    expect(swipeOutcome(-150, 400)).toBe('delete');
    expect(swipeOutcome(150, 400)).toBe('edit');
  });
  it('3: short of the threshold does nothing', () => {
    expect(swipeOutcome(-139, 400)).toBe('none');
    expect(swipeOutcome(60, 400)).toBe('none');
    expect(swipeOutcome(-500, 0)).toBe('none');
  });
  it('4: only clearly horizontal drags are swipes', () => {
    expect(isHorizontal(30, 5)).toBe(true);
    expect(isHorizontal(30, 25)).toBe(false);
    expect(isHorizontal(8, 0)).toBe(false);
  });
});
