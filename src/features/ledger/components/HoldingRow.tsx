import { Pressable, StyleSheet, View } from 'react-native';
import { Glyph } from '@/shared/components/Glyph';
import { Text } from '@/shared/components/Text';
import { formatAge, useI18n } from '@/shared/i18n';
import { fields, radius, space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useLargeText } from '@/shared/useLargeText';
import { assetById } from '@/features/prices/assets';
import { ageOf, isStale } from '@/features/prices/freshness';
import type { UnitHolding } from '@/features/yardstick/convert';
import { gapText, unitMoney, unitMoneySpoken } from '@/features/yardstick/components/money';
import type { YardstickId } from '@/features/yardstick/units';
import { GainText } from './GainText';
import { gainSpoken, quantityText } from './text';

/** DESIGN.md holding row: swatch, name and quantity; value and change in the unit. */
export function HoldingRow({
  holding: h,
  unit,
  now,
  onPress,
}: {
  holding: UnitHolding;
  unit: YardstickId;
  now: number;
  onPress: () => void;
}) {
  const { c } = useTheme();
  const large = useLargeText();
  const i18n = useI18n();
  const { t, locale } = i18n;
  const asset = assetById(h.asset);
  const name = t(asset.nameKey);
  const quantity = quantityText(i18n, h.asset, h.quantity);
  const stale = h.quote ? isStale(h.quote.fetchedAt, now) : false;
  const age = h.quote && stale ? formatAge(locale, ageOf(h.quote.fetchedAt, now)) : '';
  const gain = h.gain
    ? gainSpoken(i18n, h.gain, h.gainPercent, unit)
    : h.gap
      ? gapText(i18n, h.gap)
      : '';

  const label = h.value
    ? t('holding.a11y', {
        name,
        quantity,
        value: unitMoneySpoken(i18n, h.value, unit),
        gain: h.approximate ? `${t('yard.approx')} ${gain}` : gain,
        age,
      }).trim()
    : t('holding.a11yNoPrice', { name, quantity });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: c.line }}
      style={[styles.row, large && styles.stacked, { borderBottomColor: c.line }]}
    >
      <View style={[styles.swatch, { backgroundColor: fields[asset.field].fill }]} />
      <View style={large ? null : styles.name}>
        <Text variant="title">{name}</Text>
        <Text variant="caption" color="inkDim" tabular>
          {quantity}
        </Text>
      </View>
      <View style={[styles.value, large && styles.valueStacked]}>
        {h.value ? (
          <>
            <Text variant="figureM">{unitMoney(i18n, h.value, unit)}</Text>
            {h.gain ? (
              <GainText
                gain={h.gain}
                percent={h.gainPercent}
                unit={unit}
                approximate={h.approximate}
              />
            ) : h.gap ? (
              <Text variant="caption" color="inkDim">
                {gapText(i18n, h.gap)}
              </Text>
            ) : null}
            {stale ? (
              <View style={styles.age}>
                <Glyph name="ring" color={c.inkDim} size={12} />
                <Text variant="caption" color="inkDim">
                  {age}
                </Text>
              </View>
            ) : null}
          </>
        ) : (
          <Text variant="caption" color="inkDim">
            {t('prices.missing')}
          </Text>
        )}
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
  swatch: { width: 10, height: 10, borderRadius: radius.full },
  // Large fonts: the value moves under the name instead of squeezing it.
  stacked: { flexDirection: 'column', alignItems: 'flex-start' },
  name: { flex: 1, gap: 2 },
  value: { alignItems: 'flex-end', gap: 2 },
  valueStacked: { alignItems: 'flex-start' },
  age: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
});
