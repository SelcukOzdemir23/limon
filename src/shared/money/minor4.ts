/**
 * Money as an integer count of 1/10,000 lira (research R4). Parsed from text and
 * formatted to text without binary floating point arithmetic.
 */
export type Minor4 = number;

const SCALE_DIGITS = 4;
const DECIMAL = /^(\d+)(?:\.(\d+))?$/;

/**
 * Parses a decimal written with `.` as the decimal mark (`"6121.24"`, `"51.1982"`).
 * Digits past the fourth decimal are rounded half up. Returns null for anything else.
 */
export function parseDot(text: string): Minor4 | null {
  const match = DECIMAL.exec(text.trim());
  if (!match) return null;
  const whole = match[1] ?? '0';
  const frac = (match[2] ?? '').padEnd(SCALE_DIGITS + 1, '0');
  let value = Number(whole + frac.slice(0, SCALE_DIGITS));
  if (Number(frac[SCALE_DIGITS]) >= 5) value += 1;
  return Number.isSafeInteger(value) ? value : null;
}

/** Parses Turkish notation: `.` groups thousands, `,` marks decimals (`"6.125"`, `"51,107"`). */
export function parseTurkish(text: string): Minor4 | null {
  const trimmed = text.trim();
  if (!/^\d{1,3}(\.\d{3})*(,\d+)?$|^\d+(,\d+)?$/.test(trimmed)) return null;
  return parseDot(trimmed.replace(/\./g, '').replace(',', '.'));
}

/**
 * Parses a JSON number. `String(n)` gives the shortest decimal that round-trips to the
 * same double, which is the literal the source wrote for any price with up to 15
 * significant digits; no arithmetic happens on the float.
 */
export function parseJsonNumber(value: unknown): Minor4 | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null;
  const text = String(value);
  return /e/i.test(text) ? null : parseDot(text);
}

export type NumberLocale = 'tr' | 'en';

const separators: Record<NumberLocale, { group: string; decimal: string }> = {
  tr: { group: '.', decimal: ',' },
  en: { group: ',', decimal: '.' },
};

/** Formats an amount with `decimals` (0–4) places, rounded half up, grouped for the locale. */
export function formatAmount(value: Minor4, decimals: number, locale: NumberLocale): string {
  const step = 10 ** (SCALE_DIGITS - decimals);
  const negative = value < 0;
  const abs = Math.abs(value);
  let units = Math.floor(abs / step);
  if ((abs % step) * 2 >= step) units += 1;
  const digits = String(units).padStart(decimals + 1, '0');
  const whole = digits.slice(0, digits.length - decimals);
  const frac = digits.slice(digits.length - decimals);
  const { group, decimal } = separators[locale];
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, group);
  return (negative ? '−' : '') + grouped + (decimals > 0 ? decimal + frac : '');
}

/** Formats lira: `6.121,24 ₺` in Turkish, `₺6,121.24` in English. */
export function formatLira(value: Minor4, decimals: number, locale: NumberLocale): string {
  const amount = formatAmount(value, decimals, locale);
  return locale === 'tr' ? `${amount} ₺` : `₺${amount}`;
}
