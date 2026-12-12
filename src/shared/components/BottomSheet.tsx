import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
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

/** Material bottom sheet on tokens: surface ground, scrim behind, back or scrim closes it. */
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
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView style={styles.root} behavior="padding">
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
            { backgroundColor: c.surface, paddingBottom: insets.bottom + space[5] },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: c.line }]} />
          <Text variant="headline" accessibilityRole="header">
            {title}
          </Text>
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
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
  sheet: {
    maxHeight: '85%',
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: space[5],
    paddingTop: space[3],
    gap: space[4],
  },
  handle: { alignSelf: 'center', width: 32, height: 4, borderRadius: radius.full },
  body: { gap: space[5], paddingBottom: space[2] },
});
