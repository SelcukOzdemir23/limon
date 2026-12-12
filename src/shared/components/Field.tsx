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
  suffix,
  large,
  ...input
}: TextInputProps & {
  label: string;
  hint?: string | null;
  error?: string | null;
  tabular?: boolean;
  /** The unit shown inside the field after the number ("adet", "gr", "USD"). */
  suffix?: string;
  /** The figure-l size, for the quantity in the transaction sheet. */
  large?: boolean;
}) {
  const { c } = useTheme();
  const [focused, setFocused] = useState(false);
  const field = (
    <TextInput
      accessibilityLabel={[label, suffix, error].filter(Boolean).join('. ')}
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
        large ? styles.large : null,
        suffix
          ? [styles.inner, { color: c.ink }]
          : {
              backgroundColor: c.tint,
              color: c.ink,
              borderColor: focused ? c.ink : error ? c.loss : 'transparent',
            },
      ]}
    />
  );
  return (
    <FieldFrame label={label} hint={hint} error={error}>
      {suffix ? (
        <View
          style={[
            styles.row,
            {
              backgroundColor: c.tint,
              borderColor: focused ? c.ink : error ? c.loss : 'transparent',
            },
          ]}
        >
          {field}
          <Text variant={large ? 'title' : 'body'} color="inkDim" maxFontSizeMultiplier={1.5}>
            {suffix}
          </Text>
        </View>
      ) : (
        field
      )}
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
  large: {
    fontFamily: typeScale.figureL.fontFamily,
    fontSize: typeScale.figureL.fontSize,
    letterSpacing: typeScale.figureL.letterSpacing,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.input,
    borderWidth: 2,
    paddingRight: space[4],
    gap: space[2],
  },
  inner: { flex: 1, borderWidth: 0, borderColor: 'transparent' },
});
