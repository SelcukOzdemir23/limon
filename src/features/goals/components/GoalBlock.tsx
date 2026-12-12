import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { fields, radius, space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { assetById } from '@/features/prices/assets';
import { formatQuantity } from '@/features/ledger/format';
import { amountText, captionText, monthText, spokenText } from '../text';
import type { Goal, GoalProgress } from '../types';

const TRACK = 8; // DESIGN.md goal row: 8dp progress track

/**
 * DESIGN.md goal row: name and held / target in the asset's own unit on one line, a
 * track in the asset's field colour, one caption (004 FR-004, FR-005; 008 FR-011).
 * Read as one sentence (004 FR-011).
 */
export function GoalBlock({
  goal,
  progress,
  onPress,
  onDelete,
}: {
  goal: Goal;
  progress: GoalProgress;
  onPress: () => void;
  /** The screen-reader alternative to swiping left (007 FR-005). */
  onDelete?: () => void;
}) {
  const i18n = useI18n();
  const { c, scheme } = useTheme();
  const field = assetById(goal.asset).field;
  const outline = scheme === 'light' && field === 'goldCoin' && progress.fill > 0;
  const decimals = assetById(goal.asset).quantityDecimals;
  const held = formatQuantity(progress.held, decimals, i18n.locale);
  const target = amountText(i18n, goal.asset, progress.target);
  const month = goal.targetMonth
    ? i18n.t('goal.month', { month: monthText(i18n, goal.targetMonth) })
    : null;
  const spoken = spokenText(i18n, goal.name, goal.asset, progress);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={month ? `${spoken} ${month}.` : spoken}
      accessibilityHint={i18n.t('goal.editHint')}
      accessibilityActions={
        onDelete
          ? [{ name: 'activate' }, { name: 'delete', label: i18n.t('swipe.delete') }]
          : undefined
      }
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'delete') onDelete?.();
        else if (e.nativeEvent.actionName === 'activate') onPress();
      }}
      style={({ pressed }) => [
        styles.block,
        { backgroundColor: c.tint },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.head}>
        <Text variant="title" numberOfLines={2} style={styles.name}>
          {goal.name}
        </Text>
        <Text numberOfLines={1} style={styles.figure}>
          <Text variant="figureL">{held}</Text>
          <Text variant="label" color="inkDim">
            {' '}
            / {target}
          </Text>
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: c.bg }]}>
        <View
          style={[
            styles.fill,
            {
              backgroundColor: fields[field].fill,
              width: `${progress.fill * 100}%`,
            },
            // Light coin gold is under 3:1 on white: outline it (DESIGN.md §2).
            outline && { borderWidth: 1, borderColor: c.inkDim },
          ]}
        />
      </View>
      <View style={styles.foot}>
        <Text variant="caption" color="inkDim" style={styles.name}>
          {captionText(i18n, goal.asset, progress)}
        </Text>
        {month ? (
          <Text variant="caption" color="inkDim">
            {month}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  block: {
    borderRadius: radius.row,
    paddingHorizontal: space[4],
    paddingVertical: space[3] + 2,
    gap: space[2],
  },
  head: { flexDirection: 'row', alignItems: 'baseline', gap: space[3] },
  name: { flex: 1 },
  figure: { flexShrink: 0, maxWidth: '60%' },
  track: { height: TRACK, borderRadius: radius.full, overflow: 'hidden' },
  fill: { height: TRACK, borderRadius: radius.full },
  foot: { flexDirection: 'row', gap: space[3] },
  pressed: { transform: [{ scale: 0.97 }] },
});
