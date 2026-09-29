import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bot, FileText, Calculator, Beaker } from 'lucide-react-native';
import { GlassButton, GlassCard, EmptyState, GlassSurface, useTheme } from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';

const QUICK_ACTIONS = [
  { key: 'quiz', label: 'Quiz me', icon: Bot },
  { key: 'explain', label: 'Explain', icon: FileText },
  { key: 'solve', label: 'Solve a problem', icon: Calculator },
  { key: 'lab', label: 'Review lab', icon: Beaker },
] as const;

export default function AiHubScreen() {
  const insets = useSafeAreaInsets();
  const { accentEnd, tokens } = useTheme();
  const styles = makeStyles(tokens);

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.space[4] }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>AI Hub</Text>

      <View style={styles.grid}>
        {QUICK_ACTIONS.map((action) => (
          <GlassSurface key={action.key} tier="elevated" borderRadius={tokens.radius.lg} style={styles.action}>
            <action.icon size={22} color={accentEnd} strokeWidth={2} />
            <Text style={styles.actionLabel}>{action.label}</Text>
          </GlassSurface>
        ))}
      </View>

      <GlassCard tier="primary" padding={4} style={styles.card}>
        <Text style={styles.cardTitle}>Start a conversation</Text>
        <Text style={styles.cardBody}>
          Ask about a topic you are stuck on, or paste a question from a past paper.
        </Text>
        <GlassButton title="New chat" variant="primary" size="md" fullWidth />
      </GlassCard>

      <EmptyState
        icon={Bot}
        title="No conversations yet"
        message="Your first chat will show up here with the full history."
        actionLabel="Start chatting"
        style={styles.empty}
      />
    </ScrollView>
  );
}

const makeStyles = (t: Tokens) => StyleSheet.create({
  content: {
    paddingHorizontal: t.space[5],
    paddingBottom: t.space[10] * 2,
    gap: t.space[6],
  },
  title: {
    fontSize: t.font.display.size,
    fontWeight: t.font.display.weight,
    color: t.text.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.space[3],
  },
  action: {
    width: '47%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: t.space[5],
    gap: t.space[3],
  },
  actionLabel: {
    fontSize: t.font.label.size,
    fontWeight: t.font.label.weight,
    color: t.text.primary,
  },
  card: { gap: t.space[3] },
  cardTitle: {
    fontSize: t.font.title.size,
    fontWeight: t.font.title.weight,
    color: t.text.primary,
  },
  cardBody: {
    fontSize: t.font.body.size,
    lineHeight: t.font.body.size * 1.5,
    color: t.text.secondary,
  },
  empty: { paddingVertical: t.space[6] },
});
