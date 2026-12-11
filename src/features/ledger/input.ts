import type { NumberLocale } from '@/shared/money/minor4';

export type InputError = 'empty' | 'notNumber' | 'tooManyDecimals' | 'notPositive';
export type Parsed = { ok: true; value: number } | { ok: false; error: InputError };

const GROUP: Record<NumberLocale, string> = { tr: '.', en: ',' };

const escape = (mark: string) => (mark === '.' ? '\\.' : mark);

/**
 * Splits typed text into whole and fraction digits (research R8). Either `,` or `.` may
 * mark decimals. When both appear, the last one is the decimal mark and the other groups
 * thousands. A mark that appears more than once groups. A single mark groups only when
 * it is the locale's grouping mark followed by exactly three digits ("2.450" in
 * Turkish, "2,450" in English); otherwise it is the decimal mark.
 */
function split(text: string, locale: NumberLocale): { whole: string; fraction: string } | null {
  const s = text.replace(/\s/g, '');
  if (!/^[\d.,]*\d[\d.,]*$/.test(s)) return null;
  const count = (mark: string) => s.split(mark).length - 1;
  const commas = count(',');
  const dots = count('.');

  let decimal: string | null = null;
  let group: string | null = null;
  if (commas > 0 && dots > 0) {
    decimal = s.lastIndexOf(',') > s.lastIndexOf('.') ? ',' : '.';
    group = decimal === ',' ? '.' : ',';
  } else if (commas + dots > 0) {
    const mark = commas > 0 ? ',' : '.';
    const lone = commas + dots === 1;
    if (lone && !(mark === GROUP[locale] && /^\d{1,3}[.,]\d{3}$/.test(s))) decimal = mark;
    else group = mark;
  }

  const [rawWhole = '', fraction = '', ...rest] = decimal ? s.split(decimal) : [s];
  if (rest.length > 0 || (group !== null && fraction.includes(group))) return null;
  if (group !== null && rawWhole.includes(group)) {
    const g = escape(group);
    if (!new RegExp(`^\\d{1,3}(${g}\\d{3})+$`).test(rawWhole)) return null;
  }
  const whole = group ? rawWhole.split(group).join('') : rawWhole;
  if (whole === '' && fraction === '') return null;
  return { whole: whole || '0', fraction };
}

/** A quantity as an integer in units of 10^-decimals (data-model.md Transaction.quantity). */
export function parseQuantity(text: string, decimals: number, locale: NumberLocale): Parsed {
  if (text.trim() === '') return { ok: false, error: 'empty' };
  const parts = split(text, locale);
  if (!parts) return { ok: false, error: 'notNumber' };
  const fraction = parts.fraction.replace(/0+$/, '');
  if (fraction.length > decimals) return { ok: false, error: 'tooManyDecimals' };
  const value = Number(parts.whole + fraction.padEnd(decimals, '0'));
  if (!Number.isSafeInteger(value)) return { ok: false, error: 'notNumber' };
  if (value <= 0) return { ok: false, error: 'notPositive' };
  return { ok: true, value };
}

/** A price in whole kuruş, as Minor4 (data-model.md Transaction.unitPrice). */
export function parsePrice(text: string, locale: NumberLocale): Parsed {
  const parsed = parseQuantity(text, 2, locale);
  return parsed.ok ? { ok: true, value: parsed.value * 100 } : parsed;
}

/** The text a field starts with for a known quantity or price, in the locale's notation. */
export function toInputText(scaled: number, decimals: number, locale: NumberLocale): string {
  const digits = String(scaled).padStart(decimals + 1, '0');
  const whole = digits.slice(0, digits.length - decimals);
  const fraction = digits.slice(digits.length - decimals).replace(/0+$/, '');
  return fraction ? `${whole}${locale === 'tr' ? ',' : '.'}${fraction}` : whole;
}
