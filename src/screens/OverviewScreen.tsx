import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Button } from '@/shared/components/Button';
import { Screen } from '@/shared/components/Screen';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useNow } from '@/shared/useNow';
import type { AssetId } from '@/features/prices/assets';
import { SourceStamp } from '@/features/prices/components/SourceStamp';
import { SourcesSheet } from '@/features/prices/components/SourcesSheet';
import { usePrices } from '@/features/prices/store';
import { HoldingRow } from '@/features/ledger/components/HoldingRow';
import { PortfolioFigure } from '@/features/ledger/components/PortfolioFigure';
import { useLedger } from '@/features/ledger/store';
import { PayMap } from '@/features/overview/components/PayMap';
import { RealLine } from '@/features/inflation/components/RealLine';
import { RealSheet } from '@/features/inflation/components/RealSheet';
import { useRealTotal } from '@/features/inflation/store';
import { ApproxSheet } from '@/features/yardstick/components/ApproxSheet';
import { YardstickSwitch } from '@/features/yardstick/components/YardstickSwitch';
import { useUnitHoldings, useUnitSummary, useYardstick } from '@/features/yardstick/store';
import { useAdd } from '@/navigation/chrome';

/** A quiet text link, 48dp tall (DESIGN.md quiet button). */
function QuietLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={label}
      style={styles.link}
    >
      <Text variant="label" style={styles.underline}>
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * The user's own picture: a compact header over the Pay haritası, which fills the
 * screen down to the navigation bar (008 FR-010).
 */
export function OverviewScreen() {
  const { t } = useI18n();
  const { c } = useTheme();
  const navigation = useNavigation();
  const now = useNow();
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [approxOpen, setApproxOpen] = useState(false);
  const [realOpen, setRealOpen] = useState(false);
  const [other, setOther] = useState<AssetId[] | null>(null);
  const offline = usePrices((s) => s.offline);
  const hasTransactions = useLedger((s) => s.transactions.length > 0);
  const unit = useYardstick((s) => s.unit);
  const loadingHistory = useYardstick((s) => s.loadingHistory);
  const holdings = useUnitHoldings();
  const { summary, contrast } = useUnitSummary(holdings, now);
  const real = useRealTotal();
  const held = holdings.filter((h) => h.quantity > 0n);
  const anyPriced = held.some((h) => h.value && h.value.n > 0n);
  const open = (asset: AssetId) => navigation.navigate('AssetDetail', { asset });

  const footer = (
    <View style={styles.footer}>
      <View style={styles.stamp}>
        <SourceStamp
          quotes={summary.quotes}
          offline={offline}
          now={now}
          onPress={() => setSourcesOpen(true)}
        />
      </View>
      <View style={styles.links}>
        {hasTransactions ? (
          <QuietLink
            label={t('overview.allTransactions')}
            onPress={() => navigation.navigate('Transactions')}
          />
        ) : null}
        <QuietLink label={t('overview.prices')} onPress={() => navigation.navigate('Prices')} />
      </View>
    </View>
  );

  if (!hasTransactions) {
    return (
      <Screen contentContainerStyle={styles.fill}>
        <Text variant="headline" accessibilityRole="header">
          {t('tabs.overview')}
        </Text>
        <View style={[styles.empty, { backgroundColor: c.tint }]}>
          <Text>{t('overview.empty')}</Text>
          <Button
            label={t('overview.addFirst')}
            onPress={() => useAdd.getState().addTransaction()}
          />
        </View>
        {footer}
      </Screen>
    );
  }

  return (
    <View style={styles.grow}>
      <Screen contentContainerStyle={[styles.fill, styles.tight]}>
        <PortfolioFigure
          summary={summary}
          contrast={contrast}
          loadingHistory={loadingHistory}
          onApproxPress={() => setApproxOpen(true)}
          control={<YardstickSwitch compact />}
          below={real ? <RealLine real={real} onPress={() => setRealOpen(true)} /> : null}
        />
        {anyPriced ? (
          <PayMap
            holdings={held}
            total={summary.value}
            unit={unit}
            onOpen={open}
            onOther={setOther}
          />
        ) : (
          // No price in this unit yet: the plain list, so nothing is hidden.
          <View>
            {held.map((h) => (
              <HoldingRow
                key={h.asset}
                holding={h}
                unit={unit}
                now={now}
                onPress={() => open(h.asset)}
              />
            ))}
          </View>
        )}
        {footer}
      </Screen>
      {real ? (
        <RealSheet real={real} visible={realOpen} onClose={() => setRealOpen(false)} />
      ) : null}
      <BottomSheet
        visible={other !== null}
        title={t('map.other')}
        closeLabel={t('sheet.close')}
        onClose={() => setOther(null)}
      >
        <View>
          {held
            .filter((h) => other?.includes(h.asset))
            .map((h) => (
              <HoldingRow
                key={h.asset}
                holding={h}
                unit={unit}
                now={now}
                onPress={() => {
                  setOther(null);
                  open(h.asset);
                }}
              />
            ))}
        </View>
      </BottomSheet>
      <SourcesSheet visible={sourcesOpen} onClose={() => setSourcesOpen(false)} now={now} />
      <ApproxSheet
        bases={summary.bases}
        visible={approxOpen}
        onClose={() => setApproxOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  // The map takes whatever height is left; the screen scrolls only if it can't fit.
  fill: { flexGrow: 1 },
  tight: { gap: space[4] },
  empty: {
    flex: 1,
    minHeight: 280,
    borderRadius: radius.row,
    padding: space[5],
    gap: space[5],
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: space[3],
    marginTop: -space[2],
  },
  stamp: { flexShrink: 1 },
  links: { flexDirection: 'row', gap: space[4] },
  link: { minHeight: touchTarget, justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
});
