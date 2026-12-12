import { StyleSheet, View } from 'react-native';
import { Glyph } from '@/shared/components/Glyph';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space, type TypeToken } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { direction, formatSignedMoney, formatSignedPercent } from '../format';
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
}: {
  gain: Fraction;
  percent: Fraction | null;
  variant?: TypeToken;
}) {
  const { c } = useTheme();
  const i18n = useI18n();
  const dir = direction(gain);
  const color = dir === 'up' ? 'gain' : dir === 'down' ? 'loss' : 'inkDim';
  const parts = [formatSignedMoney(gain, i18n.locale)];
  if (percent) parts.push(formatSignedPercent(percent, i18n.locale));
  return (
    <View style={styles.line} accessible accessibilityLabel={gainSpoken(i18n, gain, percent)}>
      <Glyph name={dir} color={c[color]} size={variant === 'caption' ? 12 : 16} />
      <Text variant={variant} color={color} tabular>
        {parts.join(' · ')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
});
