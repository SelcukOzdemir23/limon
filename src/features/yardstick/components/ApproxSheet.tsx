import { StyleSheet, View } from 'react-native';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Text } from '@/shared/components/Text';
import { useI18n, type I18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { formatDate } from '@/features/ledger/format';
import { sourceById } from '@/features/prices/sources';
import type { Basis } from '../rates';

/** `2024-03` → `03.2024` (tr), `03/2024` (en). */
export const formatMonth = (month: string, locale: I18n['locale']): string => {
  const [y, m] = month.split('-');
  return locale === 'tr' ? `${m}.${y}` : `${m}/${y}`;
};

function line(i18n: I18n, b: Basis): string {
  const { t, locale } = i18n;
  const unit = t(`yard.${b.unit}.name`);
  if (b.kind === 'approximate') return t('approx.month', { month: formatMonth(b.month, locale) });
  if (b.kind === 'record') {
    return t('approx.record', {
      day: formatDate(b.day, locale),
      source: sourceById(b.source).name,
      unit,
    });
  }
  return t('approx.published', { day: formatDate(b.day, locale), unit });
}

const order = (b: Basis): string => (b.kind === 'approximate' ? `${b.month}-00` : b.day);

/** What an approximate figure rests on: the months and days used, with sources (FR-009). */
export function ApproxSheet({
  bases,
  visible,
  onClose,
}: {
  bases: readonly Basis[];
  visible: boolean;
  onClose: () => void;
}) {
  const i18n = useI18n();
  const lines = [
    ...new Set(
      [...bases].sort((a, b) => order(a).localeCompare(order(b))).map((b) => line(i18n, b)),
    ),
  ];
  return (
    <BottomSheet
      visible={visible}
      title={i18n.t('approx.title')}
      closeLabel={i18n.t('approx.close')}
      onClose={onClose}
    >
      <Text>{i18n.t('approx.intro')}</Text>
      <View style={styles.list}>
        <Text variant="label" color="inkDim" accessibilityRole="header">
          {i18n.t('approx.used')}
        </Text>
        {lines.map((l) => (
          <Text key={l} variant="caption" color="inkDim">
            {l}
          </Text>
        ))}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({ list: { gap: space[1] } });
