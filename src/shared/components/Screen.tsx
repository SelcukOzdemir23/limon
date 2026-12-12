import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useBarInset } from '@/navigation/chrome';
import { StatusBarScrim } from './StatusBarScrim';

/**
 * A scrolling screen on `bg` with the DESIGN.md side padding; nothing scrolls under the
 * status bar, and the end clears the floating bar or the add pill.
 */
export function Screen({
  children,
  contentContainerStyle,
  ...rest
}: ScrollViewProps & { children: ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  // Under the floating bar the last row must still end above it (Guardrail 6).
  const bar = useBarInset();
  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + space[6],
            paddingBottom: bar ? bar + space[2] : insets.bottom + touchTarget + space[4] + space[5],
          },
          contentContainerStyle,
        ]}
        {...rest}
      >
        {children}
      </ScrollView>
      <StatusBarScrim />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: space[5], gap: space[6] },
});
