import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { radius, space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { assetById } from '@/features/prices/assets';
import { captionText, figureText, monthText, spokenText } from '../text';
import type { Goal, GoalProgress } from '../types';

const TRACK = 8; // DESIGN.md goal block: 8dp progress track

/**
 * DESIGN.md goal block: name, held / target in the asset's own unit, a track filled with
 * the asset's color, one caption (FR-004, FR-005). Read as one sentence (FR-011).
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
  const { c } = useTheme();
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
      style={[styles.block, { backgroundColor: c.surface }]}
    >
      <Text variant="title" numberOfLines={2}>
        {goal.name}
      </Text>
      <Text variant="figureL" numberOfLines={1} adjustsFontSizeToFit>
        {figureText(i18n, goal.asset, progress)}
      </Text>
      <View style={[styles.track, { backgroundColor: c.tint }]}>
        <View
          style={[
            styles.fill,
            { backgroundColor: c[assetById(goal.asset).color], width: `${progress.fill * 100}%` },
          ]}
        />
      </View>
      <Text variant="caption" color="inkDim">
        {captionText(i18n, goal.asset, progress)}
      </Text>
      {month ? (
        <Text variant="caption" color="inkDim">
          {month}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  block: { borderRadius: radius.block, padding: space[5], gap: space[2] },
  track: { height: TRACK, borderRadius: radius.full, overflow: 'hidden', marginVertical: space[1] },
  fill: { height: TRACK, borderRadius: radius.full },
});
