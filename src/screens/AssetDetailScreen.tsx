import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AddButton } from '@/shared/components/AddButton';
import { Screen } from '@/shared/components/Screen';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useLargeText } from '@/shared/useLargeText';
import { formatLira } from '@/shared/money/minor4';
import { usePrices } from '@/features/prices/store';
import { assetById } from '@/features/prices/assets';
import { isZero, type Fraction } from '@/features/ledger/fraction';
import { ledgerOrder } from '@/features/ledger/ledger';
import { GainText } from '@/features/ledger/components/GainText';
import { TransactionRow } from '@/features/ledger/components/TransactionRow';
import { TransactionSheet, type SheetMode } from '@/features/ledger/components/TransactionSheet';
import { UndoSnackbar } from '@/shared/components/UndoSnackbar';
import { quantityText, refusalText } from '@/features/ledger/components/text';
import { SwipeRow } from '@/shared/components/SwipeRow';
import { useLedger } from '@/features/ledger/store';
import { ApproxSheet } from '@/features/yardstick/components/ApproxSheet';
import { gapText, unitMoney } from '@/features/yardstick/components/money';
import { useUnitHoldings, useYardstick } from '@/features/yardstick/store';
import { useRealHolding } from '@/features/inflation/store';
import type { RootStackParamList } from '@/navigation/types';

/** One cell of the 2×2 key figures: label over figure, no box (DESIGN.md asset page). */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  const large = useLargeText();
  return (
    <View style={[styles.cell, large && styles.cellFull]}>
      <Text variant="caption" color="inkDim">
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
  const { c } = useTheme();
  const quote = usePrices((s) => s.quotes.get(asset));
  const info = assetById(asset);
  const [approxOpen, setApproxOpen] = useState(false);
  // Why a swipe-delete was refused (007 FR-003), shown where the eye is: at the bottom.
  const [refused, setRefused] = useState<{ text: string } | null>(null);
  const unit = useYardstick((s) => s.unit);
  const holding = useUnitHoldings().find((h) => h.asset === asset);
  const real = useRealHolding(asset);
  const money = (f: Fraction | null, approximate = false) =>
    f ? unitMoney(i18n, f, unit, approximate) : holding?.gap ? gapText(i18n, holding.gap) : '';
  const transactions = useLedger((s) => s.transactions);
  const lastDeleted = useLedger((s) => s.lastDeleted);
  const rows = useMemo(
    () => ledgerOrder(transactions.filter((tx) => tx.asset === asset)).reverse(),
    [transactions, asset],
  );

  return (
    <View style={styles.grow}>
      <Screen>
        <ScreenHeader title={t(info.nameKey)} field={info.field} />
        {holding ? (
          <View style={styles.facts}>
            {holding.quantity > 0n ? (
              <View>
                <Text variant="caption" color="inkDim">
                  {t('detail.value')}
                </Text>
                <Text variant="figureXl" numberOfLines={1} adjustsFontSizeToFit>
                  {holding.value ? money(holding.value) : t('prices.missing')}
                </Text>
              </View>
            ) : (
              <Text color="inkDim">{t('detail.none')}</Text>
            )}
            <View style={styles.grid}>
              <Fact label={t('detail.quantity')}>
                <Text variant="figureM">{quantityText(i18n, asset, holding.quantity)}</Text>
              </Fact>
              {holding.quantity > 0n && holding.averageCost ? (
                <Fact label={t('detail.average')}>
                  <Text variant="figureM">{money(holding.averageCost, holding.approximate)}</Text>
                </Fact>
              ) : null}
              {holding.quantity > 0n ? (
                <Fact label={t('detail.cost')}>
                  <Text variant="figureM">{money(holding.cost, holding.approximate)}</Text>
                </Fact>
              ) : null}
              {holding.quantity > 0n && holding.gain ? (
                <Fact label={t('detail.gain')}>
                  <GainText
                    fit
                    gain={holding.gain}
                    percent={holding.gainPercent}
                    variant="label"
                    unit={unit}
                    approximate={holding.approximate}
                  />
                </Fact>
              ) : null}
              {real ? (
                <Fact label={t('real.line')}>
                  <GainText
                    fit
                    gain={real.gain}
                    percent={real.percent}
                    variant="label"
                    approximate
                  />
                </Fact>
              ) : null}
              {rows.some((r) => r.side === 'sell') ? (
                <Fact label={t('detail.realised')}>
                  {!holding.realised || isZero(holding.realised) ? (
                    <Text variant="figureM">{money(holding.realised, holding.approximate)}</Text>
                  ) : (
                    <GainText
                      fit
                      gain={holding.realised}
                      percent={null}
                      variant="label"
                      unit={unit}
                      approximate={holding.approximate}
                    />
                  )}
                </Fact>
              ) : null}
            </View>
            {quote ? (
              <Text variant="caption" color="inkDim" tabular>
                {t('detail.today', {
                  bid: formatLira(quote.bid, info.decimals, locale),
                  ask: formatLira(quote.ask, info.decimals, locale),
                })}
              </Text>
            ) : null}
            {holding.approximate ? (
              <Pressable
                onPress={() => setApproxOpen(true)}
                accessibilityRole="button"
                style={styles.approx}
              >
                <Text variant="caption" color="inkDim">
                  {t('yard.approxNote')}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <View>
          <Text variant="label" color="inkDim" accessibilityRole="header" style={styles.section}>
            {t('detail.transactions')}
          </Text>
          {rows.length === 0 ? <Text color="inkDim">{t('transactions.empty')}</Text> : null}
          <View style={[styles.rule, { backgroundColor: c.line }]} />
          {rows.map((tx) => {
            const edit = () => setSheet({ kind: 'edit', tx });
            const remove = async () => {
              const outcome = await useLedger.getState().remove(tx.id);
              setRefused(outcome.ok ? null : { text: refusalText(i18n, outcome.refusal) });
              return outcome.ok;
            };
            return (
              <SwipeRow
                key={tx.id}
                opaque
                editLabel={t('swipe.edit')}
                deleteLabel={t('swipe.delete')}
                onEdit={edit}
                onDelete={remove}
              >
                <TransactionRow tx={tx} onPress={edit} onDelete={() => void remove()} />
              </SwipeRow>
            );
          })}
        </View>
      </Screen>
      <AddButton label={t('overview.add')} onPress={() => setSheet({ kind: 'add', asset })} />
      <TransactionSheet mode={sheet} onClose={() => setSheet(null)} />
      <ApproxSheet
        bases={holding?.bases ?? []}
        visible={approxOpen}
        onClose={() => setApproxOpen(false)}
      />
      <UndoSnackbar
        token={refused}
        message={refused?.text ?? ''}
        onExpire={() => setRefused(null)}
      />
      <UndoSnackbar
        // The refusal takes the place while it shows; the undo comes back after it.
        token={refused ? null : lastDeleted}
        message={t('undo.deleted')}
        onUndo={() => void useLedger.getState().undo()}
        onExpire={() => useLedger.getState().dropUndo()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  facts: { gap: space[4] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[4] },
  cell: { width: '50%', paddingRight: space[3], gap: 2 },
  cellFull: { width: '100%' },
  approx: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  section: { paddingBottom: space[2] },
  rule: { height: StyleSheet.hairlineWidth },
});
