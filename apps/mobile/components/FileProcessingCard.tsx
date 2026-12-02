import { View, Text, StyleSheet } from 'react-native';
import { Check, FileText } from 'lucide-react-native';
import { GlassSurface, ProgressBar, useTheme } from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import type { FileStage } from '../lib/aiStore';

const STAGES: { key: FileStage; label: string }[] = [
  { key: 'extracting', label: 'Extracting content' },
  { key: 'notes', label: 'Generating Notes' },
  { key: 'flashcards', label: 'Creating Flashcards' },
  { key: 'quiz', label: 'Building Quiz' },
];

/**
 * The reference's "Uploaded file preview" pipeline card: file chip, progress
 * bar with percent, and the four stages checking off as they complete.
 */
export function FileProcessingCard({
  name,
  size,
  pages,
  progress,
  stage,
}: {
  name: string;
  size: string;
  pages: number;
  progress: number;
  stage: FileStage;
}) {
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);

  const stageIndex = STAGES.findIndex((s) => s.key === stage);

  return (
    <GlassSurface tier="primary" style={styles.card} borderRadius={tokens.radius.lg}>
      <View style={styles.fileRow}>
        <View style={styles.fileIcon}>
          <FileText size={16} color={tokens.text.secondary} strokeWidth={2} />
        </View>
        <View style={styles.fileMeta}>
          <Text style={styles.fileName} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.fileSub}>
            {size} · {pages} pages
          </Text>
        </View>
      </View>

      <View style={styles.progressRow}>
        <ProgressBar progress={progress / 100} height={5} style={styles.bar} />
        <Text style={styles.percent}>{progress}%</Text>
      </View>

      <View style={styles.stageList}>
        {STAGES.map((s, i) => {
          const done = stage === 'done' || i < stageIndex;
          const active = i === stageIndex && stage !== 'done';
          return (
            <View key={s.key} style={styles.stageRow}>
              <View
                style={[
                  styles.check,
                  done && styles.checkDone,
                  active && styles.checkActive,
                ]}
              >
                {done ? (
                  <Check size={11} color={tokens.text.onAccent} strokeWidth={3} />
                ) : null}
              </View>
              <Text style={[styles.stageLabel, (done || active) && styles.stageLabelOn]}>
                {s.label}
              </Text>
            </View>
          );
        })}
      </View>
    </GlassSurface>
  );
}

const makeStyles = (t: Tokens) =>
  StyleSheet.create({
    card: {
      padding: t.space[4],
      gap: t.space[3],
    },
    fileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[3],
    },
    fileIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: t.glass.fillInteractive,
      alignItems: 'center',
      justifyContent: 'center',
    },
    fileMeta: { flex: 1, gap: 1 },
    fileName: {
      fontSize: 13,
      fontWeight: '600',
      color: t.text.primary,
    },
    fileSub: {
      fontSize: 11,
      color: t.text.tertiary,
    },
    progressRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[3],
    },
    bar: { flex: 1 },
    percent: {
      fontSize: 12,
      fontWeight: '600',
      color: t.text.primary,
      fontVariant: ['tabular-nums'],
      minWidth: 34,
      textAlign: 'right',
    },
    stageList: { gap: t.space[2] },
    stageRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
    },
    check: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 1.5,
      borderColor: t.glass.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkDone: {
      backgroundColor: t.accent.success,
      borderColor: t.accent.success,
    },
    checkActive: {
      borderColor: t.accent.primaryStart,
    },
    stageLabel: {
      fontSize: 12,
      color: t.text.tertiary,
    },
    stageLabelOn: {
      color: t.text.primary,
    },
  });
