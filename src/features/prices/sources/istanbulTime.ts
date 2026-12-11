/** Turkey has kept UTC+3 all year since 2016. */
const OFFSET_MS = 3 * 60 * 60 * 1000;

/** Epoch ms of an Istanbul wall-clock time; month is 1-based. */
export function istanbulToEpoch(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
): number | null {
  const ms = Date.UTC(year, month - 1, day, hour, minute, second) - OFFSET_MS;
  return Number.isFinite(ms) ? ms : null;
}

/** Parses `YYYY-MM-DD HH:mm:ss`. */
export function parseIsoLike(text: unknown): number | null {
  if (typeof text !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/.exec(text.trim());
  return m ? istanbulToEpoch(+m[1]!, +m[2]!, +m[3]!, +m[4]!, +m[5]!, +m[6]!) : null;
}

/** Parses `DD.MM.YYYY HH:mm:ss` or `DD.MM.YYYY`. */
export function parseTurkishDate(text: unknown): number | null {
  if (typeof text !== 'string') return null;
  const m = /^(\d{2})\.(\d{2})\.(\d{4})(?: (\d{2}):(\d{2}):(\d{2}))?$/.exec(text.trim());
  if (!m) return null;
  return istanbulToEpoch(+m[3]!, +m[2]!, +m[1]!, +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0));
}
