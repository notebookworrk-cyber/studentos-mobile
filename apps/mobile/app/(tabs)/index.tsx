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
  tokens,
  type SubjectKey,
} from '@studentos/ui-components';

const SUBJECTS: SubjectKey[] = ['biology', 'math', 'physics', 'chemistry', 'english', 'history'];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.space[4] }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.greeting}>
          <Text style={styles.hello}>Good evening</Text>
          <Text style={styles.name}>Lucky</Text>
        </View>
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
          {SUBJECTS.map((s) => (
            <GlassChip key={s} subject={s} label={s.charAt(0).toUpperCase() + s.slice(1)} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: tokens.space[5],
    paddingBottom: tokens.space[10] * 2,
    gap: tokens.space[6],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: { gap: tokens.space[1] },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hello: {
    fontSize: tokens.font.body.size,
    color: tokens.text.secondary,
  },
  name: {
    fontSize: tokens.font.display.size,
    fontWeight: tokens.font.display.weight,
    color: tokens.text.primary,
  },
  section: { gap: tokens.space[3] },
  sectionTitle: {
    fontSize: tokens.font.title.size,
    fontWeight: tokens.font.title.weight,
    color: tokens.text.primary,
  },
  card: { gap: tokens.space[4] },
  empty: { paddingVertical: tokens.space[6] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
});
