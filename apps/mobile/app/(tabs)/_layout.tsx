import { View, StyleSheet } from 'react-native';
import { Tabs, usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, CalendarDays, Sparkles, GraduationCap, StickyNote } from 'lucide-react-native';
import { GlassTabBar, tokens, type TabConfig } from '@studentos/ui-components';

const TABS: TabConfig[] = [
  { name: 'index', label: 'Home', icon: Home },
  { name: 'calendar', label: 'Calendar', icon: CalendarDays },
  { name: 'ai', label: 'AI', icon: Sparkles },
  { name: 'study', label: 'Study', icon: GraduationCap },
  { name: 'notes', label: 'Notes', icon: StickyNote },
];

export default function TabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  // "/" is the Home tab; everything else maps straight to its route name.
  const activeTab = pathname === '/' ? 'index' : pathname.replace(/^\//, '');

  return (
    <View style={styles.root}>
      <Tabs screenOptions={{ headerShown: false, sceneStyle: styles.scene }} tabBar={() => null}>
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="calendar" />
        <Tabs.Screen name="ai" />
        <Tabs.Screen name="study" />
        <Tabs.Screen name="notes" />
      </Tabs>

      <GlassTabBar
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={(name) => router.navigate(name === 'index' ? '/' : `/${name}`)}
        style={{ paddingBottom: Math.max(insets.bottom, tokens.space[2]) }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scene: { backgroundColor: 'transparent' },
});
