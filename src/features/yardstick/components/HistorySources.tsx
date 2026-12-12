import { StyleSheet, View } from 'react-native';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { Text } from '@/shared/components/Text';
import { formatStamp, useI18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { formatDate } from '@/features/ledger/format';
import { HISTORY_SOURCES } from '@/features/prices/sources/history';
import { IndexSource } from '@/features/inflation/components/IndexSource';
import { useYardstick } from '../store';
import { formatMonth } from './ApproxSheet';

/** History sources with the range they cover and their last update (spec US4, FR-011). */
export function HistorySources({ now }: { now: number }) {
  const { t, locale } = useI18n();
  const statuses = useYardstick((s) => s.statuses);
  const period = (p: string) => (p.length === 7 ? formatMonth(p, locale) : formatDate(p, locale));

  return (
    <View style={styles.list}>
      <Text variant="caption" color="inkDim">
        {t('sources.historyUse')}
      </Text>
      {HISTORY_SOURCES.map((source) => {
        const status = statuses.get(source.id);
        const coverage = status?.coverage;
        const lines = [
          coverage
            ? t('sources.range', { first: period(coverage.first), last: period(coverage.last) })
            : t('sources.historyNone'),
          coverage
            ? t('sources.lastSuccess', { time: formatStamp(locale, coverage.fetchedAt, now) })
            : null,
          status?.lastError
            ? t('sources.lastError', {
                error: t(`error.${status.lastError.kind}` as const),
                time: formatStamp(locale, status.lastError.at, now),
              })
            : null,
        ].filter((l): l is string => l !== null);
        return (
          <View key={source.id} style={styles.source}>
            <Text variant="title">{source.name}</Text>
            {lines.map((l) => (
              <Text key={l} variant="caption" color="inkDim">
                {l}
              </Text>
            ))}
            <ExternalLink url={source.website} />
          </View>
        );
      })}
      <IndexSource />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[3] },
  source: { gap: space[1] },
});
