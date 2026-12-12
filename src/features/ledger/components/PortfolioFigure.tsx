import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { space, touchTarget } from '@/shared/theme/tokens';
import { assetById, type AssetId } from '@/features/prices/assets';
import { SourceStamp } from '@/features/prices/components/SourceStamp';
import type { Contrast } from '@/features/yardstick/contrast';
import type { UnitSummary } from '@/features/yardstick/convert';
import { ContrastLine } from '@/features/yardstick/components/ContrastLine';
import { gapText, unitMoney } from '@/features/yardstick/components/money';
import { GainText } from './GainText';
import { gainSpoken } from './text';

/**
 * DESIGN.md overview figure: label, total in figure-xl, change line, contrast line,
 * source stamp; all in the chosen unit (003 spec FR-003). `control` (the yardstick
 * switch) sits right under the change line, above every line that comes and goes, so
 * it never moves when the unit changes.
 */
export function PortfolioFigure({
  summary,
  contrast,
  loadingHistory,
  offline,
  now,
  onStampPress,
  onApproxPress,
  control,
}: {
  summary: UnitSummary;
  contrast: Contrast | null;
  loadingHistory: boolean;
  offline: boolean;
  now: number;
  onStampPress: () => void;
  onApproxPress: () => void;
  control: ReactNode;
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
      <View
        accessible
        accessibilityLabel={priced ? `${t('overview.a11y', { value })} ${gainSentence}` : noPrice}
      >
        <Text variant="label" color="inkDim">
          {t('overview.label', { unit: t(`yard.${unit}.in`) })}
        </Text>
        <Text
          variant={priced ? 'figureXl' : 'figureL'}
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {priced ? value : noPrice}
        </Text>
        {priced && allMissing && firstGap ? (
          <Text variant="figureM" color="inkDim">
            {gapText(i18n, firstGap)}
          </Text>
        ) : priced ? (
          <GainText
            gain={summary.gain}
            percent={summary.gainPercent}
            variant="figureM"
            unit={unit}
            approximate={summary.approximate}
          />
        ) : null}
      </View>
      {control}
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
      <SourceStamp quotes={summary.quotes} offline={offline} now={now} onPress={onStampPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  figure: { gap: space[2] },
  approx: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
});
