import { Pressable, StyleSheet, View } from 'react-native';
import { Glyph } from '@/shared/components/Glyph';
import { Text } from '@/shared/components/Text';
import { useI18n, type MessageKey } from '@/shared/i18n';
import { fields, radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { ASSETS, type AssetId } from '../assets';

/**
 * DESIGN.md asset chips: a 4×2 grid of 48dp chips in the assets' field colours. The
 * selected one carries a 2dp ink ring and a check glyph, so it is not told by colour
 * alone (008 FR-002).
 */
export function AssetChips({
  value,
  onChange,
  label,
}: {
  value: AssetId;
  onChange: (asset: AssetId) => void;
  label: string;
}) {
  const { t } = useI18n();
  const { c } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.grid}>
      {ASSETS.map((a) => {
        const selected = a.id === value;
        const field = fields[a.field];
        return (
          <Pressable
            key={a.id}
            onPress={() => onChange(a.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={t(a.nameKey)}
            style={({ pressed }) => [
              styles.ring,
              { borderColor: selected ? c.ink : 'transparent' },
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.chip, { backgroundColor: field.fill }]}>
              {selected ? <Glyph name="check" color={field.text} size={14} /> : null}
              <Text
                variant="label"
                style={[styles.text, { color: field.text }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                maxFontSizeMultiplier={1.3}
              >
                {t(`chip.${a.id}` as MessageKey)}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[1], columnGap: space[1] },
  ring: {
    // Four to a row: a quarter of the width less the gaps.
    width: '23%',
    flexGrow: 1,
    borderWidth: 2,
    borderRadius: radius.full,
    padding: 2,
  },
  chip: {
    minHeight: touchTarget - 8,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[2],
    gap: 2,
  },
  text: { flexShrink: 1 },
  pressed: { transform: [{ scale: 0.97 }] },
});
