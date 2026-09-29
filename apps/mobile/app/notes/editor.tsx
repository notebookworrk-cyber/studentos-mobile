import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Bold, Hash, Italic, List, X } from 'lucide-react-native';
import type { NoteKind, SubjectKey } from '@studentos/shared-types';
import { GlassButton, GlassChip, GlassSurface, SegmentedControl, useTheme } from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { useNotes } from '../../lib/notesStore';

const KIND_OPTIONS = [
  { label: 'Quick', value: 'quick' },
  { label: 'Lecture', value: 'lecture' },
  { label: 'Revision', value: 'revision' },
];

type ToolbarAction = 'bold' | 'italic' | 'list' | 'heading';

export default function NoteEditor() {
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);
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
  heading: {
    fontSize: t.font.title.size,
    fontWeight: t.font.title.weight,
    color: t.text.primary,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    gap: t.space[3],
    paddingVertical: t.space[4],
    paddingBottom: t.space[8],
  },
  titleInput: {
    fontSize: t.font.display.size,
    fontWeight: t.font.display.weight,
    color: t.text.primary,
    paddingVertical: t.space[2],
  },
  label: {
    fontSize: t.font.label.size,
    fontWeight: t.font.label.weight,
    color: t.text.tertiary,
    textTransform: 'uppercase',
    marginTop: t.space[2],
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.space[2],
  },
  bodyInput: {
    minHeight: 180,
    fontSize: t.font.body.size,
    lineHeight: t.font.body.size * 1.6,
    color: t.text.primary,
    opacity: t.font.body.opacity,
    backgroundColor: t.glass.fill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: t.glass.border,
    borderRadius: t.radius.md,
    padding: t.space[4],
    marginTop: t.space[2],
  },
  toolbar: {
    flexDirection: 'row',
    gap: t.space[2],
  },
  toolButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: t.glass.border,
    paddingTop: t.space[4],
  },
});
