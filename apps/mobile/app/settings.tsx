import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, ChevronRight, Bell, Lock, Database, User, Check } from 'lucide-react-native';
import {
  GlassSurface,
  GlassCard,
  SegmentedControl,
  useTheme,
  type AccentVariant,
  type GlassIntensity,
  type ThemeMode,
} from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { useProfile } from '../lib/profileStore';

const ROWS = [
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'permissions', label: 'Permissions', icon: Lock },
  { key: 'storage', label: 'Storage & offline', icon: Database },
] as const;

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { mode, setMode, glassIntensity, setGlassIntensity, accent, setAccent, accentStart, tokens } = useTheme();
  const styles = makeStyles(tokens);
  const { profile, update } = useProfile();

  // Theme state lives in ThemeProvider for rendering and in the profile for
  // surviving a restart, so every setter writes both.
  const applyMode = (value: string) => {
    const next = value as ThemeMode;
    setMode(next);
    update({ mode: next });
  };
  const applyIntensity = (value: string) => {
    const next = value as GlassIntensity;
    setGlassIntensity(next);
    update({ glassIntensity: next });
  };
  const applyAccent = (value: string) => {
    const next = value as AccentVariant;
    setAccent(next);
    update({ accent: next });
  };

  // Declared here, not at module scope: it reads the themed styles object.
  const Setting = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <View style={styles.setting}>
      <Text style={styles.settingLabel}>{label}</Text>
      {children}
    </View>
  );

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.space[4] }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={() => router.back()}
          accessibilityLabel="Close settings"
          style={styles.back}
        >
          <ChevronLeft size={22} color={tokens.text.primary} strokeWidth={2} />
        </GlassSurface>
        <Text style={styles.title}>Settings</Text>
      </View>

      <GlassCard tier="primary" padding={4} style={styles.card}>
        <Setting label="Appearance">
          <SegmentedControl
            options={[
              { label: 'Dark', value: 'dark' },
              { label: 'Light', value: 'light' },
              { label: 'System', value: 'system' },
            ]}
            value={mode}
            onChange={applyMode}
          />
        </Setting>

        <Setting label="Glass intensity">
          <SegmentedControl
            options={[
              { label: 'Subtle', value: 'subtle' },
              { label: 'Default', value: 'default' },
              { label: 'Bold', value: 'bold' },
            ]}
            value={glassIntensity}
            onChange={applyIntensity}
          />
        </Setting>

        <Setting label="Accent">
          <SegmentedControl
            options={[
              { label: 'Focus', value: 'focus' },
              { label: 'Momentum', value: 'momentum' },
              { label: 'Growth', value: 'growth' },
            ]}
            value={accent}
            onChange={applyAccent}
          />
        </Setting>
      </GlassCard>

      <GlassCard tier="primary" padding={4} style={styles.card}>
        <Setting label="Wallpaper">
          <View style={styles.swatches}>
            {tokens.wallpaper.presets.map((preset) => {
              const selected = preset.id === profile.wallpaperId;
              return (
                <Pressable
                  key={preset.id}
                  onPress={() => update({ wallpaperId: preset.id })}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${preset.name} wallpaper`}
                  style={[styles.swatch, selected && { borderColor: accentStart }]}
                >
                  <LinearGradient
                    colors={preset.stops}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.swatchFill}
                  >
                    {selected ? (
                      <Check size={16} color={tokens.text.primary} strokeWidth={2.5} />
                    ) : null}
                  </LinearGradient>
                </Pressable>
              );
            })}
          </View>
        </Setting>
      </GlassCard>

      <GlassCard tier="primary" padding={2} style={styles.card}>
        <GlassSurface
          tier="background"
          borderRadius={tokens.radius.md}
          onPress={() => router.push('/settings/profile')}
          accessibilityLabel="Edit profile"
          style={styles.row}
        >
          <User size={18} color={tokens.text.secondary} strokeWidth={2} />
          <Text style={styles.rowLabel}>Profile</Text>
          <Text style={styles.rowHint} numberOfLines={1}>
            {profile.name || 'Not set'}
          </Text>
          <ChevronRight size={16} color={tokens.text.tertiary} strokeWidth={2} />
        </GlassSurface>
      </GlassCard>

      <GlassCard tier="primary" padding={2} style={styles.card}>
        {ROWS.map((row) => (
          <GlassSurface
            key={row.key}
            tier="background"
            borderRadius={tokens.radius.md}
            onPress={() => {}}
            style={styles.row}
          >
            <row.icon size={18} color={tokens.text.secondary} strokeWidth={2} />
            <Text style={styles.rowLabel}>{row.label}</Text>
            <Text style={styles.rowHint}>Soon</Text>
          </GlassSurface>
        ))}
      </GlassCard>
    </ScrollView>
  );
}

const makeStyles = (t: Tokens) => StyleSheet.create({
  content: {
    paddingHorizontal: t.space[5],
    paddingBottom: t.space[10] * 2,
    gap: t.space[5],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
  },
  back: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: t.font.display.size,
    fontWeight: t.font.display.weight,
    color: t.text.primary,
  },
  card: { gap: t.space[4] },
  setting: { gap: t.space[2] },
  settingLabel: {
    fontSize: t.font.label.size,
    fontWeight: t.font.label.weight,
    color: t.text.secondary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingHorizontal: t.space[3],
    paddingVertical: t.space[3],
  },
  rowLabel: {
    flex: 1,
    fontSize: t.font.body.size,
    color: t.text.primary,
  },
  rowHint: {
    fontSize: t.font.label.size,
    color: t.text.tertiary,
  },
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.space[3],
  },
  swatch: {
    width: 72,
    height: 48,
    borderRadius: t.radius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  swatchFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
