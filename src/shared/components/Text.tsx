import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { type, type ColorToken, type TypeToken } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

export type TextProps = RNTextProps & {
  variant?: TypeToken;
  color?: ColorToken;
  /** Tabular digits for figures set in a non-figure style, such as the ask price. */
  tabular?: boolean;
};

/** Text on the DESIGN.md type scale; figures use tabular digits and cap scaling at 1.3×. */
export function Text({ variant = 'body', color = 'ink', tabular, style, ...rest }: TextProps) {
  const { c } = useTheme();
  const { tabular: figure, maxScale, ...font } = type[variant];
  return (
    <RNText
      allowFontScaling
      maxFontSizeMultiplier={maxScale}
      style={[
        font,
        figure || tabular ? { fontVariant: ['tabular-nums'] } : null,
        { color: c[color] },
        style,
      ]}
      {...rest}
    />
  );
}
