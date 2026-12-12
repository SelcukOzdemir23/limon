import { assetById, type AssetId } from '@/features/prices/assets';
import type { I18n, MessageKey } from '@/shared/i18n';
import {
  direction,
  formatDate,
  formatQuantity,
  formatSignedMoney,
  formatSignedPercent,
  type MoneyUnit,
} from '../format';
import type { Fraction } from '../fraction';

/** `10,5 gr`, `3 adet`, `100 USD` in the asset's unit. */
export function quantityText({ t, locale }: I18n, asset: AssetId, scaled: bigint): string {
  const a = assetById(asset);
  const n = formatQuantity(scaled, a.quantityDecimals, locale);
  if (a.unit === 'gram') return t('unit.gram', { n });
  if (a.unit === 'coin') return t('unit.coin', { n });
  return t('unit.currency', { n, code: asset });
}

/** A gain for a screen reader: direction in words, signed amount and percent (FR-010). */
export function gainSpoken(
  { t, locale }: I18n,
  gain: Fraction,
  percent: Fraction | null,
  unit: MoneyUnit = 'TRY',
): string {
  const dir = direction(gain);
  return t('gain.a11y', {
    direction: t(dir === 'up' ? 'gain.up' : dir === 'down' ? 'gain.down' : 'gain.flat'),
    amount: formatSignedMoney(gain, locale, unit),
    percent: percent ? formatSignedPercent(percent, locale) : '',
  }).replace(/, $/, '');
}

/** "Haziran 2028" from `2028-06`, month names from the TR/EN catalog (004 research R7). */
export function monthText({ t }: I18n, month: string): string {
  const [y, m] = month.split('-');
  return `${t(`month.${Number(m)}` as MessageKey)} ${y}`;
}

/** Why a change was refused by the sale rule (002 FR-006), for a delete or an edit. */
export function refusalText(
  i18n: I18n,
  refusal: { asset: AssetId; date: string; held: bigint; selling: bigint },
  key: 'refusal.sell' | 'refusal.change' = 'refusal.change',
): string {
  return i18n.t(key, {
    date: formatDate(refusal.date, i18n.locale),
    held: quantityText(i18n, refusal.asset, refusal.held),
    selling: quantityText(i18n, refusal.asset, refusal.selling),
  });
}
