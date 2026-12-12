import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space, touchTarget } from '@/shared/theme/tokens';
import { assetById, type AssetId } from '@/features/prices/assets';
import type { Contrast } from '@/features/yardstick/contrast';
import type { UnitSummary } from '@/features/yardstick/convert';
import { ContrastLine } from '@/features/yardstick/components/ContrastLine';
import { gapText, unitMoney } from '@/features/yardstick/components/money';
import { GainText } from './GainText';
import { gainSpoken } from './text';

/**
 * DESIGN.md overview header: label, total in figure-xl, then one row with the change on
 * the left and `control` (the yardstick switch) on the right; the contrast line and
 * notes only when true. All in the chosen unit (003 spec FR-003). The source stamp
 * lives under the map.
 */
export function PortfolioFigure({
  summary,
  contrast,
  loadingHistory,
  onApproxPress,
  control,
  below,
}: {
  summary: UnitSummary;
  contrast: Contrast | null;
  loadingHistory: boolean;
  onApproxPress: () => void;
  control: ReactNode;
  /** Under the change row: the real return in lira (009). */
  below?: ReactNode;
}) {
  const i18n = useI18n();
  const { t } = i18n;
  const { unit } = summary;
  const names = (assets: readonly AssetId[]) =>
    assets.map((a) => t(assetById(a).nameKey)).join(', ');
  const unitName = t(`yard.${unit}.name`);

  // Lira needs some asset price; another unit also needs its own price today.
  const priced = summary.priced && (summary.quotes.length > 0 || summary.value.n !== 0n);
  const value = unitMoney(i18n, summary.value, unit);
  const [whole, fraction] = splitFraction(value);
  // No holding has a cost in the unit yet: there is no gain to show at all.
  const allMissing = summary.missingCost.length > 0 && summary.cost.n === 0n;
  const firstGap = summary.missingCost[0]?.gap;
  const noPrice = summary.priced
    ? t('overview.noPrices')
    : t('yard.noUnitPrice', { unit: unitName });

  const notYet = summary.missingCost.filter((m) => m.gap.reason === 'notYet').map((m) => m.asset);
  const before = summary.missingCost
    .filter((m) => m.gap.reason === 'beforeData')
    .map((m) => m.asset);
  const gainSentence =
    allMissing && firstGap
      ? gapText(i18n, firstGap)
      : `${summary.approximate ? `${t('yard.approx')} ` : ''}${gainSpoken(i18n, summary.gain, summary.gainPercent, unit)}`;

  return (
    <View style={styles.figure}>
      <View accessible accessibilityLabel={priced ? `${t('overview.a11y', { value })}` : noPrice}>
        <Text variant="label" color="inkDim">
          {t('overview.label', { unit: t(`yard.${unit}.in`) })}
        </Text>
        <Text
          variant={priced ? 'figureXl' : 'figureL'}
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {priced ? (
            <>
              {whole}
              {fraction ? (
                <Text variant="title" color="inkDim" style={styles.fraction}>
                  {fraction}
                </Text>
              ) : null}
            </>
          ) : (
            noPrice
          )}
        </Text>
      </View>
      <View style={styles.row}>
        <View
          style={styles.change}
          accessible={priced}
          accessibilityLabel={priced ? gainSentence : undefined}
        >
          {priced && allMissing && firstGap ? (
            <Text variant="label" color="inkDim">
              {gapText(i18n, firstGap)}
            </Text>
          ) : priced ? (
            <GainText
              fit
              gain={summary.gain}
              percent={summary.gainPercent}
              variant="label"
              unit={unit}
              approximate={summary.approximate}
            />
          ) : null}
        </View>
        {control}
      </View>
      {below}
      {contrast ? <ContrastLine contrast={contrast} unit={unit} /> : null}
      {loadingHistory && notYet.length > 0 ? (
        <Text variant="caption" color="inkDim">
          {t('yard.loading')}
        </Text>
      ) : null}
      {summary.missingPrice.length > 0 ? (
        <Text variant="caption" color="inkDim">
          {t('overview.leavesOut', { assets: names(summary.missingPrice) })}
        </Text>
      ) : null}
      {!allMissing && notYet.length > 0 ? (
        <Text variant="caption" color="inkDim">
          {t('yard.leavesOutCost', { assets: names(notYet) })}
        </Text>
      ) : null}
      {!allMissing && before.length > 0 ? (
        <Text variant="caption" color="inkDim">
          {t('yard.leavesOutBefore', { assets: names(before) })}
        </Text>
      ) : null}
      {summary.approximate ? (
        <Pressable onPress={onApproxPress} accessibilityRole="button" style={styles.approx}>
          <Text variant="caption" color="inkDim">
            {t('yard.approxNote')}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * "2.601.336,57 ₺" → ["2.601.336", ",57 ₺"]: the kuruş and unit are set smaller (DESIGN.md
 * overview header). Only a one- or two-digit tail counts, so "1.000" stays whole.
 */
export function splitFraction(text: string): [string, string] {
  const m = /^(.*\d)([.,]\d{1,2}(?!\d).*)$/.exec(text);
  return m ? [m[1]!, m[2]!] : [text, ''];
}

const styles = StyleSheet.create({
  fraction: { fontSize: 22, letterSpacing: 0 },
  figure: { gap: space[2] },
  row: {
    // One line always: the switch stays put on the right whatever the change text is.
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  change: { flex: 1, minWidth: 0 },
  approx: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
});
