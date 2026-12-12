import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/shared/components/Text';
import { useI18n, type I18n } from '@/shared/i18n';
import { fields, map, radius, space, touchTarget, type FieldToken } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { assetById, type AssetId } from '@/features/prices/assets';
import { formatPercent } from '@/features/ledger/format';
import { frac, type Fraction } from '@/features/ledger/fraction';
import { gainSpoken } from '@/features/ledger/components/text';
import type { UnitHolding } from '@/features/yardstick/convert';
import { unitMoney, unitMoneySpoken } from '@/features/yardstick/components/money';
import type { YardstickId } from '@/features/yardstick/units';
import { groupSmall, squarify, type Tile } from '../treemap';

/** Layout weight only: exact money stays in the Fraction. */
const weightOf = (f: Fraction) => Number(f.n) / Number(f.d);

const ratio = (part: Fraction, whole: Fraction): Fraction | null =>
  whole.n === 0n ? null : frac(part.n * whole.d, part.d * whole.n);

const sum = (fs: Fraction[]): Fraction =>
  fs.reduce((a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d), frac(0n));

function shareText(i18n: I18n, value: Fraction, total: Fraction): string {
  const r = ratio(value, total);
  return r ? formatPercent(r, i18n.locale) : '';
}

/**
 * DESIGN.md Pay haritası: the holdings as a squarified treemap in the current unit
 * (008 FR-010). Holdings under 5% join the "Diğer" strip under the map, as do holdings
 * with no price, which are never drawn as zero.
 */
export function PayMap({
  holdings,
  total,
  unit,
  onOpen,
  onOther,
}: {
  /** Held assets only. */
  holdings: UnitHolding[];
  total: Fraction;
  unit: YardstickId;
  onOpen: (asset: AssetId) => void;
  onOther: (assets: AssetId[]) => void;
}) {
  const i18n = useI18n();
  const { c } = useTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });

  const byId = useMemo(() => new Map(holdings.map((h) => [h.asset, h])), [holdings]);
  const priced = holdings.filter((h) => h.value && h.value.n > 0n);
  const unpriced = holdings.filter((h) => !h.value || h.value.n <= 0n).map((h) => h.asset);
  const groups = groupSmall(priced.map((h) => ({ id: h.asset, weight: weightOf(h.value!) })));
  const tiles = squarify(groups.drawn, size.w, size.h);
  const other = [...groups.other, ...unpriced];
  const otherValue = sum(groups.other.map((a) => byId.get(a)!.value!));

  return (
    <View style={styles.root}>
      <View
        style={[styles.map, { backgroundColor: c.bg }]}
        onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      >
        {tiles.map((tile) => (
          <MapTile
            key={tile.id}
            tile={tile}
            holding={byId.get(tile.id)!}
            total={total}
            unit={unit}
            width={size.w}
            height={size.h}
            onPress={() => onOpen(tile.id)}
          />
        ))}
      </View>
      {other.length > 0 ? (
        <OtherStrip
          names={other.map((a) => i18n.t(assetById(a).nameKey))}
          value={groups.other.length > 0 ? unitMoney(i18n, otherValue, unit) : null}
          share={groups.other.length > 0 ? shareText(i18n, otherValue, total) : null}
          spokenValue={groups.other.length > 0 ? unitMoneySpoken(i18n, otherValue, unit) : null}
          onPress={() => onOther(other)}
        />
      ) : null}
    </View>
  );
}

