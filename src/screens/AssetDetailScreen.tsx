import { useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '@/shared/components/Screen';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useLargeText } from '@/shared/useLargeText';
import { assetById } from '@/features/prices/assets';
import { formatMoney } from '@/features/ledger/format';
import { isZero } from '@/features/ledger/fraction';
import { ledgerOrder } from '@/features/ledger/ledger';
import { GainText } from '@/features/ledger/components/GainText';
import { TransactionRow } from '@/features/ledger/components/TransactionRow';
import { TransactionSheet, type SheetMode } from '@/features/ledger/components/TransactionSheet';
import { UndoSnackbar } from '@/features/ledger/components/UndoSnackbar';
import { quantityText } from '@/features/ledger/components/text';
import { useHoldings, useLedger } from '@/features/ledger/store';
import type { RootStackParamList } from '@/navigation/types';

function Fact({ label, children }: { label: string; children: ReactNode }) {
  const { c } = useTheme();
  const large = useLargeText();
  return (
    <View style={[styles.fact, large && styles.stacked, { borderBottomColor: c.line }]}>
      <Text color="inkDim" style={large ? null : styles.factLabel}>
        {label}
      </Text>
      {children}
    </View>
  );
}

/** One asset: its holding, realised gain from sales, and its transactions (FR-012, FR-012b). */
export function AssetDetailScreen({
  route,
}: NativeStackScreenProps<RootStackParamList, 'AssetDetail'>) {
  const i18n = useI18n();
  const { t, locale } = i18n;
  const asset = route.params.asset;
  const [sheet, setSheet] = useState<SheetMode | null>(null);
  const holding = useHoldings().find((h) => h.asset === asset);
  const transactions = useLedger((s) => s.transactions);
  const rows = useMemo(
    () => ledgerOrder(transactions.filter((tx) => tx.asset === asset)).reverse(),
    [transactions, asset],
  );

  return (
    <View style={styles.grow}>
      <Screen>
        <ScreenHeader title={t(assetById(asset).nameKey)} />
        {holding ? (
          <View>
            <Fact label={t('detail.quantity')}>
              <Text variant="figureM">{quantityText(i18n, asset, holding.quantity)}</Text>
            </Fact>
            {holding.quantity > 0n ? (
              <>
                <Fact label={t('detail.cost')}>
                  <Text variant="figureM">{formatMoney(holding.cost, locale)}</Text>
                </Fact>
                {holding.averageCost ? (
                  <Fact label={t('detail.average')}>
                    <Text variant="figureM">{formatMoney(holding.averageCost, locale)}</Text>
                  </Fact>
                ) : null}
                <Fact label={t('detail.value')}>
                  <Text variant="figureM">
                    {holding.value ? formatMoney(holding.value, locale) : t('prices.missing')}
                  </Text>
                </Fact>
                {holding.gain ? (
                  <Fact label={t('detail.gain')}>
                    <GainText gain={holding.gain} percent={holding.gainPercent} variant="label" />
                  </Fact>
                ) : null}
              </>
            ) : (
              <Text color="inkDim" style={styles.none}>
                {t('detail.none')}
              </Text>
            )}
            {rows.some((r) => r.side === 'sell') ? (
              <Fact label={t('detail.realised')}>
                {isZero(holding.realised) ? (
                  <Text variant="figureM">{formatMoney(holding.realised, locale)}</Text>
                ) : (
                  <GainText gain={holding.realised} percent={null} variant="label" />
                )}
              </Fact>
            ) : null}
          </View>
        ) : null}

        <View>
          <Text variant="label" color="inkDim" accessibilityRole="header" style={styles.section}>
            {t('detail.transactions')}
          </Text>
          {rows.length === 0 ? <Text color="inkDim">{t('transactions.empty')}</Text> : null}
          {rows.map((tx) => (
            <TransactionRow key={tx.id} tx={tx} onPress={() => setSheet({ kind: 'edit', tx })} />
          ))}
        </View>
      </Screen>
      <TransactionSheet mode={sheet} onClose={() => setSheet(null)} />
      <UndoSnackbar />
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 48,
    paddingVertical: space[2],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  factLabel: { flex: 1 },
  stacked: { flexDirection: 'column', alignItems: 'flex-start' },
  none: { paddingVertical: space[3] },
  section: { paddingBottom: space[2] },
});
