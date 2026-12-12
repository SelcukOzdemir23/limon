import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { Glyph } from './Glyph';
import { Text } from './Text';

/**
 * DESIGN.md add action on screens without the navigation bar: a lemon pill where the
 * bar's add button would be.
 */
export function AddButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: c.lemon, bottom: insets.bottom + space[3] },
        pressed && styles.pressed,
      ]}
    >
      <Glyph name="add" color={c.onLemon} size={20} />
      <Text variant="label" color="onLemon">
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    position: 'absolute',
    right: space[4],
    minHeight: touchTarget,
    paddingHorizontal: space[5],
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  pressed: { transform: [{ scale: 0.97 }] },
});
