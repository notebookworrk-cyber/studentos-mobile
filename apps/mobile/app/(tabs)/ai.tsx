import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bot, FileText, Calculator, Beaker } from 'lucide-react-native';
import { GlassButton, GlassCard, EmptyState, GlassSurface, tokens, useTheme } from '@studentos/ui-components';

const QUICK_ACTIONS = [
  { key: 'quiz', label: 'Quiz me', icon: Bot },
  { key: 'explain', label: 'Explain', icon: FileText },
  { key: 'solve', label: 'Solve a problem', icon: Calculator },
  { key: 'lab', label: 'Review lab', icon: Beaker },
] as const;

export default function AiHubScreen() {
  const insets = useSafeAreaInsets();
  const { accentEnd } = useTheme();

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

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: tokens.space[5],
    paddingBottom: tokens.space[10] * 2,
    gap: tokens.space[6],
  },
  title: {
    fontSize: tokens.font.display.size,
    fontWeight: tokens.font.display.weight,
    color: tokens.text.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.space[3],
  },
  action: {
    width: '47%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: tokens.space[5],
    gap: tokens.space[3],
  },
  actionLabel: {
    fontSize: tokens.font.label.size,
    fontWeight: tokens.font.label.weight,
    color: tokens.text.primary,
  },
  card: { gap: tokens.space[3] },
  cardTitle: {
    fontSize: tokens.font.title.size,
    fontWeight: tokens.font.title.weight,
    color: tokens.text.primary,
  },
  cardBody: {
    fontSize: tokens.font.body.size,
    lineHeight: tokens.font.body.size * 1.5,
    color: tokens.text.secondary,
  },
  empty: { paddingVertical: tokens.space[6] },
});
