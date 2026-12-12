import { assetById, type AssetId } from '@/features/prices/assets';
import { formatQuantity } from '@/features/ledger/format';
export { monthText } from '@/features/ledger/components/text';
import type { I18n, MessageKey } from '@/shared/i18n';
import type { GoalProgress } from './types';

/** "8 çeyrek", "1 quarter", "7,5 gr", "1.800 EUR" (research R3). */
export function amountText({ t, locale }: I18n, asset: AssetId, scaled: bigint): string {
  const a = assetById(asset);
  const n = formatQuantity(scaled, a.quantityDecimals, locale);
  if (a.unit === 'gram') return t('unit.gram', { n });
  if (a.unit === 'currency') return t('unit.currency', { n, code: asset });
  const form = scaled === 1n ? 'one' : 'other';
  return `${n} ${t(`goal.noun.${asset}.${form}` as MessageKey)}`;
}

/** "12 / 20 çeyrek": the held number alone, the target with its unit. */
export function figureText(i18n: I18n, asset: AssetId, p: GoalProgress): string {
  const held = formatQuantity(p.held, assetById(asset).quantityDecimals, i18n.locale);
  return i18n.t('goal.figure', { held, target: amountText(i18n, asset, p.target) });
}

/** What is left, or that the goal is reached and by how much it is passed. */
export function captionText(i18n: I18n, asset: AssetId, p: GoalProgress): string {
  if (p.state === 'short') return i18n.t('goal.left', { amount: amountText(i18n, asset, p.left) });
  if (p.state === 'reached') return i18n.t('goal.reached');
  return i18n.t('goal.over', { amount: amountText(i18n, asset, p.over) });
}

/** The block as one sentence for a screen reader (FR-011). */
export function spokenText(i18n: I18n, name: string, asset: AssetId, p: GoalProgress): string {
  return i18n.t('goal.a11y', {
    name,
    held: amountText(i18n, asset, p.held),
    target: amountText(i18n, asset, p.target),
    caption: captionText(i18n, asset, p),
  });
}
