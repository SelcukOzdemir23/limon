import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { fonts, radius, space, touchTarget, type as typeScale } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { Text } from './Text';

/** A labelled block: label above, control, then a hint or an error line. */
export function FieldFrame({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string | null;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <View style={styles.frame}>
      <Text variant="label" color="inkDim">
        {label}
      </Text>
      {children}
      {error ? (
        <Text variant="caption" color="loss" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption" color="inkDim">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

/** DESIGN.md input: tint ground, input radius, no border; a 2dp ink outline when focused. */
export function Field({
  label,
  hint,
  error,
  tabular,
  ...input
}: TextInputProps & {
  label: string;
  hint?: string | null;
  error?: string | null;
  tabular?: boolean;
}) {
  const { c } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <FieldFrame label={label} hint={hint} error={error}>
      <TextInput
        accessibilityLabel={error ? `${label}. ${error}` : label}
        placeholderTextColor={c.inkDim}
        selectionColor={c.ink}
        cursorColor={c.ink}
        underlineColorAndroid="transparent"
        maxFontSizeMultiplier={1.5}
        {...input}
        onFocus={(e) => {
          setFocused(true);
          input.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          input.onBlur?.(e);
        }}
        style={[
          styles.input,
          tabular ? styles.tabular : null,
          {
            backgroundColor: c.tint,
            color: c.ink,
            borderColor: focused ? c.ink : error ? c.loss : 'transparent',
          },
        ]}
      />
    </FieldFrame>
  );
}

const styles = StyleSheet.create({
  frame: { gap: space[2] },
  input: {
    minHeight: touchTarget + space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.input,
    borderWidth: 2,
    fontFamily: fonts.regular,
    fontSize: typeScale.body.fontSize,
  },
  tabular: { fontVariant: ['tabular-nums'] },
});
