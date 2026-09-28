import { ScrollView, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StickyNote } from 'lucide-react-native';
import { EmptyState, tokens } from '@studentos/ui-components';

export default function NotesScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.space[4] }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Notes</Text>

      <EmptyState
        icon={StickyNote}
        title="No notes yet"
        message="Notes you create during study sessions will be collected here."
        actionLabel="New note"
        style={styles.empty}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: tokens.space[5],
    paddingBottom: tokens.space[10] * 2,
    gap: tokens.space[5],
  },
  title: {
    fontSize: tokens.font.display.size,
    fontWeight: tokens.font.display.weight,
    color: tokens.text.primary,
  },
  empty: { paddingVertical: tokens.space[6] },
});
