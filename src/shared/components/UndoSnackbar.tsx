import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '@/shared/i18n';
import { radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { Text } from './Text';

/** How long undo is offered after a delete (002 FR-013 asks for at least 5 s; research R6). */
export const UNDO_MS = 6000;

/**
 * "Transaction deleted. Undo" while the last delete can be undone (002 research R6,
 * 004 research R4). `token` is the deleted item: the offer lasts UNDO_MS from each new
 * one, and leaving the screen ends it. Without `onUndo` it is a plain notice for the same
 * time, e.g. why a swipe-delete was refused (007 FR-003).
 */
export function UndoSnackbar({
  token,
  message,
  onUndo,
  onExpire,
}: {
  token: object | null;
  message: string;
  onUndo?: () => void;
  onExpire: () => void;
}) {
  const { c } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const expire = useRef(onExpire);
  expire.current = onExpire;

  useEffect(() => {
    if (!token) return;
    const id = setTimeout(() => expire.current(), UNDO_MS);
    return () => clearTimeout(id);
  }, [token]);

  useEffect(() => () => expire.current(), []);

  if (!token) return null;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.bar, { backgroundColor: c.ink, bottom: insets.bottom + space[4] }]}
    >
      <Text color="bg" style={styles.text}>
        {message}
      </Text>
      {onUndo ? (
        <Pressable
          onPress={onUndo}
          accessibilityRole="button"
          accessibilityLabel={t('undo.action')}
          style={styles.action}
        >
          <Text variant="label" color="bg">
            {t('undo.action')}
          </Text>
        </Pressable>
      ) : null}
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
  text: { flex: 1, paddingVertical: space[3], paddingRight: space[4] },
  action: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    paddingHorizontal: space[4],
    alignItems: 'center',
    justifyContent: 'center',
  },
});
