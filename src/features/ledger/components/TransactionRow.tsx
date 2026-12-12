import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useLargeText } from '@/shared/useLargeText';
import { assetById } from '@/features/prices/assets';
import { gapText, unitMoney, unitMoneySpoken } from '@/features/yardstick/components/money';
import { useTransactionTotal, useYardstick } from '@/features/yardstick/store';
import { formatDate, formatMoney } from '../format';
import { frac } from '../fraction';
import type { Transaction } from '../types';
import { quantityText } from './text';

/** One transaction: date and side, quantity × price, total; with the asset name when listed across assets. */
export function TransactionRow({
  tx,
  showAsset,
  onPress,
  onDelete,
}: {
  tx: Transaction;
  showAsset?: boolean;
  onPress: () => void;
  /** The screen-reader alternative to swiping left (007 FR-005). */
  onDelete?: () => void;
}) {
  const { c } = useTheme();
  const large = useLargeText();
  const i18n = useI18n();
  const { t, locale } = i18n;
  const asset = assetById(tx.asset);
  const scale = 10n ** BigInt(asset.quantityDecimals);
  const quantity = quantityText(i18n, tx.asset, BigInt(tx.quantity));
  const price = formatMoney(frac(BigInt(tx.unitPrice)), locale);
  const total = formatMoney(frac(BigInt(tx.quantity) * BigInt(tx.unitPrice), scale), locale);
  const date = formatDate(tx.date, locale);
  const side = t(tx.side === 'buy' ? 'side.buy' : 'side.sell');
  const name = t(asset.nameKey);
  // FR-004: the lira total stays the record; the unit's total of that day goes under it.
  const unit = useYardstick((s) => s.unit);
  const inUnit = useTransactionTotal(tx);
  const unitLine = !inUnit
    ? null
    : 'gap' in inUnit
      ? gapText(i18n, inUnit.gap)
      : t('yard.txTotal', { amount: unitMoney(i18n, inUnit.value, unit, inUnit.approximate) });
  const unitSpoken =
    inUnit && !('gap' in inUnit)
      ? t('yard.txTotal', {
          amount: unitMoneySpoken(i18n, inUnit.value, unit, inUnit.approximate),
        })
      : unitLine;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        t('tx.a11y', { date, side, quantity, name, price, total }) +
        (unitSpoken ? ` ${unitSpoken}.` : '') +
        (tx.note ? ` ${tx.note}` : '')
      }
      accessibilityActions={
        onDelete ? [{ name: 'activate' }, { name: 'delete', label: t('swipe.delete') }] : undefined
      }
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'delete') onDelete?.();
        else if (e.nativeEvent.actionName === 'activate') onPress();
      }}
      android_ripple={{ color: c.line }}
      style={[styles.row, large && styles.stacked, { borderBottomColor: c.line }]}
    >
      <View style={[styles.left, !large && styles.grow]}>
        <Text variant="label">{showAsset ? `${side} · ${name}` : side}</Text>
        <Text variant="caption" color="inkDim" tabular>
          {`${date} · ${t('tx.line', { quantity, price })}`}
        </Text>
        {tx.note ? (
          <Text variant="caption" color="inkDim" numberOfLines={2}>
            {tx.note}
          </Text>
        ) : null}
      </View>
      <View style={large ? styles.left : styles.right}>
        <Text variant="figureM">{total}</Text>
        {unitLine ? (
          <Text variant="caption" color="inkDim" tabular>
            {unitLine}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 56,
    paddingVertical: space[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  stacked: { flexDirection: 'column', alignItems: 'flex-start' },
  left: { gap: 2 },
  right: { gap: 2, alignItems: 'flex-end' },
  grow: { flex: 1 },
});
