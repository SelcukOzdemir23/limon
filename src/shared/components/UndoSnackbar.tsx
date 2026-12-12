import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useLedger } from '../store';

/** How long undo is offered after a delete (FR-013 asks for at least 5 s; research R6). */
export const UNDO_MS = 6000;

/** "Transaction deleted. Undo" while the last delete can be undone; leaving the screen ends it. */
export function UndoSnackbar() {
  const { c } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const lastDeleted = useLedger((s) => s.lastDeleted);

  useEffect(() => {
    if (!lastDeleted) return;
    const id = setTimeout(() => useLedger.getState().dropUndo(), UNDO_MS);
    return () => clearTimeout(id);
  }, [lastDeleted]);

  useEffect(() => () => useLedger.getState().dropUndo(), []);

  if (!lastDeleted) return null;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.bar, { backgroundColor: c.ink, bottom: insets.bottom + space[4] }]}
    >
      <Text color="bg" style={styles.text}>
        {t('undo.deleted')}
      </Text>
      <Pressable
        onPress={() => void useLedger.getState().undo()}
        accessibilityRole="button"
        accessibilityLabel={t('undo.action')}
        style={styles.action}
      >
        <Text variant="label" color="bg">
          {t('undo.action')}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: space[4],
    right: space[4],
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: space[4],
    borderRadius: radius.input,
  },
  text: { flex: 1, paddingVertical: space[3] },
  action: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    paddingHorizontal: space[4],
    alignItems: 'center',
    justifyContent: 'center',
  },
});
