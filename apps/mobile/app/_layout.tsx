import type { ReactNode } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, useColorScheme } from 'react-native';
import { ClerkProvider } from '@clerk/clerk-expo';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, tokens } from '@studentos/ui-components';
import { resolveTokens } from '@studentos/design-tokens';
import { GradientBackground } from '../components/GradientBackground';
import { NotesProvider } from '../lib/notesStore';
import { ProfileProvider, useProfile } from '../lib/profileStore';
import { CalendarProvider } from '../lib/calendarStore';
import { StudyProvider } from '../lib/studyStore';
import { AiProvider } from '../lib/aiStore';
import { HomeProvider } from '../lib/homeStore';
import { tokenCache } from '../lib/tokenCache';

// Clerk only authenticates when a key is configured; without one the app
// boots and every screen still renders, so auth is opt-in per environment.
const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: tokens.background.stops[0],
  },
});

/**
 * Waits for the local profile so appearance preferences and the wallpaper are
 * right on the first frame instead of flashing defaults then correcting.
 */
const Shell = ({ children }: { children: ReactNode }) => {
  const { profile, ready } = useProfile();
  // Outside ThemeProvider, so resolve the scheme the same way it does and
  // paint the root View before children mount (no flash of the wrong base).
  const systemScheme = useColorScheme();
  const mode = ready ? profile.mode : 'system';
  const scheme = mode === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : mode;
  const baseColor = resolveTokens(scheme).background.stops[0];

  if (!ready) return <View style={[styles.root, { backgroundColor: baseColor }]} />;

  return (
    <ThemeProvider
      defaultMode={profile.mode}
      defaultGlassIntensity={profile.glassIntensity}
      defaultAccent={profile.accent}
    >
      <View style={[styles.root, { backgroundColor: baseColor }]}>
        <GradientBackground />
        <StatusBar style={scheme === 'light' ? 'dark' : 'light'} />
        {children}
      </View>
    </ThemeProvider>
  );
};

const App = (
  <GestureHandlerRootView style={styles.root}>
    <SafeAreaProvider>
      <ProfileProvider>
        <NotesProvider>
          <CalendarProvider>
            <StudyProvider>
              <AiProvider>
                <HomeProvider>
                  <Shell>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: 'transparent' },
                animation: 'fade',
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen
                name="focus"
                options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
              />
              <Stack.Screen name="settings" options={{ presentation: 'modal' }} />
              <Stack.Screen name="notes/editor" options={{ presentation: 'modal' }} />
            </Stack>
                  </Shell>
                </HomeProvider>
              </AiProvider>
            </StudyProvider>
          </CalendarProvider>
        </NotesProvider>
      </ProfileProvider>
    </SafeAreaProvider>
  </GestureHandlerRootView>
);

export default function RootLayout() {
  if (!publishableKey) return App;
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      {App}
    </ClerkProvider>
  );
}
