import { StyleSheet, View } from 'react-native';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { monthText } from '@/features/ledger/components/text';
import { PRICE_INDEX } from '../store';

/** The bundled index in the sources list: what it is for and what it covers (FR-009). */
export function IndexSource() {
  const i18n = useI18n();
  if (!PRICE_INDEX) return null;
  return (
    <View style={styles.source}>
      <Text variant="title">{i18n.t('real.title')}</Text>
      <Text variant="caption" color="inkDim">
        {i18n.t('real.indexName')}
      </Text>
      <Text variant="caption" color="inkDim">
        {i18n.t('sources.range', {
          first: monthText(i18n, PRICE_INDEX.first),
          last: monthText(i18n, PRICE_INDEX.last),
        })}
      </Text>
      <Text variant="caption" color="inkDim">
        {i18n.t('real.sourceUse')}
      </Text>
      <ExternalLink url={PRICE_INDEX.website} />
    </View>
  );
}

const styles = StyleSheet.create({ source: { gap: space[1] } });
