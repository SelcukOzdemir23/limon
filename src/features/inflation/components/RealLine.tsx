import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space, touchTarget } from '@/shared/theme/tokens';
import { GainText } from '@/features/ledger/components/GainText';
import { gainSpoken } from '@/features/ledger/components/text';
import type { RealReturn } from '../real';

/** Overview, in lira: "Enflasyona göre ▲ ≈ +12.340 ₺ · +%8,1"; a tap explains (spec US1). */
export function RealLine({ real, onPress }: { real: RealReturn; onPress: () => void }) {
  const i18n = useI18n();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={i18n.t('real.a11y', {
        gain: gainSpoken(i18n, real.gain, real.percent),
      })}
      style={styles.line}
    >
      <Text variant="caption" color="inkDim">
        {i18n.t('real.line')}
      </Text>
      <GainText fit gain={real.gain} percent={real.percent} approximate />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  line: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    columnGap: space[2],
    alignSelf: 'flex-start',
  },
});
