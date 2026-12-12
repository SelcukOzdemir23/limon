import { Pressable, StyleSheet, View } from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { FieldFrame } from '@/shared/components/Field';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { dayBefore, formatDate, fromIsoDate, toIsoDate } from '../format';

/**
 * The sheet's date as three chips: Bugün, Dün, and a third that opens Android's date
 * dialog and then shows the chosen day (008 FR-006). Days after today are not offered.
 */
export function DateChips({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (date: string) => void;
  error?: string | null;
}) {
  const { t, locale } = useI18n();
  const { c } = useTheme();
  const today = toIsoDate(new Date());
  const yesterday = dayBefore(today);
  const other = value !== today && value !== yesterday;
  const pick = () =>
    DateTimePickerAndroid.open({
      value: fromIsoDate(value),
      mode: 'date',
      maximumDate: new Date(),
      onValueChange: (_event, date) => onChange(toIsoDate(date)),
    });

  const chip = (label: string, selected: boolean, onPress: () => void, a11y?: string) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={a11y ?? label}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: selected ? c.ink : c.tint },
        pressed && styles.pressed,
      ]}
    >
      <Text variant="label" color={selected ? 'bg' : 'ink'} numberOfLines={1} tabular>
        {label}
      </Text>
    </Pressable>
  );

  return (
    <FieldFrame label={t('sheet.date')} error={error}>
      <View accessibilityRole="radiogroup" accessibilityLabel={t('sheet.date')} style={styles.row}>
        {chip(t('sheet.today'), value === today, () => onChange(today))}
        {chip(t('sheet.yesterday'), value === yesterday, () => onChange(yesterday))}
        {chip(
          other ? formatDate(value, locale) : t('sheet.pickDate'),
          other,
          pick,
          t('sheet.pickDateA11y', { date: formatDate(value, locale) }),
        )}
      </View>
    </FieldFrame>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[2] },
  chip: {
    flexGrow: 1,
    minHeight: touchTarget,
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.97 }] },
});
