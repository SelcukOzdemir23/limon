import { Pressable, StyleSheet, View } from 'react-native';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { Text } from '@/shared/components/Text';
import { formatStamp, useI18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { assetById } from '../assets';
import { SOURCES } from '../sources';
import { usePrices } from '../store';
import { HistorySources } from '@/features/yardstick/components/HistorySources';

type Props = { visible: boolean; onClose: () => void; now: number };

/** Every source: what it covers, what it supplies now, its own time, last fetch and error. */
export function SourcesSheet({ visible, onClose, now }: Props) {
  const { t, locale } = useI18n();
  const quotes = usePrices((s) => s.quotes);
  const statuses = usePrices((s) => s.statuses);
  const disabled = usePrices((s) => s.disabled);
  const toggleDisabled = usePrices((s) => s.toggleDisabled);
  const names = (ids: readonly string[]) => ids.join(', ');

  return (
    <BottomSheet
      visible={visible}
      title={t('sources.title')}
      closeLabel={t('sources.close')}
      onClose={onClose}
    >
      {SOURCES.map((source) => {
        const supplied = [...quotes.values()].filter((q) => q.source === source.id);
        const sourceTime = Math.max(0, ...supplied.map((q) => q.sourceTime ?? 0));
        const status = statuses.get(source.id);
        const lines = [
          t('sources.covers', { assets: names(source.assets.map((a) => t(assetById(a).nameKey))) }),
          supplied.length > 0
            ? t('sources.supplied', {
                assets: names(supplied.map((q) => t(assetById(q.asset).nameKey))),
              })
            : t('sources.suppliedNone'),
          sourceTime > 0
            ? t('sources.sourceTime', { time: formatStamp(locale, sourceTime, now) })
            : null,
          status?.lastSuccessAt
            ? t('sources.lastSuccess', { time: formatStamp(locale, status.lastSuccessAt, now) })
            : t('sources.never'),
          status?.lastError && status.lastErrorAt
            ? t('sources.lastError', {
                error: t(`error.${status.lastError}` as const),
                time: formatStamp(locale, status.lastErrorAt, now),
              })
            : null,
          __DEV__ && disabled.has(source.id) ? t('sources.disabledDev') : null,
        ].filter((line): line is string => line !== null);

        return (
          <View key={source.id}>
            <Pressable
              onLongPress={__DEV__ ? () => toggleDisabled(source.id) : undefined}
              accessible
              style={styles.source}
            >
              <Text variant="title">{source.name}</Text>
              {lines.map((line) => (
                <Text key={line} variant="caption" color="inkDim">
                  {line}
                </Text>
              ))}
            </Pressable>
            <ExternalLink url={source.website} />
          </View>
        );
      })}
      <View style={styles.source}>
        <Text variant="label" color="inkDim" accessibilityRole="header">
          {t('sources.historyTitle')}
        </Text>
        <HistorySources now={now} />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  source: { gap: space[1] },
});
