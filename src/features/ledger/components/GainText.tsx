import { StyleSheet, View } from 'react-native';
import { Glyph } from '@/shared/components/Glyph';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space, type TypeToken } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { direction, formatSignedMoney, formatSignedPercent, type MoneyUnit } from '../format';
import type { Fraction } from '../fraction';
import { gainSpoken } from './text';

/**
 * "▲ +1.234,56 ₺ · +%3,8": glyph, sign and color together, so direction never rests on
 * color alone (FR-010). Only this line takes the gain or loss color (DESIGN.md §2).
 */
export function GainText({
  gain,
  percent,
  variant = 'caption',
  unit = 'TRY',
  approximate = false,
  fit = false,
}: {
  gain: Fraction;
  percent: Fraction | null;
  variant?: TypeToken;
  unit?: MoneyUnit;
  /** "≈" before the amount, read as "approximately" (003 research R9). */
  approximate?: boolean;
  /** One line, shrinking to fit the space it is given. */
  fit?: boolean;
}) {
  const { c } = useTheme();
  const i18n = useI18n();
  const dir = direction(gain);
  const color = dir === 'up' ? 'gain' : dir === 'down' ? 'loss' : 'inkDim';
  const parts = [(approximate ? '≈ ' : '') + formatSignedMoney(gain, i18n.locale, unit)];
  if (percent) parts.push(formatSignedPercent(percent, i18n.locale));
  const spoken = gainSpoken(i18n, gain, percent, unit);
  return (
    <View
      style={styles.line}
      accessible
      accessibilityLabel={approximate ? `${i18n.t('yard.approx')} ${spoken}` : spoken}
    >
      <Glyph name={dir} color={c[color]} size={variant === 'caption' ? 12 : 16} />
      <Text
        variant={variant}
        color={color}
        tabular
        numberOfLines={fit ? 1 : undefined}
        adjustsFontSizeToFit={fit}
        minimumFontScale={0.7}
        style={fit ? styles.fit : undefined}
      >
        {parts.join(' · ')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  fit: { flexShrink: 1 },
});
