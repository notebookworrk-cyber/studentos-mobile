import { useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View, StyleSheet, Pressable, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Search, Plus, Folder, MoreHorizontal, Pin, Trash2, Pencil } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import {
  GlassSurface,
  EmptyState,
  LoadingState,
  ConfirmationModal,
  useTheme,
  type SubjectKey,
  type FolderKey,
} from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { useNotes } from '../../lib/notesStore';

const SUBJECTS: SubjectKey[] = ['math', 'physics', 'chemistry', 'biology', 'english', 'history'];

const SUBJECT_FOLDER: Record<SubjectKey, { name: string; hue: FolderKey }> = {
  math: { name: 'Mathematics', hue: 'sky' },
  physics: { name: 'Physics', hue: 'orange' },
  chemistry: { name: 'Chemistry', hue: 'pink' },
  biology: { name: 'Biology', hue: 'emerald' },
  english: { name: 'English', hue: 'violet' },
  history: { name: 'History', hue: 'amber' },
};

/** Reference-style demo folders shown until real notes exist per subject. */
const DEMO_FOLDERS: { id: string; title: string; subject: SubjectKey; stamp: string }[] = [
  { id: 'd1', title: 'Quadratic Equations', subject: 'math', stamp: '1 min ago' },
  { id: 'd2', title: 'Laws of Motion', subject: 'physics', stamp: '2 hours ago' },
  { id: 'd3', title: 'Chemical Bonding', subject: 'chemistry', stamp: 'Yesterday' },
  { id: 'd4', title: 'Cell Structure', subject: 'biology', stamp: '2 days ago' },
  { id: 'd5', title: 'Trigonometry Formulas', subject: 'math', stamp: '3 days ago' },
  { id: 'd6', title: 'Photosynthesis', subject: 'biology', stamp: '4 days ago' },
  { id: 'd7', title: 'The French Revolution', subject: 'history', stamp: '5 days ago' },
  { id: 'd8', title: 'Essay: My Aim in Life', subject: 'english', stamp: '1 week ago' },
];

function timeAgo(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return '1 week ago';
}

export default function NotesScreen() {
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);
  const router = useRouter();
  const { notes, remove, ready } = useNotes();
  const searchRef = useRef<TextInput>(null);

  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<SubjectKey | 'all'>('all');
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Real notes first (they are user data), then the reference-style demo rows
  // for subjects with no notes yet — so the screen never looks broken.
  const rows = useMemo(() => {
    const realNotes = notes
      .filter((n) => subjectFilter === 'all' || n.subject === subjectFilter)
      .map((n) => ({
        id: n.id,
        title: n.title,
        subject: n.subject as SubjectKey,
        stamp: timeAgo(n.updatedAt),
        real: true,
      }));
    if (subjectFilter !== 'all') return realNotes;
    const covered = new Set(realNotes.map((r) => r.subject));
    const demo = DEMO_FOLDERS.filter((d) => !covered.has(d.subject)).map((d) => ({
      ...d,
      real: false,
    }));
    return [...realNotes, ...demo];
  }, [notes, subjectFilter]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((r) => r.title.toLowerCase().includes(q)) : rows;
  }, [rows, query]);

  const openRow = (row: (typeof rows)[number]) => {
    if (row.real) router.push(`/notes/${row.id}`);
    else
      router.push({
        pathname: '/notes/editor',
        params: { subject: row.subject, title: row.title },
      });
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + tokens.space[3] }]}>
      {/* Header: All Notes + search + add */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>All Notes</Text>
        <View style={styles.headerActions}>
          <GlassSurface
            tier="floating"
            borderRadius={tokens.radius.pill}
            onPress={() => searchRef.current?.focus()}
            accessibilityLabel="Search notes"
            style={styles.iconBtn}
          >
            <Search size={16} color={tokens.text.primary} strokeWidth={2} />
          </GlassSurface>
          <GlassSurface
            tier="floating"
            borderRadius={tokens.radius.pill}
            onPress={() => router.push('/notes/editor')}
            accessibilityLabel="Add note"
            style={styles.iconBtn}
          >
            <Plus size={17} color={tokens.text.primary} strokeWidth={2.25} />
          </GlassSurface>
        </View>
      </View>

      {/* Subject filter pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={() => setSubjectFilter('all')}
          accessibilityRole="button"
          accessibilityState={{ selected: subjectFilter === 'all' }}
          style={[styles.filterPill, subjectFilter === 'all' && styles.filterPillActive]}
        >
          <Text style={[styles.filterText, subjectFilter === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </Pressable>
        {SUBJECTS.map((s) => (
          <Pressable
            key={s}
            onPress={() => setSubjectFilter(s)}
            accessibilityRole="button"
            accessibilityState={{ selected: subjectFilter === s }}
            style={[styles.filterPill, subjectFilter === s && styles.filterPillActive]}
          >
            <Text style={[styles.filterText, subjectFilter === s && styles.filterTextActive]}>
              {SUBJECT_FOLDER[s].name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Search */}
      <GlassSurface tier="interactive" style={styles.search}>
        <Search size={15} color={tokens.text.secondary} strokeWidth={2} />
        <TextInput
          ref={searchRef}
          value={query}
          onChangeText={setQuery}
          placeholder="Search notes"
          placeholderTextColor={tokens.text.tertiary}
          style={styles.searchInput}
          accessibilityLabel="Search notes"
          returnKeyType="search"
        />
      </GlassSurface>

      {/* Folder rows */}
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {!ready ? (
          <LoadingState message="Loading your notes..." />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={Folder}
            title={query ? 'No matches' : 'No notes yet'}
            message={
              query
                ? 'Nothing matches that search.'
                : 'Capture a formula, a lecture, or a revision summary.'
            }
            actionLabel={query ? undefined : 'New note'}
            onAction={() => router.push('/notes/editor')}
            style={styles.empty}
          />
        ) : (
          visible.map((row) => {
            const hue = tokens.folder[SUBJECT_FOLDER[row.subject].hue];
            return (
              <GlassSurface
                key={row.id}
                tier="primary"
                borderRadius={tokens.radius.md}
                onPress={() => openRow(row)}
                accessibilityRole="button"
                accessibilityLabel={`${row.title}, ${SUBJECT_FOLDER[row.subject].name}, ${row.stamp}`}
                style={styles.folderRow}
                overflow="visible"
              >
                <View style={[styles.folderIcon, { backgroundColor: `${hue}2E` }]}>
                  <Folder size={16} color={hue} strokeWidth={2} />
                </View>
                <View style={styles.folderMeta}>
                  <Text style={styles.folderTitle} numberOfLines={1}>
                    {row.title}
                  </Text>
                  <Text style={styles.folderSub}>
                    {SUBJECT_FOLDER[row.subject].name} · {row.stamp}
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    void Haptics.selectionAsync().catch(() => {});
                    setMenuFor(menuFor === row.id ? null : row.id);
                  }}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Note actions"
                  style={styles.overflowBtn}
                >
                  <MoreHorizontal size={17} color={tokens.text.tertiary} strokeWidth={2} />
                </Pressable>

                {/* Overflow actions: pin / edit / delete */}
                {menuFor === row.id && (
                  <View style={styles.menu}>
                    {row.real && (
                      <>
                        <Pressable
                          onPress={() => setMenuFor(null)}
                          style={styles.menuItem}
                          accessibilityRole="button"
                        >
                          <Pin size={13} color={tokens.text.secondary} strokeWidth={2} />
                          <Text style={styles.menuText}>Pin</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            setMenuFor(null);
                            router.push(`/notes/${row.id}`);
                          }}
                          style={styles.menuItem}
                          accessibilityRole="button"
                        >
                          <Pencil size={13} color={tokens.text.secondary} strokeWidth={2} />
                          <Text style={styles.menuText}>Open</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            setMenuFor(null);
                            setConfirmDelete(row.id);
                          }}
                          style={styles.menuItem}
                          accessibilityRole="button"
                        >
                          <Trash2 size={13} color={tokens.accent.error} strokeWidth={2} />
                          <Text style={[styles.menuText, { color: tokens.accent.error }]}>Delete</Text>
                        </Pressable>
                      </>
                    )}
                    {!row.real && (
                      <Pressable
                        onPress={() => {
                          setMenuFor(null);
                          router.push({
                            pathname: '/notes/editor',
                            params: { subject: row.subject, title: row.title },
                          });
                        }}
                        style={styles.menuItem}
                        accessibilityRole="button"
                      >
                        <Pencil size={13} color={tokens.text.secondary} strokeWidth={2} />
                        <Text style={styles.menuText}>Create note</Text>
                      </Pressable>
                    )}
                  </View>
                )}
              </GlassSurface>
            );
          })
        )}
      </ScrollView>

      <ConfirmationModal
        visible={confirmDelete !== null}
        title="Delete this note?"
        message="This removes it from this device. It cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Keep"
        destructive
        onConfirm={() => {
          if (confirmDelete) remove(confirmDelete);
          setConfirmDelete(null);
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </View>
  );
}

