import { View, StyleSheet } from 'react-native';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { assetById } from '@/features/prices/assets';
import { SourceStamp } from '@/features/prices/components/SourceStamp';
import { formatMoney } from '../format';
import type { Summary } from '../types';
import { GainText } from './GainText';
import { gainSpoken } from './text';

/** DESIGN.md overview figure: label, total in figure-xl, change line, source stamp. */
export function PortfolioFigure({
  summary,
  offline,
  now,
  onStampPress,
}: {
  summary: Summary;
  offline: boolean;
  now: number;
  onStampPress: () => void;
}) {
  const i18n = useI18n();
  const { t, locale } = i18n;
  const priced = summary.quotes.length > 0;
  const value = formatMoney(summary.value, locale);
  const missing = summary.missingPrice.map((a) => t(assetById(a).nameKey)).join(', ');

  return (
    <View style={styles.figure}>
      <View
        accessible
        accessibilityLabel={
          priced
            ? `${t('overview.a11y', { value })} ${gainSpoken(i18n, summary.gain, summary.gainPercent)}`
            : t('overview.noPrices')
        }
      >
        <Text variant="label" color="inkDim">
          {t('overview.label')}
        </Text>
        <Text
          variant={priced ? 'figureXl' : 'figureL'}
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {priced ? value : t('overview.noPrices')}
        </Text>
        {priced ? (
          <GainText gain={summary.gain} percent={summary.gainPercent} variant="figureM" />
        ) : null}
      </View>
      {missing ? (
        <Text variant="caption" color="inkDim">
          {t('overview.leavesOut', { assets: missing })}
        </Text>
      ) : null}
      <SourceStamp quotes={summary.quotes} offline={offline} now={now} onPress={onStampPress} />
    </View>
  );
}

const styles = StyleSheet.create({ figure: { gap: space[2] } });