function MapTile({
  tile,
  holding,
  total,
  unit,
  width,
  height,
  onPress,
}: {
  tile: Tile<AssetId>;
  holding: UnitHolding;
  total: Fraction;
  unit: YardstickId;
  width: number;
  height: number;
  onPress: () => void;
}) {
  const i18n = useI18n();
  const { t } = i18n;
  const asset = assetById(tile.id);
  const field = fields[asset.field];
  const value = holding.value!;
  const name = t(asset.nameKey);
  const share = shareText(i18n, value, total);
  const gain = holding.gain ? gainSpoken(i18n, holding.gain, holding.gainPercent, unit) : '';
  const label = t('map.tile', {
    name,
    value: unitMoneySpoken(i18n, value, unit),
    share,
    gain: holding.approximate && gain ? `${t('yard.approx')} ${gain}` : gain,
  }).trim();

  // The 2dp gap sits inside each tile's rectangle; outer corners follow the map.
  const half = map.gap / 2;
  const left = tile.x + (tile.x > 0 ? half : 0);
  const top = tile.y + (tile.y > 0 ? half : 0);
  const right = tile.x + tile.w - (tile.x + tile.w < width - 0.5 ? half : 0);
  const bottom = tile.y + tile.h - (tile.y + tile.h < height - 0.5 ? half : 0);
  const small = tile.w < 120 || tile.h < 96;
  // Too narrow for a whole amount: name and share; the value is still read aloud.
  const narrow = tile.w < 100;
  const color = { color: field.text };

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.tile,
        {
          left,
          top,
          width: right - left,
          height: bottom - top,
          backgroundColor: field.fill,
          borderTopLeftRadius: tile.x < 1 && tile.y < 1 ? radius.map : radius.tile,
          borderTopRightRadius:
            tile.x + tile.w > width - 1 && tile.y < 1 ? radius.map : radius.tile,
          borderBottomLeftRadius:
            tile.x < 1 && tile.y + tile.h > height - 1 ? radius.map : radius.tile,
          borderBottomRightRadius:
            tile.x + tile.w > width - 1 && tile.y + tile.h > height - 1 ? radius.map : radius.tile,
        },
        pressed && styles.pressed,
      ]}
    >
      {tile.compact ? (
        <Text variant="caption" style={color} numberOfLines={1} maxFontSizeMultiplier={1.2}>
          {share}
        </Text>
      ) : (
        <>
          <Text variant="label" style={color} numberOfLines={2} maxFontSizeMultiplier={1.3}>
            {name}
          </Text>
          <View style={styles.foot}>
            {narrow ? null : (
              <Text
                variant="figureM"
                style={[color, small && styles.smallFigure]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                maxFontSizeMultiplier={1.2}
              >
                {unitMoney(i18n, value, unit)}
              </Text>
            )}
            <Text variant="caption" style={color} numberOfLines={1} maxFontSizeMultiplier={1.2}>
              {share}
            </Text>
          </View>
        </>
      )}
    </Pressable>
  );
}

function OtherStrip({
  names,
  value,
  share,
  spokenValue,
  onPress,
}: {
  names: string[];
  value: string | null;
  share: string | null;
  spokenValue: string | null;
  onPress: () => void;
}) {
  const { t } = useI18n();
  const field: FieldToken = 'other';
  const color = { color: fields[field].text };
  const list = names.join(', ');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('map.otherA11y', {
        names: list,
        value: spokenValue ? `${spokenValue}, ${share}` : '',
      }).trim()}
      style={({ pressed }) => [
        styles.strip,
        { backgroundColor: fields[field].fill },
        pressed && styles.pressed,
      ]}
    >
      <Text variant="label" style={[color, styles.grow]} numberOfLines={1}>
        {t('map.other')} · {list}
      </Text>
      {value ? (
        <Text variant="label" style={color} numberOfLines={1} tabular>
          {value} · {share}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: map.gap },
  map: { flex: 1, minHeight: 280 - touchTarget, borderRadius: radius.map },
  tile: {
    position: 'absolute',
    padding: space[3],
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  foot: { gap: 0 },
  smallFigure: { fontSize: 15, lineHeight: 19 },
  strip: {
    minHeight: touchTarget,
    borderRadius: radius.map,
    paddingHorizontal: space[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  grow: { flex: 1 },
  pressed: { transform: [{ scale: 0.97 }] },
});
