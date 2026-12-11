import { Pressable, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glyph, type GlyphName } from '@/shared/components/Glyph';
import { Text } from '@/shared/components/Text';
import { useI18n, type MessageKey } from '@/shared/i18n';
import { radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { GoalsScreen } from '@/screens/GoalsScreen';
import { OverviewScreen } from '@/screens/OverviewScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import type { TabParamList } from './types';

const ITEMS: Record<keyof TabParamList, { glyph: GlyphName; label: MessageKey }> = {
  Overview: { glyph: 'overview', label: 'tabs.overview' },
  Goals: { glyph: 'goals', label: 'tabs.goals' },
  Settings: { glyph: 'settings', label: 'tabs.settings' },
};

/** Material 3 navigation bar: glyph in a tint pill when selected, label always shown. */
function TabBar({ state, navigation }: BottomTabBarProps) {
  const { t } = useI18n();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          backgroundColor: c.surface,
          borderTopColor: c.line,
          paddingBottom: insets.bottom + space[2],
        },
      ]}
    >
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
            style={styles.item}
          >
            <View style={[styles.indicator, { backgroundColor: focused ? c.tint : 'transparent' }]}>
              <Glyph name={item.glyph} color={focused ? c.ink : c.inkDim} />
            </View>
            <Text
              variant="caption"
              color={focused ? 'ink' : 'inkDim'}
              numberOfLines={1}
              maxFontSizeMultiplier={1.5}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const Tab = createBottomTabNavigator<TabParamList>();

export function Tabs() {
  const { c } = useTheme();
  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.bg } }}
    >
      <Tab.Screen name="Overview" component={OverviewScreen} />
      <Tab.Screen name="Goals" component={GoalsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

const INDICATOR_HEIGHT = 32;

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: space[3],
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1],
    minHeight: touchTarget + space[4],
  },
  indicator: {
    width: 56,
    height: INDICATOR_HEIGHT,
    borderRadius: Math.min(radius.full, INDICATOR_HEIGHT / 2),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
