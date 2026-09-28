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
  type SubjectKey,
} from '@studentos/ui-components';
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

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: tokens.space[5],
    paddingBottom: tokens.space[10] * 2,
    gap: tokens.space[5],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
  },
  back: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: tokens.font.display.size,
    fontWeight: tokens.font.display.weight,
    color: tokens.text.primary,
  },
  card: { gap: tokens.space[4] },
  field: { gap: tokens.space[2] },
  label: {
    fontSize: tokens.font.label.size,
    fontWeight: tokens.font.label.weight,
    color: tokens.text.secondary,
  },
  input: {
    paddingHorizontal: tokens.space[3],
    minHeight: 44,
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    padding: 0,
    fontSize: tokens.font.body.size,
    color: tokens.text.primary,
  },
  subjectsBlock: { gap: tokens.space[2] },
  sectionTitle: {
    fontSize: tokens.font.title.size,
    fontWeight: tokens.font.title.weight,
    color: tokens.text.primary,
  },
  sectionHint: {
    fontSize: tokens.font.label.size,
    color: tokens.text.tertiary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.space[2],
    marginTop: tokens.space[1],
  },
});
