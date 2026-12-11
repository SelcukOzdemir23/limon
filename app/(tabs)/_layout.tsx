import { forwardRef } from 'react';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glyph, type GlyphName } from '@/shared/components/Glyph';
import { Text } from '@/shared/components/Text';
import { useI18n, type MessageKey } from '@/shared/i18n';
import { radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

type TabButtonProps = TabTriggerSlotProps & { glyph: GlyphName; label: string };

/** Material 3 navigation item: glyph in a tint pill when selected, label always shown. */
const TabButton = forwardRef<View, TabButtonProps>(function TabButton(
  { glyph, label, isFocused, ...props },
  ref,
) {
  const { c } = useTheme();
  return (
    <Pressable
      ref={ref}
      {...(props as PressableProps)}
      accessibilityRole="tab"
      accessibilityState={{ selected: !!isFocused }}
      accessibilityLabel={label}
      style={styles.item}
    >
      <View style={[styles.indicator, { backgroundColor: isFocused ? c.tint : 'transparent' }]}>
        <Glyph name={glyph} color={isFocused ? c.ink : c.inkDim} />
      </View>
      <Text
        variant="caption"
        color={isFocused ? 'ink' : 'inkDim'}
        numberOfLines={1}
        maxFontSizeMultiplier={1.5}
      >
        {label}
      </Text>
    </Pressable>
  );
});

const TABS: {
  name: string;
  href: '/' | '/goals' | '/settings';
  glyph: GlyphName;
  label: MessageKey;
}[] = [
  { name: 'index', href: '/', glyph: 'overview', label: 'tabs.overview' },
  { name: 'goals', href: '/goals', glyph: 'goals', label: 'tabs.goals' },
  { name: 'settings', href: '/settings', glyph: 'settings', label: 'tabs.settings' },
];

export default function TabsLayout() {
  const { t } = useI18n();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs>
      <TabSlot />
      {/* TabList must stay a direct child of Tabs, or the router finds no screens. */}
      <TabList
        style={[
          styles.bar,
          {
            backgroundColor: c.surface,
            borderTopColor: c.line,
            paddingBottom: insets.bottom + space[2],
          },
        ]}
      >
        {TABS.map((tab) => (
          <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
            <TabButton glyph={tab.glyph} label={t(tab.label)} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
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
