import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Pencil, Pin, Trash2 } from 'lucide-react-native';
import {
  ConfirmationModal,
  EmptyState,
  GlassChip,
  GlassSurface,
  SubjectBadge,
  useTheme,
} from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { relativeTime } from '@studentos/ui-components';
import { useNotes } from '../../lib/notesStore';

export default function NoteReader() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { accentStart, tokens } = useTheme();
  const styles = makeStyles(tokens);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { get, remove, togglePin } = useNotes();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const note = id ? get(id) : undefined;

  if (!note) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + tokens.space[6] }]}>
        <EmptyState
          icon={ArrowLeft}
          title="Note not found"
          message="It may have been deleted from this device."
          actionLabel="Back to notes"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const confirm = () => {
    remove(note.id);
    router.back();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + tokens.space[4] }]}>
      <View style={styles.topRow}>
        <GlassSurface
          tier="floating"
          onPress={() => router.back()}
          accessibilityLabel="Back to notes"
          borderRadius={tokens.radius.pill}
          style={styles.iconButton}
          disableFocusRing
        >
          <ArrowLeft size={18} color={tokens.text.primary} />
        </GlassSurface>

        <View style={styles.topActions}>
          <GlassSurface
            tier="floating"
            onPress={() => togglePin(note.id)}
            accessibilityLabel={note.pinned ? 'Unpin note' : 'Pin note'}
            selected={note.pinned}
            borderRadius={tokens.radius.pill}
            style={styles.iconButton}
            disableFocusRing
          >
            <Pin size={18} color={note.pinned ? accentStart : tokens.text.primary} />
          </GlassSurface>
          <GlassSurface
            tier="floating"
            onPress={() => router.push({ pathname: '/notes/editor', params: { id: note.id } })}
            accessibilityLabel="Edit note"
            borderRadius={tokens.radius.pill}
            style={styles.iconButton}
            disableFocusRing
          >
            <Pencil size={18} color={tokens.text.primary} />
          </GlassSurface>
          <GlassSurface
            tier="floating"
            onPress={() => setConfirmDelete(true)}
            accessibilityLabel="Delete note"
            borderRadius={tokens.radius.pill}
            style={styles.iconButton}
            disableFocusRing
          >
            <Trash2 size={18} color={tokens.accent.error} />
          </GlassSurface>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.metaRow}>
          <SubjectBadge subject={note.subject} size="sm" />
          <Text style={styles.meta}>{relativeTime(note.updatedAt)}</Text>
          {note.pinned ? <Text style={styles.meta}>· Pinned</Text> : null}
        </View>

        <Text style={styles.title}>{note.title}</Text>

        {note.conceptId ? (
          <GlassChip
            label="Linked concept"
            subject={note.subject}
            onPress={() => router.push(`/study/concept/${note.conceptId}`)}
            style={styles.conceptChip}
          />
        ) : null}

        {note.body ? (
          <Text style={styles.content}>{note.body}</Text>
        ) : (
          <Text style={styles.contentPlaceholder}>This note has no body yet.</Text>
        )}
      </ScrollView>

      <ConfirmationModal
        visible={confirmDelete}
        title="Delete this note?"
        message="This removes it from this device. It cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Keep"
        destructive
        onConfirm={confirm}
        onCancel={() => setConfirmDelete(false)}
      />
    </View>
  );
}

const makeStyles = (t: Tokens) => StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: t.space[5],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topActions: {
    flexDirection: 'row',
    gap: t.space[2],
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: t.space[3],
    paddingVertical: t.space[5],
    paddingBottom: t.space[10],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
  },
  meta: {
    fontSize: t.font.label.size,
    color: t.text.secondary,
  },
  title: {
    fontSize: t.font.display.size,
    fontWeight: t.font.display.weight,
    color: t.text.primary,
  },
  conceptChip: {
    alignSelf: 'flex-start',
  },
  content: {
    fontSize: t.font.body.size * 1.15,
    lineHeight: t.font.body.size * 1.7,
    color: t.text.primary,
    opacity: t.font.body.opacity,
  },
  contentPlaceholder: {
    fontSize: t.font.body.size,
    color: t.text.tertiary,
    fontStyle: 'italic',
  },
});
