import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Sparkles, Settings, Play } from 'lucide-react-native';
import {
  GlassCard,
  GlassChip,
  GlassSurface,
  GlassButton,
  StatRow,
  EmptyState,
  useTheme,
  type SubjectKey,
} from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { TimeCard } from '../../components/TimeCard';
import { useProfile } from '../../lib/profileStore';

const SUBJECTS: SubjectKey[] = ['biology', 'math', 'physics', 'chemistry', 'english', 'history'];

// Spec 4.1 time-band fallback — shown when there is no plan/engine data to override it.
function greetingFor(hour: number, name: string): string {
  const who = name.trim() || '';
  const tail = who ? `, ${who}` : '';
  if (hour < 3) return `Hey night owl. You're still studying${tail}?`;
  if (hour < 5) return "It's really late. Tomorrow-you deserves some sleep.";
  if (hour < 11) return `Good morning${tail}.`;
  if (hour < 16) return `Good afternoon${tail}.`;
  if (hour < 21) return `Good evening${tail}.`;
  return `Still got things to finish${tail}?`;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);
  const router = useRouter();
  const { profile } = useProfile();
  const shownSubjects = profile.subjects.length > 0 ? profile.subjects : SUBJECTS;

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.space[4] }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.hello}>{greetingFor(new Date().getHours(), profile.name)}</Text>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={() => router.push('/settings')}
          accessibilityLabel="Settings"
          style={styles.iconButton}
        >
          <Settings size={20} color={tokens.text.primary} strokeWidth={2} />
        </GlassSurface>
      </View>

      <TimeCard />

      <GlassButton
        title="Start focus session"
        icon={Play}
        variant="primary"
        size="lg"
        fullWidth
        onPress={() => router.push('/focus')}
      />

      {/* No plan yet - the spec's empty state, not a fake placeholder */}
      <EmptyState
        icon={Sparkles}
        title="No plan yet"
        message="Tell us how many minutes you have today and we'll build a schedule around your mastery levels."
        style={styles.empty}
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today at a glance</Text>
        <GlassCard tier="primary" padding={4} style={styles.card}>
          <StatRow label="Focus time" value={0} unit="min" />
          <StatRow label="Questions" value={0} />
          <StatRow label="Streak" value={0} unit="days" />
        </GlassCard>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subjects</Text>
        <View style={styles.chips}>
          {shownSubjects.map((s) => (
            <GlassChip key={s} subject={s} label={s.charAt(0).toUpperCase() + s.slice(1)} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const makeStyles = (t: Tokens) => StyleSheet.create({
  content: {
    paddingHorizontal: t.space[5],
    paddingBottom: t.space[10] * 2,
    gap: t.space[6],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    width: 44,
    height: 44,
    marginLeft: t.space[4],
    alignItems: 'center',
    justifyContent: 'center',
  },
  hello: {
    flex: 1,
    flexShrink: 1,
    fontSize: t.font.display.size,
    fontWeight: t.font.display.weight,
    lineHeight: t.font.display.size * 1.25,
    color: t.text.primary,
  },
  section: { gap: t.space[3] },
  sectionTitle: {
    fontSize: t.font.title.size,
    fontWeight: t.font.title.weight,
    color: t.text.primary,
  },
  card: { gap: t.space[4] },
  empty: { paddingVertical: t.space[6] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[2] },
});
