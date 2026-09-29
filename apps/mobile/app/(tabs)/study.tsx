import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GraduationCap } from 'lucide-react-native';
import {
  GlassCard,
  GlassChip,
  ProgressBar,
  SegmentedControl,
  StatRow,
  EmptyState,
  useTheme,
  type SubjectKey,
} from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';

const SUBJECTS: SubjectKey[] = ['math', 'physics', 'chemistry', 'biology', 'english', 'history'];
const SUBJECT_LABEL: Record<SubjectKey, string> = {
  math: 'Math',
  physics: 'Physics',
  chemistry: 'Chemistry',
  biology: 'Biology',
  english: 'English',
  history: 'History',
};

export default function StudyScreen() {
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.space[4] }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Study</Text>

      <SegmentedControl
        options={[
          { label: 'Overview', value: 'overview' },
          { label: 'Topics', value: 'topics' },
          { label: 'Plan', value: 'plan' },
        ]}
        value="overview"
        onChange={() => {}}
      />

      <GlassCard tier="primary" padding={4} style={styles.card}>
        <Text style={styles.cardTitle}>Mastery</Text>
        {SUBJECTS.map((subject) => (
          <View key={subject} style={styles.masteryRow}>
            <View style={styles.masteryLabel}>
              <GlassChip subject={subject} label={SUBJECT_LABEL[subject]} selected />
            </View>
            <ProgressBar progress={0} subject={subject} showLabel label="No attempts" style={styles.bar} />
          </View>
        ))}
      </GlassCard>

      <GlassCard tier="primary" padding={4} style={styles.card}>
        <StatRow label="Today's target" value={0} unit="min" />
        <StatRow label="Completed" value={0} unit="min" />
      </GlassCard>

      <EmptyState
        icon={GraduationCap}
        title="No plan today"
        message="Generate a daily plan and your subject blocks will appear here."
        style={styles.empty}
      />
    </ScrollView>
  );
}

const makeStyles = (t: Tokens) => StyleSheet.create({
  content: {
    paddingHorizontal: t.space[5],
    paddingBottom: t.space[10] * 2,
    gap: t.space[5],
  },
  title: {
    fontSize: t.font.display.size,
    fontWeight: t.font.display.weight,
    color: t.text.primary,
  },
  card: { gap: t.space[4] },
  cardTitle: {
    fontSize: t.font.title.size,
    fontWeight: t.font.title.weight,
    color: t.text.primary,
  },
  masteryRow: { gap: t.space[2] },
  masteryLabel: { flexDirection: 'row' },
  bar: { width: '100%' },
  empty: { paddingVertical: t.space[6] },
});
