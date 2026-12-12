import { translate, type I18n, type Locale } from '@/shared/i18n';
import { progress, validateGoal } from './progress';
import { amountText, captionText, figureText, monthText } from './text';

const i18n = (locale: Locale): I18n => ({
  locale,
  t: (key, params) => translate(locale, key, params),
});
const tr = i18n('tr');
const en = i18n('en');

describe('progress (contracts/goals.md 1–5)', () => {
  it('1: short of the target', () => {
    expect(progress(20n, 12n)).toEqual({
      state: 'short',
      held: 12n,
      target: 20n,
      left: 8n,
      fill: 0.6,
    });
  });
  it('2: reached', () => {
    expect(progress(20n, 20n)).toEqual({ state: 'reached', held: 20n, target: 20n, fill: 1 });
  });
  it('3: over', () => {
    expect(progress(20n, 22n)).toEqual({
      state: 'over',
      held: 22n,
      target: 20n,
      over: 2n,
      fill: 1,
    });
  });
  it('4: nothing held', () => {
    expect(progress(20n, 0n)).toMatchObject({ state: 'short', left: 20n, fill: 0 });
  });
  it('5: grams', () => {
    expect(progress(2000n, 1250n)).toMatchObject({ state: 'short', left: 750n, fill: 0.625 });
  });
});

describe('validateGoal (6–11)', () => {
  const base = { name: 'Ev', asset: 'GOLD_QUARTER', target: '20', targetMonth: null };
  it('6: trims the name and parses grouped numbers', () => {
    expect(validateGoal({ ...base, name: '  Ev  ', asset: 'USD', target: '5.000' }, 'tr')).toEqual({
      ok: true,
      draft: { name: 'Ev', asset: 'USD', target: 500000, targetMonth: null },
    });
  });
  it('7: empty name', () => {
    expect(validateGoal({ ...base, name: '  ' }, 'tr')).toEqual({
      ok: false,
      errors: { name: 'empty' },
    });
  });
  it('8: long name', () => {
    expect(validateGoal({ ...base, name: 'a'.repeat(61) }, 'tr')).toEqual({
      ok: false,
      errors: { name: 'long' },
    });
    expect(validateGoal({ ...base, name: 'ğ'.repeat(60) }, 'tr').ok).toBe(true);
  });
  it('9: coins are whole', () => {
    expect(validateGoal({ ...base, target: '12,5' }, 'tr')).toEqual({
      ok: false,
      errors: { target: 'tooManyDecimals' },
    });
  });
  it('10: zero', () => {
    expect(validateGoal({ ...base, asset: 'GOLD_GRAM', target: '0' }, 'tr')).toEqual({
      ok: false,
      errors: { target: 'notPositive' },
    });
  });
  it('11: lira is not a goal asset', () => {
    expect(validateGoal({ ...base, asset: 'TRY' }, 'tr')).toEqual({
      ok: false,
      errors: { asset: 'unknown' },
    });
  });
});

describe('text (12–16)', () => {
  it('12: quarters', () => {
    const p = progress(20n, 12n);
    expect(figureText(tr, 'GOLD_QUARTER', p)).toBe('12 / 20 çeyrek');
    expect(captionText(tr, 'GOLD_QUARTER', p)).toBe('8 çeyrek kaldı');
    expect(figureText(en, 'GOLD_QUARTER', p)).toBe('12 / 20 quarters');
    expect(captionText(en, 'GOLD_QUARTER', p)).toBe('8 quarters left');
  });
  it('13: one coin left', () => {
    const p = progress(20n, 19n);
    expect(captionText(tr, 'GOLD_QUARTER', p)).toBe('1 çeyrek kaldı');
    expect(captionText(en, 'GOLD_QUARTER', p)).toBe('1 quarter left');
  });
  it('14: euros', () => {
    const p = progress(500000n, 320000n);
    expect(figureText(tr, 'EUR', p)).toBe('3.200 / 5.000 EUR');
    expect(captionText(tr, 'EUR', p)).toBe('1.800 EUR kaldı');
    expect(figureText(en, 'EUR', p)).toBe('3,200 / 5,000 EUR');
    expect(captionText(en, 'EUR', p)).toBe('1,800 EUR left');
  });
  it('15: grams over the target', () => {
    const p = progress(2000n, 2200n);
    expect(figureText(tr, 'GOLD_GRAM', p)).toBe('22 / 20 gr');
    expect(captionText(tr, 'GOLD_GRAM', p)).toBe('Hedefe ulaştın, 2 gr fazlası var');
    expect(figureText(en, 'GOLD_GRAM', p)).toBe('22 / 20 g');
    expect(captionText(en, 'GOLD_GRAM', p)).toBe('Goal reached, 2 g over');
    expect(amountText(tr, 'GOLD_GRAM', 1250n)).toBe('12,5 gr');
  });
  it('16: target month', () => {
    expect(tr.t('goal.month', { month: monthText(tr, '2028-06') })).toBe(
      'Hedef tarihi: Haziran 2028',
    );
    expect(en.t('goal.month', { month: monthText(en, '2028-06') })).toBe('Target: June 2028');
  });
});
