import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glyph, type GlyphName } from '@/shared/components/Glyph';
import { Text } from '@/shared/components/Text';
import { useI18n, type MessageKey } from '@/shared/i18n';
import { motion, radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useReduceMotion } from '@/shared/useReduceMotion';
import { TransactionSheet } from '@/features/ledger/components/TransactionSheet';
import { GoalsScreen } from '@/screens/GoalsScreen';
import { OverviewScreen } from '@/screens/OverviewScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { BarInset, useAdd } from './chrome';
import type { TabParamList } from './types';

const ITEMS: Record<keyof TabParamList, { glyph: GlyphName; label: MessageKey }> = {
  Overview: { glyph: 'overview', label: 'tabs.overview' },
  Goals: { glyph: 'goals', label: 'tabs.goals' },
  Settings: { glyph: 'settings', label: 'tabs.settings' },
};

const BAR_HEIGHT = 56;
const BAR_MARGIN = space[3];
const ADD_SIZE = 44;
const PILL = 40;

/**
 * DESIGN.md navigation bar: a floating translucent pill. Destinations are glyphs; the
 * selected one opens into a tint pill with its label. The lemon add button sits at the
 * right end and adds a goal on Goals, a transaction elsewhere.
 */
function TabBar({ state, navigation }: BottomTabBarProps) {
  const { t } = useI18n();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name as keyof TabParamList;
  const onGoals = current === 'Goals';
  const addLabel = t(onGoals ? 'goals.add' : 'overview.add');
  const add = () => (onGoals ? useAdd.getState().addGoal() : useAdd.getState().addTransaction());

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + BAR_MARGIN }]}>
      <View
        style={[
          styles.bar,
          // 90% opaque ground, no blur (DESIGN.md §9).
          { backgroundColor: `${c.bg}E6`, borderColor: c.line },
        ]}
      >
        <View accessibilityRole="tablist" style={styles.tabs}>
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            const item = ITEMS[route.name as keyof TabParamList];
            const label = t(item.label);
            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
            };
            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={label}
                style={styles.target}
              >
                {focused ? (
                  <SelectedPill glyph={item.glyph} label={label} />
                ) : (
                  <View style={styles.pill}>
                    <Glyph name={item.glyph} color={c.inkDim} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
        <Pressable
          onPress={add}
          accessibilityRole="button"
          accessibilityLabel={addLabel}
          hitSlop={(touchTarget - ADD_SIZE) / 2}
          style={({ pressed }) => [
            styles.add,
            { backgroundColor: c.lemon },
            pressed && styles.pressed,
          ]}
        >
          <Glyph name="add" color={c.onLemon} />
        </Pressable>
      </View>
    </View>
  );
}

/** The selected destination: a tint pill with glyph and label, faded in (`standard`). */
function SelectedPill({ glyph, label }: { glyph: GlyphName; label: string }) {
  const { c } = useTheme();
  const reduce = useReduceMotion();
  const opacity = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) return opacity.setValue(1);
    Animated.timing(opacity, {
      toValue: 1,
      duration: motion.standard,
      useNativeDriver: true,
    }).start();
  }, [opacity, reduce]);
  return (
    <Animated.View
      style={[styles.pill, { backgroundColor: c.tint, paddingHorizontal: space[4], opacity }]}
    >
      <Glyph name={glyph} color={c.ink} />
      <Text variant="label" numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </Animated.View>
  );
}

const Tab = createBottomTabNavigator<TabParamList>();

export function Tabs() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const transaction = useAdd((s) => s.transaction);
  const inset = insets.bottom + BAR_MARGIN + BAR_HEIGHT + space[3];
  return (
    <BarInset.Provider value={inset}>
      <Tab.Navigator
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.bg } }}
      >
        <Tab.Screen name="Overview" component={OverviewScreen} />
        <Tab.Screen name="Goals" component={GoalsScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
      <TransactionSheet mode={transaction} onClose={() => useAdd.getState().closeTransaction()} />
    </BarInset.Provider>
  );
}

const styles = StyleSheet.create({
  // Out of the layout flow, so screens run under it (Guardrail 6: they pad for it).
  wrap: { position: 'absolute', left: space[4], right: space[4], zIndex: 10 },
  bar: {
    height: BAR_HEIGHT,
    borderRadius: radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: space[2],
    paddingRight: space[2] + 4,
  },
  tabs: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  target: { minWidth: touchTarget, minHeight: touchTarget, justifyContent: 'center' },
  pill: {
    height: PILL,
    minWidth: touchTarget,
    borderRadius: PILL / 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
  },
  add: {
    width: ADD_SIZE,
    height: ADD_SIZE,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: space[2],
  },
  pressed: { transform: [{ scale: 0.97 }] },
});
