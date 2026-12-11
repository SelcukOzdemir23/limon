import { Pressable, StyleSheet } from 'react-native';
import { Glyph } from '@/shared/components/Glyph';
import { Text } from '@/shared/components/Text';
import { formatAge, formatStamp, useI18n } from '@/shared/i18n';
import { space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { ageOf, isStale } from '../freshness';
import { sourceById } from '../sources';
import type { Quote } from '../types';

type Props = { quotes: readonly Quote[]; offline: boolean; now: number; onPress: () => void };

/** "Truncgil · 14:32", or "○ 3 h ago · offline" when prices are old (DESIGN.md §5). */
export function SourceStamp({ quotes, offline, now, onPress }: Props) {
  const { c } = useTheme();
  const { t, locale } = useI18n();
  if (quotes.length === 0) return null;

  const names = [...new Set(quotes.map((q) => sourceById(q.source).name))].join(', ');
  const latest = Math.max(...quotes.map((q) => q.fetchedAt));
  const oldest = Math.min(...quotes.map((q) => q.fetchedAt));
  const stale = isStale(oldest, now);
  const time = stale ? formatAge(locale, ageOf(oldest, now)) : formatStamp(locale, latest, now);
  const text = [names, time, offline ? t('stamp.offline') : null].filter(Boolean).join(' · ');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('stamp.a11y', {
        sources: names,
        time: offline ? `${time}, ${t('stamp.offline')}` : time,
      })}
      style={styles.stamp}
    >
      {stale || offline ? <Glyph name="ring" color={c.inkDim} size={12} /> : null}
      <Text variant="caption" color="inkDim">
        {text}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stamp: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    minHeight: touchTarget,
  },
});
