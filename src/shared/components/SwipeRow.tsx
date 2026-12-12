import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, PanResponder, StyleSheet, View } from 'react-native';
import { motion, space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { isHorizontal, swipeOutcome } from '@/shared/swipe';
import { Text } from './Text';

/** The system reduce-motion setting (DESIGN.md §7). */
function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

/**
 * A row that follows a horizontal drag (007 FR-001): left deletes, right edits, past
 * the threshold of swipe.ts. What release will do shows behind the row as it moves.
 * `onDelete` resolves false when the delete was refused, and the row comes back.
 * Screen readers get the same actions on the row itself (FR-005), not from here.
 */
export function SwipeRow({
  children,
  onEdit,
  onDelete,
  editLabel,
  deleteLabel,
  radius = 0,
  opaque = false,
}: {
  children: ReactNode;
  onEdit: () => void;
  onDelete: () => Promise<boolean>;
  editLabel: string;
  deleteLabel: string;
  /** Corner radius of the row, so what shows behind it has the same shape. */
  radius?: number;
  /** Rows without their own background get `bg`, so the labels stay behind them. */
  opaque?: boolean;
}) {
  const { c } = useTheme();
  const reduce = useReduceMotion();
  const x = useRef(new Animated.Value(0)).current;
  const width = useRef(0);
  const handlers = useRef({ onEdit, onDelete, reduce });
  handlers.current = { onEdit, onDelete, reduce };

  const responder = useMemo(() => {
    const to = (value: number, done?: () => void) => {
      if (handlers.current.reduce) {
        x.setValue(value);
        done?.();
        return;
      }
      Animated.timing(x, { toValue: value, duration: motion.quick, useNativeDriver: true }).start(
        () => done?.(),
      );
    };
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => isHorizontal(g.dx, g.dy),
      // Once a row is moving, the list does not take the gesture back (FR-004).
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => x.setValue(g.dx),
      onPanResponderRelease: (_, g) => {
        const outcome = swipeOutcome(g.dx, width.current);
        if (outcome === 'delete') {
          to(-width.current, () => {
            void handlers.current.onDelete().then((deleted) => {
              if (!deleted) to(0);
            });
          });
        } else {
          to(0);
          if (outcome === 'edit') handlers.current.onEdit();
        }
      },
      onPanResponderTerminate: () => to(0),
    });
  }, [x]);

  const editOpacity = x.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const deleteOpacity = x.interpolate({
    inputRange: [-1, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View onLayout={(e) => (width.current = e.nativeEvent.layout.width)}>
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.behind,
          { backgroundColor: c.tint, borderRadius: radius },
        ]}
        importantForAccessibility="no-hide-descendants"
      >
        <Animated.View style={{ opacity: editOpacity }}>
          <Text variant="label">{editLabel}</Text>
        </Animated.View>
        <Animated.View style={{ opacity: deleteOpacity }}>
          <Text variant="label" color="loss">
            {deleteLabel}
          </Text>
        </Animated.View>
      </View>
      <Animated.View
        style={[
          { transform: [{ translateX: x }], borderRadius: radius },
          opaque && { backgroundColor: c.bg },
        ]}
        {...responder.panHandlers}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  behind: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space[5],
  },
});
