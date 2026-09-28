import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, Search, StickyNote } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import {
  EmptyState,
  GlassSurface,
  NoteCard,
  SegmentedControl,
  tokens,
} from '@studentos/ui-components';
import { useNotes } from '../../lib/notesStore';

type ViewMode = 'list' | 'grid';
type SortMode = 'recent' | 'subject' | 'az';

const VIEW_OPTIONS = [
  { label: 'List', value: 'list' },
  { label: 'Grid', value: 'grid' },
];

const SORT_OPTIONS = [
  { label: 'Recent', value: 'recent' },
  { label: 'Subject', value: 'subject' },
  { label: 'A-Z', value: 'az' },
];

export default function NotesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { notes, ready } = useNotes();

  const [query, setQuery] = useState('');
  const [view, setView] = useState<ViewMode>('list');
  const [sort, setSort] = useState<SortMode>('recent');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? notes.filter((n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
      : notes;

    const sorted = [...filtered];
    if (sort === 'recent') {
      sorted.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
    } else if (sort === 'subject') {
      sorted.sort((a, b) => a.subject.localeCompare(b.subject) || a.title.localeCompare(b.title));
    } else {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    return sorted;
  }, [notes, query, sort]);

  const openEditor = () => router.push('/notes/editor');
  const openNote = (id: string) => router.push(`/notes/${id}`);

  const empty =
    notes.length === 0 ? (
      <EmptyState
        icon={StickyNote}
        title="No notes yet"
        message="Capture a formula, a lecture, or a revision summary and it lands here."
        actionLabel="New note"
        onAction={openEditor}
        style={styles.empty}
      />
    ) : (
      <EmptyState
        icon={Search}
        title="No matches"
        message="Nothing here matches that search. Clear it or try a different word."
        style={styles.empty}
      />
    );

  return (
    <View style={[styles.screen, { paddingTop: insets.top + tokens.space[4] }]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Notes</Text>
        <View style={styles.segmented}>
          <SegmentedControl options={VIEW_OPTIONS} value={view} onChange={(v) => setView(v as ViewMode)} />
        </View>
      </View>

      <GlassSurface tier="interactive" style={styles.search}>
        <Search size={16} color={tokens.text.secondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search notes"
          placeholderTextColor={tokens.text.tertiary}
          style={styles.searchInput}
          accessibilityLabel="Search notes"
          returnKeyType="search"
        />
      </GlassSurface>

      <View style={styles.sortRow}>
        <SegmentedControl options={SORT_OPTIONS} value={sort} onChange={(v) => setSort(v as SortMode)} />
      </View>

      {!ready ? (
        <Text style={styles.hint}>Loading…</Text>
      ) : visible.length === 0 ? (
        empty
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          <View style={view === 'grid' ? styles.grid : styles.column}>
            {visible.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                style={view === 'grid' ? styles.gridCard : undefined}
                onPress={() => openNote(note.id)}
              />
            ))}
          </View>
        </ScrollView>
      )}

      <GlassSurface
        tier="floating"
        onPress={openEditor}
        accessibilityLabel="New note"
        borderRadius={tokens.radius.pill}
        style={[styles.fab, { bottom: insets.bottom + tokens.space[6] }]}
        disableFocusRing
      >
        <Plus size={24} color={tokens.text.primary} />
      </GlassSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: tokens.space[5],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.space[4],
  },
  title: {
    fontSize: tokens.font.display.size,
    fontWeight: tokens.font.display.weight,
    color: tokens.text.primary,
  },
  segmented: {
    flexShrink: 1,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    paddingHorizontal: tokens.space[4],
    height: 44,
    borderRadius: tokens.radius.md,
  },
  searchInput: {
    flex: 1,
    color: tokens.text.primary,
    fontSize: tokens.font.body.size,
    padding: 0,
  },
  sortRow: {
    alignSelf: 'flex-start',
  },
  list: {
    paddingBottom: tokens.space[10] * 2,
    gap: tokens.space[3],
  },
  column: {
    gap: tokens.space[3],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.space[3],
  },
  gridCard: {
    width: '48%',
  },
  empty: {
    paddingVertical: tokens.space[6],
  },
  hint: {
    fontSize: tokens.font.body.size,
    color: tokens.text.secondary,
    paddingVertical: tokens.space[4],
  },
  fab: {
    position: 'absolute',
    right: tokens.space[5],
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
