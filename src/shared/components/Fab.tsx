import { Pressable, StyleSheet } from 'react-native';
import { radius, space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { Glyph } from './Glyph';
import { Text } from './Text';

/** DESIGN.md §5 add button: Material 3 extended FAB, ink fill, bg label, no shadow. */
export function Fab({
  label,
  onPress,
  bottom,
}: {
  label: string;
  onPress: () => void;
  bottom: number;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: c.inkDim }}
      style={[styles.fab, { backgroundColor: c.ink, bottom }]}
    >
      <Glyph name="add" color={c.bg} />
      <Text variant="label" color="bg">
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: space[5],
    minHeight: 56,
    paddingHorizontal: space[5],
    borderRadius: radius.full,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
});
