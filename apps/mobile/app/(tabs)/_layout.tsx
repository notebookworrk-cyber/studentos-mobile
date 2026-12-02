import { useCallback, useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { Tabs, usePathname, useRouter, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Home, CalendarDays, Sparkles, GraduationCap, StickyNote } from 'lucide-react-native';
import { GlassTabBar, tokens, type TabConfig } from '@studentos/ui-components';

const TABS: TabConfig[] = [
  { name: 'index', label: 'Home', icon: Home },
  { name: 'calendar', label: 'Calendar', icon: CalendarDays },
  { name: 'ai', label: 'AI', icon: Sparkles },
  { name: 'study', label: 'Study', icon: GraduationCap },
  { name: 'notes', label: 'Notes', icon: StickyNote },
];

const TAB_ROUTES: Record<string, Href> = {
  index: '/',
  calendar: '/calendar',
  ai: '/ai',
  study: '/study',
  notes: '/notes',
};

// Route order defines swipe direction: left swipe advances, right goes back.
const TAB_ORDER = ['index', 'calendar', 'ai', 'study', 'notes'] as const;

const SWIPE_ACTIVATION_PX = 24;
const SWIPE_COMMIT_PX = 48;
const ENTER_SLIDE_PX = 28;

export default function TabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  // "/" is the Home tab; everything else maps straight to its route name.
  const activeTab = pathname === '/' ? 'index' : pathname.replace(/^\//, '');
  const activeIndex = Math.max(0, TAB_ORDER.indexOf(activeTab as (typeof TAB_ORDER)[number]));

  // Shared copy of the active index so the pan worklet reads current state.
  const activeIndexSV = useSharedValue(activeIndex);
  useEffect(() => {
    activeIndexSV.value = activeIndex;
  }, [activeIndex, activeIndexSV]);

  // Enter transition: when the tab changes (by press or swipe), slide the
  // scene container in from the direction of travel with a soft fade.
  const enterX = useSharedValue(0);
  const prevIndex = useRef(activeIndex);

  useEffect(() => {
    if (activeIndex === prevIndex.current) return;
    const dir = activeIndex > prevIndex.current ? 1 : -1;
    prevIndex.current = activeIndex;
    enterX.value = dir * ENTER_SLIDE_PX;
    enterX.value = withSpring(0, tokens.motion.spring.gentle);
  }, [activeIndex, enterX]);

  const sceneTransition = useAnimatedStyle(() => ({
    transform: [{ translateX: enterX.value }],
    opacity: interpolate(enterX.value, [-ENTER_SLIDE_PX, 0, ENTER_SLIDE_PX], [0.55, 1, 0.55]),
  }));

  const switchTab = useCallback(
    (index: number) => {
      const name = TAB_ORDER[index];
      if (!name) return;
      router.navigate(TAB_ROUTES[name] ?? '/');
    },
    [router],
  );

  // Horizontal swipe anywhere on the scene moves between tabs. It fails on
  // any vertical movement first so scrolling always wins, and the TimeCard's
  // inner mode-swipe pan (18px activation) takes precedence over this one.
  const swipePan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-SWIPE_ACTIVATION_PX, SWIPE_ACTIVATION_PX])
        .failOffsetY([-SWIPE_ACTIVATION_PX, SWIPE_ACTIVATION_PX])
        .onEnd((e) => {
          'worklet';
          if (Math.abs(e.translationX) < SWIPE_COMMIT_PX) return;
          if (Math.abs(e.velocityX) < 200 && Math.abs(e.translationX) < 80) return;
          const dir = e.translationX < 0 ? 1 : -1;
          const target = activeIndexSV.value + dir;
          if (target >= 0 && target < TAB_ORDER.length) runOnJS(switchTab)(target);
        }),
    [activeIndexSV, switchTab],
  );

  return (
    <View style={styles.root}>
      <GestureDetector gesture={swipePan}>
        <Animated.View style={[styles.scene, sceneTransition]}>
          <Tabs screenOptions={{ headerShown: false, sceneStyle: styles.transparent }} tabBar={() => null}>
            <Tabs.Screen name="index" options={{ title: 'Home' }} />
            <Tabs.Screen name="calendar" />
            <Tabs.Screen name="ai" />
            <Tabs.Screen name="study" />
            <Tabs.Screen name="notes" />
          </Tabs>
        </Animated.View>
      </GestureDetector>

      <GlassTabBar
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={(name) => switchTab(Math.max(0, TAB_ORDER.indexOf(name as (typeof TAB_ORDER)[number])))}
        style={{ paddingBottom: Math.max(insets.bottom, tokens.space[2]) }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scene: { flex: 1 },
  transparent: { backgroundColor: 'transparent' },
});
