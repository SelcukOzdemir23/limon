import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import { radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { Text } from './Text';

type Variant = 'primary' | 'tonal' | 'quiet';

export type ButtonProps = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: Variant;
};

/** DESIGN.md §5 buttons: full radius, Material ripple, no fade. */
export function Button({ label, variant = 'primary', style, ...rest }: ButtonProps) {
  const { c } = useTheme();
  const background = variant === 'primary' ? c.ink : variant === 'tonal' ? c.tint : 'transparent';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: variant === 'primary' ? c.inkDim : c.line }}
      style={(state) => [
        styles.base,
        variant === 'primary' && styles.primary,
        { backgroundColor: background },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <Text variant="label" color={variant === 'primary' ? 'bg' : 'ink'}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget,
    paddingHorizontal: space[5],
    borderRadius: radius.full,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { minHeight: 52 },
});
