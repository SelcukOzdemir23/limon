import { StyleSheet, View } from 'react-native';
import { Glyph } from '@/shared/components/Glyph';
import { Text } from '@/shared/components/Text';
import { useI18n, type I18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { formatPercent } from '@/features/ledger/format';
import { frac, sign, type Fraction } from '@/features/ledger/fraction';
import type { Contrast } from '../contrast';
import type { YardstickId } from '../units';

const abs = (f: Fraction): Fraction => frac(f.n < 0n ? -f.n : f.n, f.d);

function part(i18n: I18n, unit: YardstickId, percent: Fraction): string {
  return i18n.t('contrast.part', {
    at: i18n.t(`yard.${unit}.at`),
    dir: i18n.t(sign(percent) > 0 ? 'contrast.up' : 'contrast.down'),
    pct: formatPercent(abs(percent), i18n.locale),
  });
}

/**
 * DESIGN.md yardstick contrast line: "TL'de %41 arttı, gram altında %3 azaldı.", each
 * half with its glyph and direction color (spec FR-014).
 */
export function ContrastLine({ contrast, unit }: { contrast: Contrast; unit: YardstickId }) {
  const { c } = useTheme();
  const i18n = useI18n();
  const halves = [
    { percent: contrast.lira, text: part(i18n, 'TRY', contrast.lira) },
    { percent: contrast.unit, text: part(i18n, unit, contrast.unit) },
  ];
  const first = halves[0]?.text ?? '';
  halves[0] = { percent: contrast.lira, text: first.charAt(0).toUpperCase() + first.slice(1) };
  const sentence = `${halves[0].text}, ${halves[1]?.text ?? ''}.`;

  return (
    <View
      style={styles.line}
      accessible
      accessibilityLabel={i18n.t('contrast.a11y', { text: sentence })}
    >
      {halves.map((h, i) => {
        const up = sign(h.percent) > 0;
        return (
          <View key={i} style={styles.half}>
            <Glyph name={up ? 'up' : 'down'} color={up ? c.gain : c.loss} size={14} />
            <Text color={up ? 'gain' : 'loss'}>{i === 0 ? `${h.text},` : `${h.text}.`}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space[2], rowGap: space[1] },
  half: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
});
