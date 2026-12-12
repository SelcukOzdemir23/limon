/**
 * Exact rational numbers on BigInt (research R2). Money stays exact until it is
 * formatted for display; nothing here rounds.
 */
export type Fraction = { readonly n: bigint; readonly d: bigint };

const abs = (x: bigint): bigint => (x < 0n ? -x : x);

function gcd(a: bigint, b: bigint): bigint {
  a = abs(a);
  b = abs(b);
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

/**
 * Above this size a fraction is left unreduced: the value stays exact, but Euclid on
 * thousand-digit numbers would cost more than it saves. Yardstick sums over hundreds of
 * different rates reach such sizes (003 plan, performance).
 */
const REDUCE_BELOW = 1n << 128n;

/** A fraction with a positive denominator, reduced while it is small. */
export function frac(n: bigint, d: bigint = 1n): Fraction {
  if (d === 0n) throw new RangeError('Division by zero');
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  if (d >= REDUCE_BELOW || abs(n) >= REDUCE_BELOW) return { n, d };
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}

export const ZERO: Fraction = { n: 0n, d: 1n };

/**
 * `a ± b` over the smaller common denominator when one denominator divides the other,
 * as after a sale (cost and the cost removed share one); otherwise over their product.
 */
function combine(a: Fraction, b: Fraction, op: (x: bigint, y: bigint) => bigint): Fraction {
  if (a.d === b.d) return frac(op(a.n, b.n), a.d);
  if (a.d % b.d === 0n) return frac(op(a.n, b.n * (a.d / b.d)), a.d);
  if (b.d % a.d === 0n) return frac(op(a.n * (b.d / a.d), b.n), b.d);
  return frac(op(a.n * b.d, b.n * a.d), a.d * b.d);
}

export const add = (a: Fraction, b: Fraction): Fraction => combine(a, b, (x, y) => x + y);
export const sub = (a: Fraction, b: Fraction): Fraction => combine(a, b, (x, y) => x - y);
export const mul = (a: Fraction, b: Fraction): Fraction => frac(a.n * b.n, a.d * b.d);
export const div = (a: Fraction, b: Fraction): Fraction => frac(a.n * b.d, a.d * b.n);

export const sign = (a: Fraction): -1 | 0 | 1 => (a.n < 0n ? -1 : a.n > 0n ? 1 : 0);
export const isZero = (a: Fraction): boolean => a.n === 0n;
/** Equal values, whether or not both are reduced. */
export const eq = (a: Fraction, b: Fraction): boolean => a.n * b.d === b.n * a.d;

export const sum = (xs: readonly Fraction[]): Fraction => xs.reduce(add, ZERO);