const makeStyles = (t: Tokens) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      paddingHorizontal: t.space[4],
      gap: t.space[3],
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: t.text.primary,
    },
    headerActions: {
      flexDirection: 'row',
      gap: t.space[2],
    },
    iconBtn: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    filterRow: {
      gap: t.space[1],
      paddingRight: t.space[4],
    },
    filterPill: {
      paddingHorizontal: t.space[3],
      paddingVertical: 6,
      borderRadius: t.radius.pill,
      backgroundColor: t.glass.fill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
    },
    filterPillActive: {
      backgroundColor: t.accent.primarySoft,
      borderColor: `${t.accent.primaryStart}66`,
    },
    filterText: {
      fontSize: 11.5,
      fontWeight: '500',
      color: t.text.secondary,
    },
    filterTextActive: {
      color: t.text.primary,
      fontWeight: '600',
    },
    search: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
      paddingHorizontal: t.space[3],
      height: 40,
      borderRadius: t.radius.md,
    },
    searchInput: {
      flex: 1,
      color: t.text.primary,
      fontSize: t.font.body.size,
      padding: 0,
    },
    list: {
      paddingBottom: t.space[10] * 2,
      gap: t.space[2],
    },
    folderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[3],
      padding: t.space[3],
    },
    folderIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    folderMeta: {
      flex: 1,
      gap: 1,
    },
    folderTitle: {
      fontSize: 13.5,
      fontWeight: '600',
      color: t.text.primary,
    },
    folderSub: {
      fontSize: 11,
      color: t.text.tertiary,
    },
    overflowBtn: { padding: t.space[1] },
    menu: {
      position: 'absolute',
      right: t.space[3],
      top: 44,
      zIndex: 50,
      backgroundColor: t.glass.fillElevated,
      borderRadius: t.radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
      padding: t.space[1],
      gap: 1,
      minWidth: 130,
      shadowColor: '#000',
      shadowOpacity: 0.3,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 8,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
      paddingHorizontal: t.space[3],
      paddingVertical: t.space[2],
      borderRadius: t.radius.sm,
    },
    menuText: {
      fontSize: 12,
      color: t.text.primary,
    },
    empty: { paddingVertical: t.space[6] },
  });
