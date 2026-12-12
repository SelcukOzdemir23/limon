import type { NumberLocale } from '@/shared/money/minor4';
import { frac, mul, sign, type Fraction } from './fraction';

const SEPARATORS: Record<NumberLocale, { group: string; decimal: string }> = {
  tr: { group: '.', decimal: ',' },
  en: { group: ',', decimal: '.' },
};

/** `f` rounded to `decimals` places, half away from zero; the only rounding in the ledger. */
function round(f: Fraction, decimals: number): bigint {
  const scaled = f.n * 10n ** BigInt(decimals);
  const negative = scaled < 0n;
  const abs = negative ? -scaled : scaled;
  let units = abs / f.d;
  if ((abs % f.d) * 2n >= f.d) units += 1n;
  return negative ? -units : units;
}

/** A fraction as text with `decimals` places, grouped for the locale; `−` for negatives. */
export function formatFraction(f: Fraction, decimals: number, locale: NumberLocale): string {
  const units = round(f, decimals);
  const negative = units < 0n;
  const digits = (negative ? -units : units).toString().padStart(decimals + 1, '0');
  const whole = digits.slice(0, digits.length - decimals);
  const fraction = digits.slice(digits.length - decimals);
  const { group, decimal } = SEPARATORS[locale];
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, group);
  return (negative ? '−' : '') + grouped + (decimals > 0 ? decimal + fraction : '');
}

const MINOR4_PER_LIRA = frac(1n, 10_000n);

/** A unit money is shown in: lira, or a yardstick (003 research R9). */
export type MoneyUnit = 'TRY' | 'USD' | 'EUR' | 'GOLD_GRAM';

const SYMBOL: Record<Exclude<MoneyUnit, 'GOLD_GRAM'>, string> = { TRY: '₺', USD: '$', EUR: '€' };

/**
 * Minor4 money (1/10,000 of the unit) with 2 decimals: `3.333,33 ₺`, `₺3,333.33`;
 * `12,48 $`, `$12.48`; `12,48 gr`, `12.48 g`.
 */
export function formatMoney(
  minor4: Fraction,
  locale: NumberLocale,
  unit: MoneyUnit = 'TRY',
): string {
  const amount = formatFraction(mul(minor4, MINOR4_PER_LIRA), 2, locale);
  if (unit === 'GOLD_GRAM') return `${amount} ${locale === 'tr' ? 'gr' : 'g'}`;
  const symbol = SYMBOL[unit];
  if (locale === 'tr') return `${amount} ${symbol}`;
  return amount.startsWith('−') ? `−${symbol}${amount.slice(1)}` : `${symbol}${amount}`;
}

/** A ratio as a percent with one decimal: `%3,8` (tr), `3.8%` (en). */
export function formatPercent(ratio: Fraction, locale: NumberLocale): string {
  const amount = formatFraction(mul(ratio, frac(100n)), 1, locale);
  return locale === 'tr' ? `%${amount}` : `${amount}%`;
}

/** A scaled quantity in its asset's decimals, trailing zeros dropped: `2,5` or `12`. */
export function formatQuantity(scaled: bigint, decimals: number, locale: NumberLocale): string {
  const text = formatFraction(frac(scaled, 10n ** BigInt(decimals)), decimals, locale);
  const { decimal } = SEPARATORS[locale];
  return decimals > 0 ? text.replace(new RegExp(`\\${decimal}?0+$`), '') : text;
}

export type Direction = 'up' | 'down' | 'flat';

/** Direction of a change as it will be shown, after rounding to kuruş. */
export function direction(gain: Fraction): Direction {
  if (round(mul(gain, MINOR4_PER_LIRA), 2) === 0n) return 'flat';
  return sign(gain) > 0 ? 'up' : 'down';
}

/** Direction of a ratio as its percent will be shown, after rounding to one decimal. */
export function percentDirection(ratio: Fraction): Direction {
  if (round(mul(ratio, frac(100n)), 1) === 0n) return 'flat';
  return sign(ratio) > 0 ? 'up' : 'down';
}

/** A signed amount: `+1.234,56 ₺`, `−12,00 ₺`, or unsigned when it rounds to zero. */
export function formatSignedMoney(
  gain: Fraction,
  locale: NumberLocale,
  unit: MoneyUnit = 'TRY',
): string {
  const text = formatMoney(gain, locale, unit);
  return direction(gain) === 'up' ? `+${text}` : text;
}

/** A signed percent: `+%3,8`, `−%1,2` (tr); `+3.8%`, `−1.2%` (en). */
export function formatSignedPercent(ratio: Fraction, locale: NumberLocale): string {
  const text = formatPercent(ratio, locale);
  if (locale === 'tr' && text.startsWith('%−')) return `−%${text.slice(2)}`;
  return sign(ratio) > 0 && round(mul(ratio, frac(100n)), 1) !== 0n ? `+${text}` : text;
}

/** `2026-12-11` → `11.12.2026` (tr) or `12/11/2026` (en). */
export function formatDate(date: string, locale: NumberLocale): string {
  const [y, m, d] = date.split('-');
  return locale === 'tr' ? `${d}.${m}.${y}` : `${m}/${d}/${y}`;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** A local calendar date as `YYYY-MM-DD`. */
export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The local calendar day before `date` (`YYYY-MM-DD`), for the sheet's "Dün" chip. */
export function dayBefore(date: string): string {
  const d = fromIsoDate(date);
  return toIsoDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
}

/** `YYYY-MM-DD` → a local Date at midnight. */
export function fromIsoDate(date: string): Date {
  const [y = 0, m = 1, d = 1] = date.split('-').map(Number);
  return new Date(y, m - 1, d);
}
