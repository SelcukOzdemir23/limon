import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useKeyboardVisible } from '@/shared/useKeyboardVisible';
import { Button } from './Button';
import { Text } from './Text';

export type BottomSheetProps = {
  visible: boolean;
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
  /** Replaces the close button, e.g. a primary action with close beside it. */
  footer?: ReactNode;
};

/** Material bottom sheet on tokens: bg ground, scrim behind, back or scrim closes it. */
export function BottomSheet({
  visible,
  title,
  closeLabel,
  onClose,
  children,
  footer,
}: BottomSheetProps) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardVisible();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      // Edge to edge: the sheet reaches the bottom and pads for the system bar itself,
      // so the space under its buttons is the inset, never counted twice.
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={[styles.root, { paddingTop: insets.top + space[3] }]}
        behavior="padding"
        // Only while the keyboard is up: inside an edge-to-edge Modal, Android can report
        // a closed keyboard that still leaves the padding, lifting the sheet off the bottom.
        enabled={keyboard}
      >
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }]}
          onPress={onClose}
          accessible={false}
          importantForAccessibility="no"
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              backgroundColor: c.bg,
              // Over the keyboard the system bar is hidden: no inset to leave.
              paddingBottom: keyboard ? space[3] : insets.bottom + space[4],
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: c.line }]} />
          <Text
            variant={keyboard ? 'title' : 'headline'}
            accessibilityRole="header"
            numberOfLines={1}
          >
            {title}
          </Text>
          <ScrollView
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
            // The indicator would sit on the right-hand chips.
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
          {footer ?? <Button label={closeLabel} variant="tonal" onPress={onClose} />}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  // Never taller than the space between the status bar and the keyboard or bottom edge.
  sheet: {
    maxHeight: '100%',
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: space[5],
    paddingTop: space[3],
    gap: space[3],
  },
  handle: { alignSelf: 'center', width: 32, height: 4, borderRadius: radius.full },
  body: { gap: space[4], paddingBottom: space[2] },
});
