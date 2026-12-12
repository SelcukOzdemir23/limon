import { Pressable, StyleSheet } from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { FieldFrame } from './Field';
import { Text } from './Text';

/**
 * A date on the input ground; tapping opens Android's own date dialog, which does not
 * offer days outside `min`–`max` (002 research R7).
 */
export function DateField({
  label,
  value,
  text,
  min,
  max,
  onChange,
  accessibilityLabel,
  error,
}: {
  label: string;
  value: Date;
  /** The date as the locale writes it. */
  text: string;
  min?: Date;
  max?: Date;
  onChange: (date: Date) => void;
  accessibilityLabel: string;
  error?: string | null;
}) {
  const { c } = useTheme();
  const open = () =>
    DateTimePickerAndroid.open({
      value,
      mode: 'date',
      minimumDate: min,
      maximumDate: max,
      onValueChange: (_event, date) => onChange(date),
    });
  return (
    <FieldFrame label={label} error={error}>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={[styles.input, { backgroundColor: c.tint }]}
      >
        <Text tabular>{text}</Text>
      </Pressable>
    </FieldFrame>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: touchTarget + space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.input,
    justifyContent: 'center',
  },
});
