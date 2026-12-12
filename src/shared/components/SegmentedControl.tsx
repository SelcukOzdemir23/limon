import { Pressable, StyleSheet, View } from 'react-native';
import { radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { Text } from './Text';

/** `a11yLabel` when the visible label is a symbol ("$") that reads badly aloud. */
type Option<T extends string> = { value: T; label: string; a11yLabel?: string };

/** DESIGN.md segmented control: tint track, full radius, selected segment ink with bg text. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  wrap = false,
}: {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  /** Chips that wrap onto more lines, for longer lists such as the asset picker. */
  wrap?: boolean;
}) {
  const { c } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={wrap ? styles.wrap : [styles.track, { backgroundColor: c.tint }]}
    >
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={o.a11yLabel ?? o.label}
            style={[
              wrap ? styles.chip : styles.segment,
              { backgroundColor: selected ? c.ink : wrap ? c.tint : 'transparent' },
            ]}
          >
            <Text variant="label" color={selected ? 'bg' : 'ink'} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: radius.full, padding: space[1] },
  segment: {
    flex: 1,
    minHeight: touchTarget - space[2],
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  chip: {
    minHeight: touchTarget,
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
