import { StyleSheet, View } from 'react-native';
import { Glyph } from '@/shared/components/Glyph';
import { Text } from '@/shared/components/Text';
import { formatAge, useI18n } from '@/shared/i18n';
import { formatLira } from '@/shared/money/minor4';
import { fields, radius, space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import type { Asset } from '../assets';
import { ageOf, isStale } from '../freshness';
import { sourceById } from '../sources';
import type { Quote } from '../types';

type Props = { asset: Asset; quote: Quote | undefined; now: number };

/** One asset: bid as the figure, ask beside it, its source and, when old, its age. */
export function PriceRow({ asset, quote, now }: Props) {
  const { c } = useTheme();
  const { t, locale } = useI18n();
  const name = t(asset.nameKey);

  if (!quote) {
    return (
      <View
        style={[styles.row, { borderBottomColor: c.line }]}
        accessible
        accessibilityLabel={t('prices.rowMissingA11y', { name })}
      >
        <View style={[styles.swatch, { backgroundColor: fields[asset.field].fill }]} />
        <Text variant="title" style={styles.name}>
          {name}
        </Text>
        <Text variant="caption" color="inkDim">
          {t('prices.missing')}
        </Text>
      </View>
    );
  }

  const bid = formatLira(quote.bid, asset.decimals, locale);
  const ask = formatLira(quote.ask, asset.decimals, locale);
  const source = sourceById(quote.source).name;
  const stale = isStale(quote.fetchedAt, now);

  return (
    <View
      style={[styles.row, { borderBottomColor: c.line }]}
      accessible
      accessibilityLabel={
        t('prices.rowA11y', { name, bid, ask, source }) +
        (stale ? ` ${formatAge(locale, ageOf(quote.fetchedAt, now))}.` : '')
      }
    >
      <View style={[styles.swatch, { backgroundColor: fields[asset.field].fill }]} />
      <View style={styles.name}>
        <Text variant="title">{name}</Text>
        <View style={styles.meta}>
          {stale ? <Glyph name="ring" color={c.inkDim} size={12} /> : null}
          <Text variant="caption" color="inkDim">
            {stale ? `${source} · ${formatAge(locale, ageOf(quote.fetchedAt, now))}` : source}
          </Text>
        </View>
      </View>
      <View style={styles.prices}>
        <Text variant="figureM">{bid}</Text>
        <Text variant="caption" color="inkDim" tabular>
          {ask}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 64,
    paddingVertical: space[2],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  swatch: { width: 10, height: 10, borderRadius: radius.full },
  name: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  prices: { alignItems: 'flex-end', gap: 2 },
});
