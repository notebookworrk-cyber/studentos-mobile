import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import {
  GlassButton,
  GlassCard,
  GlassChip,
  GlassSurface,
  tokens,
  useTheme,
  type SubjectKey,
} from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { useProfile } from '../../lib/profileStore';

const SUBJECTS = Object.keys(tokens.subject) as SubjectKey[];

const FIELDS = [
  { key: 'name', label: 'Name', placeholder: 'Your name' },
  { key: 'className', label: 'Class', placeholder: 'e.g. 12 - Science' },
  { key: 'school', label: 'School', placeholder: 'School name' },
  { key: 'academicYear', label: 'Academic year', placeholder: 'e.g. 2026 - 2027' },
] as const;

type FieldKey = (typeof FIELDS)[number]['key'];

export default function ProfileEditor() {
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);
  const router = useRouter();
  const { profile, update } = useProfile();

  const [draft, setDraft] = useState({
    name: profile.name,
    className: profile.className,
    school: profile.school,
    academicYear: profile.academicYear,
  });
  const [subjects, setSubjects] = useState<SubjectKey[]>(profile.subjects);

  const toggleSubject = (subject: SubjectKey) =>
    setSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject],
    );

  const save = () => {
    update({ ...draft, subjects });
    router.back();
  };

  const setField = (key: FieldKey, value: string) => setDraft((prev) => ({ ...prev, [key]: value }));

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.space[4] }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={() => router.back()}
          accessibilityLabel="Close profile"
          style={styles.back}
        >
          <ChevronLeft size={22} color={tokens.text.primary} strokeWidth={2} />
        </GlassSurface>
        <Text style={styles.title}>Profile</Text>
      </View>

      <GlassCard tier="primary" padding={4} style={styles.card}>
        {FIELDS.map((field) => (
          <View key={field.key} style={styles.field}>
            <Text style={styles.label}>{field.label}</Text>
            <GlassSurface tier="interactive" borderRadius={tokens.radius.sm} style={styles.input}>
              <TextInput
                value={draft[field.key]}
                onChangeText={(v) => setField(field.key, v)}
                placeholder={field.placeholder}
                placeholderTextColor={tokens.text.tertiary}
                style={styles.textInput}
                autoCapitalize={field.key === 'name' ? 'words' : 'sentences'}
              />
            </GlassSurface>
          </View>
        ))}
      </GlassCard>

      <View style={styles.subjectsBlock}>
        <Text style={styles.sectionTitle}>Subjects</Text>
        <Text style={styles.sectionHint}>Multi-select — these feed your plan and study tab.</Text>
        <View style={styles.chips}>
          {SUBJECTS.map((subject) => (
            <GlassChip
              key={subject}
              subject={subject}
              selected={subjects.includes(subject)}
              label={subject.charAt(0).toUpperCase() + subject.slice(1)}
              onPress={() => toggleSubject(subject)}
            />
          ))}
        </View>
      </View>

      <GlassButton title="Save profile" variant="primary" size="lg" fullWidth onPress={save} />
    </ScrollView>
  );
}

const makeStyles = (t: Tokens) => StyleSheet.create({
  content: {
    paddingHorizontal: t.space[5],
    paddingBottom: t.space[10] * 2,
    gap: t.space[5],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
  },
  back: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: t.font.display.size,
    fontWeight: t.font.display.weight,
    color: t.text.primary,
  },
  card: { gap: t.space[4] },
  field: { gap: t.space[2] },
  label: {
    fontSize: t.font.label.size,
    fontWeight: t.font.label.weight,
    color: t.text.secondary,
  },
  input: {
    paddingHorizontal: t.space[3],
    minHeight: 44,
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    padding: 0,
    fontSize: t.font.body.size,
    color: t.text.primary,
  },
  subjectsBlock: { gap: t.space[2] },
  sectionTitle: {
    fontSize: t.font.title.size,
    fontWeight: t.font.title.weight,
    color: t.text.primary,
  },
  sectionHint: {
    fontSize: t.font.label.size,
    color: t.text.tertiary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.space[2],
    marginTop: t.space[1],
  },
});
