/** 007 FR-002: past 35% of the width, at most 140 dp, a release acts. */
export const SWIPE_SHARE = 0.35;
export const SWIPE_MAX = 140;

export const swipeThreshold = (width: number) => Math.min(width * SWIPE_SHARE, SWIPE_MAX);

/** What releasing a drag of `dx` does on a row `width` wide; left deletes, right edits. */
export function swipeOutcome(dx: number, width: number): 'delete' | 'edit' | 'none' {
  if (width <= 0) return 'none';
  const t = swipeThreshold(width);
  if (dx <= -t) return 'delete';
  if (dx >= t) return 'edit';
  return 'none';
}

/** 007 FR-004: a drag is a swipe only when clearly horizontal. */
export const isHorizontal = (dx: number, dy: number) =>
  Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.5;
