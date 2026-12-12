import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useI18n } from '@/shared/i18n';
import { fields, radius, space, touchTarget, type FieldToken } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { Glyph } from './Glyph';
import { Text } from './Text';

/**
 * A stack screen's top: back, then the title as the screen's heading. With `field`, a
 * 56dp strip in that field colour (DESIGN.md asset page).
 */
export function ScreenHeader({ title, field }: { title: string; field?: FieldToken }) {
  const { c } = useTheme();
  const { t } = useI18n();
  const navigation = useNavigation();
  const ink = field ? fields[field].text : c.ink;
  return (
    <View style={[styles.header, field && [styles.strip, { backgroundColor: fields[field].fill }]]}>
      <Pressable
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel={t('nav.back')}
        hitSlop={space[2]}
        style={styles.back}
      >
        <Glyph name="back" color={ink} />
      </Pressable>
      <Text
        variant={field ? 'title' : 'headline'}
        accessibilityRole="header"
        numberOfLines={1}
        style={[styles.title, { color: ink }]}
      >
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
  strip: { minHeight: 56, marginLeft: 0, paddingRight: space[4], borderRadius: radius.map },
});
