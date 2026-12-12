import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/shared/theme/useTheme';

/**
 * The app draws under a transparent status bar; this `bg` strip over the content keeps
 * scrolled text from running under the clock and icons. Place it last in a full-screen
 * container so it sits on top.
 */
export function StatusBarScrim() {
  const { c } = useTheme();
  const { top } = useSafeAreaInsets();
  return (
    <View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.scrim, { height: top, backgroundColor: c.bg }]}
    />
  );
}

const styles = StyleSheet.create({
  scrim: { position: 'absolute', top: 0, left: 0, right: 0 },
});
