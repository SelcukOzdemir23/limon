import { StyleSheet, View } from 'react-native';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { formatMoney } from '@/features/ledger/format';
import { GainText } from '@/features/ledger/components/GainText';
import { monthText } from '@/features/ledger/components/text';
import type { RealReturn } from '../real';
import { PRICE_INDEX } from '../store';

/** How the real return is worked out, naming the index and period (spec US2, FR-006). */
export function RealSheet({
  real,
  visible,
  onClose,
}: {
  real: RealReturn;
  visible: boolean;
  onClose: () => void;
}) {
  const i18n = useI18n();
  const { t, locale } = i18n;
  const last = monthText(i18n, real.to);
  return (
    <BottomSheet
      visible={visible}
      title={t('real.title')}
      closeLabel={t('real.close')}
      onClose={onClose}
    >
      <View style={styles.block}>
        <Text variant="caption" color="inkDim">
          {t('real.gain')}
        </Text>
        <GainText gain={real.gain} percent={real.percent} variant="label" approximate />
      </View>
      <View style={styles.pair}>
        <View style={styles.block}>
          <Text variant="caption" color="inkDim">
            {t('real.cost', { last })}
          </Text>
          <Text variant="figureM">≈ {formatMoney(real.cost, locale)}</Text>
        </View>
        <View style={styles.block}>
          <Text variant="caption" color="inkDim">
            {t('real.value')}
          </Text>
          <Text variant="figureM">{formatMoney(real.value, locale)}</Text>
        </View>
      </View>
      <Text>{t('real.intro', { last })}</Text>
      <View style={styles.block}>
        <Text variant="label">
          {t('real.period', { from: monthText(i18n, real.from), to: last })}
        </Text>
        <Text variant="caption" color="inkDim">
          {t('real.indexName')}
        </Text>
        <Text variant="caption" color="inkDim">
          {t('real.dataEnds', { last })}
        </Text>
        {real.beyond ? (
          <Text variant="caption" color="inkDim">
            {t('real.beyond', { last })}
          </Text>
        ) : null}
        <Text variant="caption" color="inkDim">
          {t('real.approx')}
        </Text>
        {PRICE_INDEX ? <ExternalLink url={PRICE_INDEX.website} /> : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[1] },
  pair: { flexDirection: 'row', flexWrap: 'wrap', gap: space[5] },
});
