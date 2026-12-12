import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/shared/components/Button';
import { Screen } from '@/shared/components/Screen';
import { Text } from '@/shared/components/Text';
import { UndoSnackbar } from '@/shared/components/UndoSnackbar';
import { useI18n } from '@/shared/i18n';
import { SwipeRow } from '@/shared/components/SwipeRow';
import { radius, space } from '@/shared/theme/tokens';
import { GoalBlock } from '@/features/goals/components/GoalBlock';
import { GoalSheet, type GoalSheetMode } from '@/features/goals/components/GoalSheet';
import { useGoalProgress, useGoals } from '@/features/goals/store';
import { useAdd } from '@/navigation/chrome';

/** Goals tab: goals counted in their own unit (004 spec FR-001). */
export function GoalsScreen() {
  const { t } = useI18n();
  const items = useGoalProgress();
  const lastDeleted = useGoals((s) => s.lastDeleted);
  const [sheet, setSheet] = useState<GoalSheetMode | null>(null);
  // The bar's add button on this tab adds a goal (008 research R3).
  const request = useAdd((s) => s.goalRequest);
  const seen = useRef(request);
  useEffect(() => {
    if (request !== seen.current) {
      seen.current = request;
      setSheet({ kind: 'add' });
    }
  }, [request]);

  return (
    <View style={styles.grow}>
      <Screen contentContainerStyle={styles.list}>
        <Text variant="headline" accessibilityRole="header">
          {t('goals.title')}
        </Text>
        {items.length === 0 ? (
          <View style={styles.empty}>
            <Text>{t('goals.empty')}</Text>
            <Button label={t('goals.addFirst')} onPress={() => setSheet({ kind: 'add' })} />
          </View>
        ) : (
          items.map(({ goal, progress }) => {
            const edit = () => setSheet({ kind: 'edit', goal });
            const remove = async () => {
              await useGoals.getState().remove(goal.id);
              return true;
            };
            return (
              <SwipeRow
                key={goal.id}
                radius={radius.row}
                editLabel={t('swipe.edit')}
                deleteLabel={t('swipe.delete')}
                onEdit={edit}
                onDelete={remove}
              >
                <GoalBlock
                  goal={goal}
                  progress={progress}
                  onPress={edit}
                  onDelete={() => void remove()}
                />
              </SwipeRow>
            );
          })
        )}
      </Screen>
      <GoalSheet mode={sheet} onClose={() => setSheet(null)} />
      <UndoSnackbar
        token={lastDeleted}
        message={t('goal.deleted')}
        onUndo={() => void useGoals.getState().undo()}
        onExpire={() => useGoals.getState().dropUndo()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  empty: { gap: space[5] },
  // Stacked rows, 12dp apart (DESIGN.md goal row).
  list: { gap: space[3] },
});
