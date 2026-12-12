import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useI18n } from '@/shared/i18n';
import { space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { Glyph } from './Glyph';
import { Text } from './Text';

/** A stack screen's top: back, then the title as the screen's heading. */
export function ScreenHeader({ title }: { title: string }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const navigation = useNavigation();
  return (
    <View style={styles.header}>
      <Pressable
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel={t('nav.back')}
        hitSlop={space[2]}
        style={styles.back}
      >
        <Glyph name="back" color={c.ink} />
      </Pressable>
      <Text variant="headline" accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space[2], marginLeft: -space[3] },
  back: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1 },
});
