import { useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { Button } from '@/shared/components/Button';
import { Screen } from '@/shared/components/Screen';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useNow } from '@/shared/useNow';
import { ASSETS } from '@/features/prices/assets';
import { PriceRow } from '@/features/prices/components/PriceRow';
import { SourceStamp } from '@/features/prices/components/SourceStamp';
import { SourcesSheet } from '@/features/prices/components/SourcesSheet';
import { usePrices } from '@/features/prices/store';

/** Today's price list (feature 001), one step from the Overview (FR-014). */
export function PricesScreen() {
  const { c } = useTheme();
  const { t } = useI18n();
  const now = useNow();
  const [sheetOpen, setSheetOpen] = useState(false);
  const { loaded, quotes, refreshing, offline, lastAttemptAt, refresh } = usePrices();

  const neverFetched = loaded && quotes.size === 0;
  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={() => void refresh()}
      colors={[c.ink]}
      progressBackgroundColor={c.surface}
      accessibilityLabel={t('prices.refreshing')}
    />
  );

  return (
    <Screen refreshControl={refreshControl}>
      <View>
        <ScreenHeader title={t('overview.prices')} />
        <Text variant="label" color="inkDim">
          {t('prices.label')}
        </Text>
        <SourceStamp
          quotes={[...quotes.values()]}
          offline={offline}
          now={now}
          onPress={() => setSheetOpen(true)}
        />
      </View>

      {neverFetched && !refreshing && lastAttemptAt !== null ? (
        <View style={styles.empty}>
          <Text>{t('prices.empty')}</Text>
          <Button label={t('prices.retry')} onPress={() => void refresh()} />
        </View>
      ) : (
        <View>
          <View style={styles.legend}>
            <Text variant="caption" color="inkDim" style={styles.legendText}>
              {t('prices.legend')}
            </Text>
            <Text variant="caption" color="inkDim">
              {`${t('prices.bid')} / ${t('prices.ask')}`}
            </Text>
          </View>
          {ASSETS.map((asset) => (
            <PriceRow key={asset.id} asset={asset} quote={quotes.get(asset.id)} now={now} />
          ))}
        </View>
      )}

      <SourcesSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} now={now} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { gap: space[5] },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: space[4],
    paddingBottom: space[2],
  },
  legendText: { flex: 1 },
});
