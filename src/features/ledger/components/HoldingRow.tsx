import { Pressable, StyleSheet, View } from 'react-native';
import { Glyph } from '@/shared/components/Glyph';
import { Text } from '@/shared/components/Text';
import { formatAge, useI18n } from '@/shared/i18n';
import { radius, space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useLargeText } from '@/shared/useLargeText';
import { assetById } from '@/features/prices/assets';
import { ageOf, isStale } from '@/features/prices/freshness';
import { formatMoney } from '../format';
import type { Holding } from '../types';
import { GainText } from './GainText';
import { gainSpoken, quantityText } from './text';

/** DESIGN.md holding row: swatch, name and quantity; value and change; opens the detail. */
export function HoldingRow({
  holding: h,
  now,
  onPress,
}: {
  holding: Holding;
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

  const label =
    h.value && h.gain
      ? t('holding.a11y', {
          name,
          quantity,
          value: formatMoney(h.value, locale),
          gain: gainSpoken(i18n, h.gain, h.gainPercent),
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
      <View style={[styles.swatch, { backgroundColor: c[asset.color] }]} />
      <View style={large ? null : styles.name}>
        <Text variant="title">{name}</Text>
        <Text variant="caption" color="inkDim" tabular>
          {quantity}
        </Text>
      </View>
      <View style={[styles.value, large && styles.valueStacked]}>
        {h.value && h.gain ? (
          <>
            <Text variant="figureM">{formatMoney(h.value, locale)}</Text>
            <GainText gain={h.gain} percent={h.gainPercent} />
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
