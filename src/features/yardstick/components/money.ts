import { formatMoney } from '@/features/ledger/format';
import type { Fraction } from '@/features/ledger/fraction';
import type { I18n } from '@/shared/i18n';
import type { Gap } from '../convert';
import type { YardstickId } from '../units';

/** An amount in the unit, "≈ " in front when approximate (research R9). */
export const unitMoney = (
  { locale }: I18n,
  value: Fraction,
  unit: YardstickId,
  approximate = false,
): string => (approximate ? '≈ ' : '') + formatMoney(value, locale, unit);

/** The same for a screen reader: "approximately" in words. */
export const unitMoneySpoken = (
  i18n: I18n,
  value: Fraction,
  unit: YardstickId,
  approximate = false,
): string =>
  (approximate ? `${i18n.t('yard.approx')} ` : '') + formatMoney(value, i18n.locale, unit);

/** Why a figure has no number, in words; never a dash (research R9). */
export const gapText = ({ t }: I18n, gap: Gap): string =>
  t(gap.reason === 'beforeData' ? 'yard.beforeData' : 'yard.notYet');
