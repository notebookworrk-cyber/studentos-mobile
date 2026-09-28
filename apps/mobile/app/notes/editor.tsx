import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Bold, Hash, Italic, List, X } from 'lucide-react-native';
import type { NoteKind, SubjectKey } from '@studentos/shared-types';
import { GlassButton, GlassChip, GlassSurface, SegmentedControl, tokens } from '@studentos/ui-components';
import { useNotes } from '../../lib/notesStore';

const KIND_OPTIONS = [
  { label: 'Quick', value: 'quick' },
  { label: 'Lecture', value: 'lecture' },
  { label: 'Revision', value: 'revision' },
];

type ToolbarAction = 'bold' | 'italic' | 'list' | 'heading';

export default function NoteEditor() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { get, create, update } = useNotes();

  const existing = id ? get(id) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [body, setBody] = useState(existing?.body ?? '');
  const [subject, setSubject] = useState<SubjectKey>(existing?.subject ?? 'math');
  const [kind, setKind] = useState<NoteKind>(existing?.kind ?? 'quick');

  const subjects = useMemo(() => Object.keys(tokens.subject) as SubjectKey[], []);
  const canSave = title.trim().length > 0 || body.trim().length > 0;

  // Wraps the highlighted range for bold/italic; prefixes the line for list/heading.
  const applyToolbar = (action: ToolbarAction) => {
    if (action === 'bold' || action === 'italic') {
      const mark = action === 'bold' ? '**' : '*';
      setBody((prev) => `${prev}${prev && !prev.endsWith('\n') ? ' ' : ''}${mark}${mark}`);
      return;
    }
    const prefix = action === 'list' ? '- ' : '## ';
    setBody((prev) => {
      if (!prev) return prefix;
      const endsLine = prev.endsWith('\n');
      return endsLine || prev.endsWith(' ') ? `${prev}${prefix}` : `${prev}\n${prefix}`;
    });
  };

  const save = () => {
    if (!canSave) return;
    const trimmedTitle = title.trim() || 'Untitled note';
    if (existing) {
      update(existing.id, { title: trimmedTitle, body, subject, kind });
    } else {
      create({ title: trimmedTitle, body, subject, kind });
    }
    router.back();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + tokens.space[4] }]}>
      <View style={styles.topRow}>
        <Text style={styles.heading}>{existing ? 'Edit note' : 'New note'}</Text>
        <GlassSurface
          tier="floating"
          onPress={() => router.back()}
          accessibilityLabel="Close editor"
          borderRadius={tokens.radius.pill}
          style={styles.iconButton}
          disableFocusRing
        >
          <X size={18} color={tokens.text.primary} />
        </GlassSurface>
      </View>

      <ScrollView
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Title"
          placeholderTextColor={tokens.text.tertiary}
          style={styles.titleInput}
          accessibilityLabel="Note title"
        />

        <Text style={styles.label}>Subject</Text>
        <View style={styles.chipRow}>
          {subjects.map((key) => (
            <GlassChip
              key={key}
              label={key}
              subject={key}
              selected={subject === key}
              onPress={() => setSubject(key)}
            />
          ))}
        </View>

        <Text style={styles.label}>Type</Text>
        <SegmentedControl options={KIND_OPTIONS} value={kind} onChange={(v) => setKind(v as NoteKind)} />

        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Start writing…"
          placeholderTextColor={tokens.text.tertiary}
          style={styles.bodyInput}
          multiline
          textAlignVertical="top"
          accessibilityLabel="Note body"
        />

        <View style={styles.toolbar}>
          {(
            [
              ['bold', Bold, 'Bold'],
              ['italic', Italic, 'Italic'],
              ['list', List, 'Bulleted list'],
              ['heading', Hash, 'Heading'],
            ] as const
          ).map(([action, Icon, label]) => (
            <GlassSurface
              key={action}
              tier="interactive"
              onPress={() => applyToolbar(action)}
              accessibilityLabel={label}
              borderRadius={tokens.radius.sm}
              style={styles.toolButton}
              disableFocusRing
            >
              <Icon size={18} color={tokens.text.primary} />
            </GlassSurface>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + tokens.space[4] }]}>
        <GlassButton
          title={existing ? 'Save changes' : 'Create note'}
          variant="primary"
          size="lg"
          fullWidth
          disabled={!canSave}
          onPress={save}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: tokens.space[5],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heading: {
    fontSize: tokens.font.title.size,
    fontWeight: tokens.font.title.weight,
    color: tokens.text.primary,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    gap: tokens.space[3],
    paddingVertical: tokens.space[4],
    paddingBottom: tokens.space[8],
  },
  titleInput: {
    fontSize: tokens.font.display.size,
    fontWeight: tokens.font.display.weight,
    color: tokens.text.primary,
    paddingVertical: tokens.space[2],
  },
  label: {
    fontSize: tokens.font.label.size,
    fontWeight: tokens.font.label.weight,
    color: tokens.text.tertiary,
    textTransform: 'uppercase',
    marginTop: tokens.space[2],
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.space[2],
  },
  bodyInput: {
    minHeight: 180,
    fontSize: tokens.font.body.size,
    lineHeight: tokens.font.body.size * 1.6,
    color: tokens.text.primary,
    opacity: tokens.font.body.opacity,
    backgroundColor: tokens.glass.fill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens.glass.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space[4],
    marginTop: tokens.space[2],
  },
  toolbar: {
    flexDirection: 'row',
    gap: tokens.space[2],
  },
  toolButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: tokens.glass.border,
    paddingTop: tokens.space[4],
  },
});
