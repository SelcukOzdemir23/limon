import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button } from '@/shared/components/Button';
import { Fab } from '@/shared/components/Fab';
import { Glyph } from '@/shared/components/Glyph';
import { Screen } from '@/shared/components/Screen';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useNow } from '@/shared/useNow';
import { SourcesSheet } from '@/features/prices/components/SourcesSheet';
import { usePrices } from '@/features/prices/store';
import { HoldingRow } from '@/features/ledger/components/HoldingRow';
import { PortfolioFigure } from '@/features/ledger/components/PortfolioFigure';
import { TransactionSheet, type SheetMode } from '@/features/ledger/components/TransactionSheet';
import { useLedger } from '@/features/ledger/store';
import { ApproxSheet } from '@/features/yardstick/components/ApproxSheet';
import { YardstickSwitch } from '@/features/yardstick/components/YardstickSwitch';
import { useUnitHoldings, useUnitSummary, useYardstick } from '@/features/yardstick/store';

/** A quiet link row: text and a chevron, 48dp tall (DESIGN.md quiet button). */
function LinkRow({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={label}
      android_ripple={{ color: c.line }}
      style={styles.link}
    >
      <Text variant="label" style={styles.grow}>
        {label}
      </Text>
      <Glyph name="next" color={c.inkDim} size={18} />
    </Pressable>
  );
}

/** The user's own picture: total, gain and one row per held asset (FR-009, FR-011). */
export function OverviewScreen() {
  const { t } = useI18n();
  const navigation = useNavigation();
  const now = useNow();
  const [sheet, setSheet] = useState<SheetMode | null>(null);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [approxOpen, setApproxOpen] = useState(false);
  const offline = usePrices((s) => s.offline);
  const hasTransactions = useLedger((s) => s.transactions.length > 0);
  const unit = useYardstick((s) => s.unit);
  const loadingHistory = useYardstick((s) => s.loadingHistory);
  const holdings = useUnitHoldings();
  const { summary, contrast } = useUnitSummary(holdings, now);
  const held = holdings.filter((h) => h.quantity > 0n);

  const prices = (
    <LinkRow label={t('overview.prices')} onPress={() => navigation.navigate('Prices')} />
  );

  if (!hasTransactions) {
    return (
      <View style={styles.grow}>
        <Screen>
          <Text variant="headline" accessibilityRole="header">
            {t('tabs.overview')}
          </Text>
          <View style={styles.empty}>
            <Text>{t('overview.empty')}</Text>
            <Button label={t('overview.addFirst')} onPress={() => setSheet({ kind: 'add' })} />
          </View>
          {prices}
        </Screen>
        <TransactionSheet mode={sheet} onClose={() => setSheet(null)} />
      </View>
    );
  }

  return (
    <View style={styles.grow}>
      <Screen contentContainerStyle={styles.fabRoom}>
        <PortfolioFigure
          summary={summary}
          contrast={contrast}
          loadingHistory={loadingHistory}
          offline={offline}
          now={now}
          onStampPress={() => setSourcesOpen(true)}
          onApproxPress={() => setApproxOpen(true)}
          control={<YardstickSwitch />}
        />
        {held.length > 0 ? (
          <View>
            {held.map((h) => (
              <HoldingRow
                key={h.asset}
                holding={h}
                unit={unit}
                now={now}
                onPress={() => navigation.navigate('AssetDetail', { asset: h.asset })}
              />
            ))}
          </View>
        ) : null}
        <View>
          <LinkRow
            label={t('overview.allTransactions')}
            onPress={() => navigation.navigate('Transactions')}
          />
          {prices}
        </View>
      </Screen>
      <Fab label={t('overview.add')} onPress={() => setSheet({ kind: 'add' })} bottom={space[5]} />
      <TransactionSheet mode={sheet} onClose={() => setSheet(null)} />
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
  empty: { gap: space[5] },
  fabRoom: { paddingBottom: space[9] + space[5] },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: touchTarget,
  },
});
