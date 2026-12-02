import React from 'react';
import { View, Pressable, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { GlassSurface } from '../GlassSurface';
import { tokens } from '@studentos/design-tokens';
import { useTheme } from '../providers/ThemeProvider';
import { Home, Calendar, Bot, BookOpen, FileText, type LucideIcon } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

export interface TabConfig {
  name: string;
  label: string;
  icon: LucideIcon;
  /** Icon shown while the tab is active. Defaults to `icon`. */
  activeIcon?: LucideIcon;
  /** Show a dot badge on this tab */
  badge?: boolean;
}

export interface GlassTabBarProps {
  /** Tabs to render. Defaults to the 5-tab StudentOS nav. */
  tabs?: TabConfig[];
  activeTab: string;
  onTabChange: (name: string) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const TABS: TabConfig[] = [
  { name: 'home', label: 'Home', icon: Home },
  { name: 'calendar', label: 'Calendar', icon: Calendar },
  { name: 'ai', label: 'AI Hub', icon: Bot },
  { name: 'study', label: 'Study', icon: BookOpen },
  { name: 'notes', label: 'Notes', icon: FileText },
];

const H_PADDING = tokens.space[2];

export const GlassTabBar = ({
  tabs = TABS,
  activeTab,
  onTabChange,
  style,
  testID,
}: GlassTabBarProps) => {
  const { accentStart, tokens } = useTheme();
  // Width of one tab, and where the pill should sit. Both start unmeasured.
  const tabWidth = useSharedValue(0);
  const indicatorX = useSharedValue(0);

  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.name === activeTab)
  );

  // Keep the pill in sync when activeTab changes externally (deep link, etc).
  const measure = (e: { nativeEvent: { layout: { width: number } } }): void => {
    const width = e.nativeEvent.layout.width;
    if (width > 0 && tabWidth.value === 0) {
      tabWidth.value = width;
      indicatorX.value = activeIndex * width;
    }
  };

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: tabWidth.value,
    opacity: tabWidth.value > 0 ? 1 : 0,
  }));

  const handleTabPress = (name: string, index: number, progress: SharedValue<number>): void => {
    if (name === activeTab) return;
    void Haptics.selectionAsync();
    progress.value = withSpring(index * tabWidth.value, tokens.motion.spring.snappy);
    onTabChange(name);
  };

  return (
    <GlassSurface
      tier="navigation"
      style={[
        {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: tokens.zIndex.nav,
        },
        style,
      ]}
      testID={testID}
    >
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: H_PADDING,
          paddingTop: tokens.space[2],
          paddingBottom: tokens.space[1],
        }}
      >
        {/* Glow halo behind the active pill — the reference's luminous nav */}
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              left: H_PADDING,
              top: tokens.space[2] - 3,
              bottom: tokens.space[2] - 3,
              borderRadius: tokens.radius.pill,
              backgroundColor: accentStart,
              opacity: 0.35,
              transform: [{ scaleY: 1.18 }],
            },
            indicatorStyle,
          ]}
        />
        {/* Active pill, sitting behind the tab row */}
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              left: H_PADDING,
              top: tokens.space[2],
              bottom: tokens.space[2],
              borderRadius: tokens.radius.pill,
              backgroundColor: accentStart,
            },
            indicatorStyle,
          ]}
        />

        {tabs.map((tab, index) => {
          const isActive = tab.name === activeTab;
          const Icon = isActive ? (tab.activeIcon ?? tab.icon) : tab.icon;
          const color = isActive ? tokens.text.onAccent : tokens.text.tertiary;

          return (
            <Pressable
              key={tab.name}
              onPress={() => handleTabPress(tab.name, index, indicatorX)}
              onLayout={measure}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
              testID={`tab-${tab.name}`}
              style={{
                flex: 1,
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                paddingVertical: tokens.space[2] - 2,
                paddingHorizontal: tokens.space[1],
                borderRadius: tokens.radius.pill,
                minWidth: 52,
              }}
            >
              <Icon size={20} color={color} strokeWidth={isActive ? 2.4 : 1.9} />
              <Text
                style={{
                  fontSize: 9.5,
                  fontWeight: isActive ? '600' : '500',
                  color,
                }}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
              {tab.badge && (
                <View
                  style={{
                    position: 'absolute',
                    top: tokens.space[1],
                    right: tokens.space[1],
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: tokens.accent.error,
                    borderWidth: StyleSheet.hairlineWidth,
                    borderColor: tokens.glass.border,
                  }}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </GlassSurface>
  );
};

GlassTabBar.displayName = 'GlassTabBar';
