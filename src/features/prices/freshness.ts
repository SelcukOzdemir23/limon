/** A price older than this is stale (data-model.md, derived state). */
export const FRESH_FOR_MS = 60 * 60 * 1000;

/** Automatic refreshes are at most this often (research R6). */
export const MIN_INTERVAL_MS = 60 * 1000;

/** Age of a fetch, clamped at 0 when the device clock moved back. */
export const ageOf = (fetchedAt: number, now: number): number => Math.max(0, now - fetchedAt);

export const isStale = (fetchedAt: number, now: number): boolean =>
  ageOf(fetchedAt, now) > FRESH_FOR_MS;

/** Whether an automatic (not user-asked) refresh may start. */
export const mayAutoRefresh = (lastAttemptAt: number | null, now: number): boolean =>
  lastAttemptAt === null || now - lastAttemptAt >= MIN_INTERVAL_MS || now < lastAttemptAt;
