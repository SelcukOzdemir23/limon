import { div, frac, mul, type Fraction } from '@/features/ledger/fraction';
import { parseDot } from '@/shared/money/minor4';

/** `cpi.json` as `scripts/update-cpi.py` writes it (data-model.md PriceIndex). */
export type IndexFile = {
  index: string;
  website: string;
  license: string;
  updated: string;
  link: string;
  old: { base: string; dataset: string; months: Record<string, string> };
  new: { base: string; dataset: string; months: Record<string, string> };
};

/** The index read exactly, every month on the old base (research R3). */
export type PriceIndex = {
  name: string;
  website: string;
  license: string;
  first: string;
  last: string;
  values: ReadonlyMap<string, Fraction>;
};

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** The month after `month` ("2025-12" → "2026-01"). */
export function nextMonth(month: string): string {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
}

/** A series' months in order, each exactly and > 0, with no gap; null otherwise. */
function series(months: Record<string, string>): [string, Fraction][] | null {
  const keys = Object.keys(months).sort();
  const out: [string, Fraction][] = [];
  for (const key of keys) {
    const value = parseDot(months[key] ?? '');
    if (!MONTH.test(key) || value === null || value <= 0) return null;
    const previous = out[out.length - 1];
    if (previous && nextMonth(previous[0]) !== key) return null;
    out.push([key, frac(BigInt(value), 10_000n)]);
  }
  return out.length > 0 ? out : null;
}

/**
 * Reads the bundled index (contract 1–4): the old series up to `link`, then the new
 * one scaled by old(link) ÷ new(link). Anything malformed gives null: no real figure.
 */
export function readIndex(file: IndexFile): PriceIndex | null {
  const old = series(file.old?.months ?? {});
  const next = series(file.new?.months ?? {});
  if (!old || !next) return null;
  const oldLink = old[old.length - 1];
  const newLink = next[0];
  if (!oldLink || !newLink || oldLink[0] !== file.link || newLink[0] !== file.link) return null;
  const scale = div(oldLink[1], newLink[1]);
  const values = new Map(old);
  for (const [month, value] of next.slice(1)) values.set(month, mul(value, scale));
  return {
    name: file.index,
    website: file.website,
    license: file.license,
    first: old[0]![0],
    last: next[next.length - 1]![0],
    values,
  };
}

/** I(last) ÷ I(month); 1 after the last month; null before the first (data-model Factor). */
export function factor(index: PriceIndex, month: string): Fraction | null {
  if (month > index.last) return frac(1n);
  const at = index.values.get(month);
  const last = index.values.get(index.last);
  return at && last ? div(last, at) : null;
}
