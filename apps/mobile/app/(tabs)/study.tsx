import { useState } from 'react';
import { ScrollView, Text, View, StyleSheet, Pressable, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  ChevronRight,
  Funnel,
  X,
  BookOpen,
  Layers,
  CircleAlert,
  Check,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import {
  GlassSurface,
  GlassButton,
  GlassChip,
  ProgressBar,
  SubjectIcon,
  MasterySparkline,
  EmptyState,
  QuizOption,
  useTheme,
  type SubjectKey,
} from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { useStudy, QUIZ_QUESTIONS, type QuizQuestion } from '../../lib/studyStore';

const SUBJECT_LABEL: Record<SubjectKey, string> = {
  math: 'Mathematics',
  physics: 'Physics',
  chemistry: 'Chemistry',
  biology: 'Biology',
  english: 'English',
  history: 'History',
};

type Filter = 'all' | 'weak' | 'recommended';
type Drill = null | { subject: SubjectKey };

export default function StudyScreen() {
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);
  const {
    overallMastery,
    weeklyDelta,
    trend,
    weakAreas,
    filtered,
    recordQuizAnswer,
  } = useStudy();

  const [filter, setFilter] = useState<Filter>('all');
  const [drill, setDrill] = useState<Drill>(null);
  const [quizOpen, setQuizOpen] = useState(false);

  const visibleSubjects = filtered(filter);

  // Quiz state machine: unanswered -> selected -> graded
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [graded, setGraded] = useState(false);
  const [, setScore] = useState({ correct: 0, total: 0 });

  const question: QuizQuestion = QUIZ_QUESTIONS[Math.min(qIndex, QUIZ_QUESTIONS.length - 1)]!;

  const answer = (idx: number) => {
    if (graded) return;
    void Haptics.selectionAsync().catch(() => {});
    setSelected(idx);
  };

  const grade = () => {
    if (selected === null) return;
    const correct = selected === question.correctIndex;
    setGraded(true);
    setScore((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
    recordQuizAnswer(question.id, correct);
    void Haptics.notificationAsync(
      correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning,
    ).catch(() => {});
  };

  const nextQuestion = () => {
    if (qIndex < QUIZ_QUESTIONS.length - 1) {
      setQIndex((i) => i + 1);
      setSelected(null);
      setGraded(false);
    } else {
      setQuizOpen(false);
      setQIndex(0);
      setSelected(null);
      setGraded(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.space[3] }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Overall mastery hero card with sparkline */}
        <GlassSurface tier="primary" style={styles.masteryCard} borderRadius={tokens.radius.xl}>
          <Text style={styles.masteryLabel}>Overall Mastery</Text>
          <View style={styles.masteryRow}>
            <Text style={styles.masteryValue}>{overallMastery}%</Text>
            <MasterySparkline points={trend} highlight={[3, trend.length - 1]} width={150} height={44} />
          </View>
          <Text style={styles.deltaText}>
            ↑ {weeklyDelta}% this week
          </Text>
        </GlassSurface>

        {/* Filter chips: All / Weak Areas / Recommended + funnel */}
        <View style={styles.filterRow}>
          <GlassChip
            label="All"
            selected={filter === 'all'}
            onPress={() => setFilter('all')}
          />
          <GlassChip
            label="Weak Areas"
            selected={filter === 'weak'}
            onPress={() => setFilter('weak')}
          />
          <GlassChip
            label="Recommended"
            selected={filter === 'recommended'}
            onPress={() => setFilter('recommended')}
          />
          <GlassSurface tier="interactive" borderRadius={tokens.radius.sm} style={styles.filterBtn}>
            <Funnel size={14} color={tokens.text.secondary} strokeWidth={2} />
          </GlassSurface>
        </View>

        {/* Subject overview list */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>SUBJECT OVERVIEW</Text>
            <Pressable onPress={() => setFilter('all')} hitSlop={8}>
              <Text style={styles.viewAll}>View all ›</Text>
            </Pressable>
          </View>
          <View style={styles.subjectList}>
            {visibleSubjects.map((s) => (
              <GlassSurface
                key={s.subject}
                tier="primary"
                borderRadius={tokens.radius.md}
                onPress={() => setDrill({ subject: s.subject })}
                accessibilityRole="button"
                accessibilityLabel={`${SUBJECT_LABEL[s.subject]}, mastery ${s.mastery}%`}
                style={styles.subjectRow}
              >
                <SubjectIcon subject={s.subject} size="md" />
                <View style={styles.subjectMeta}>
                  <Text style={styles.subjectName}>{SUBJECT_LABEL[s.subject]}</Text>
                  <Text style={styles.subjectMasteryLabel}>Mastery {s.mastery}%</Text>
                  <ProgressBar
                    progress={s.mastery / 100}
                    subject={s.subject}
                    height={5}
                    style={styles.subjectBar}
                  />
                </View>
                <View style={styles.topicCountCol}>
                  <Text style={styles.topicCount}>
                    {s.topics.length}/10 Topics
                  </Text>
                  <Text style={styles.topicSub}>recommended</Text>
                </View>
              </GlassSurface>
            ))}
            {visibleSubjects.length === 0 && (
              <EmptyState
                icon={Layers}
                title="Nothing to show"
                message="No subjects match this filter yet."
              />
            )}
          </View>
        </View>

        {/* Recommended for you */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>RECOMMENDED FOR YOU</Text>
            <X size={14} color={tokens.text.tertiary} strokeWidth={2} />
          </View>
          <View style={styles.recList}>
            {weakAreas.slice(0, 3).map((w) => (
              <GlassSurface
                key={`${w.subject}-${w.topic}`}
                tier="primary"
                borderRadius={tokens.radius.md}
                onPress={() => setQuizOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={`Practice ${w.topic}`}
                style={styles.recRow}
              >
                <View style={styles.recIconBox}>
                  <BookOpen size={15} color={tokens.subject[w.subject]} strokeWidth={2} />
                </View>
                <View style={styles.recMeta}>
                  <Text style={styles.recTitle} numberOfLines={1}>
                    Revise {w.topic}
                  </Text>
                  <Text style={styles.recSub}>
                    {w.mastery < 50 ? 'High' : 'Medium'} priority ·{' '}
                    {w.mastery < 50 ? 'Weak area' : 'Strengthen'}
                  </Text>
                </View>
                <ChevronRight size={16} color={tokens.text.tertiary} strokeWidth={2} />
              </GlassSurface>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Subject deep-dive: Subject -> Topics -> concepts -> weak areas -> flashcards -> quiz */}
      <Modal visible={drill !== null} animationType="slide" onRequestClose={() => setDrill(null)}>
        {drill && (
          <SubjectDeepDive
            subjectKey={drill.subject}
            onClose={() => setDrill(null)}
            onStartQuiz={() => {
              setDrill(null);
              setQuizOpen(true);
            }}
          />
        )}
      </Modal>

      {/* Quiz modal: question, options, selected/correct states, progress, next */}
      <Modal visible={quizOpen} animationType="slide" onRequestClose={() => setQuizOpen(false)}>
        <View style={[styles.quizScreen, { paddingTop: insets.top + tokens.space[4] }]}>
          <View style={styles.quizHead}>
            <View style={styles.quizMeta}>
              <SubjectIcon subject={question.subject} size="sm" />
              <View>
                <Text style={styles.quizTopic}>{question.topic}</Text>
                <Text style={styles.quizSub}>{question.masteryNote}</Text>
              </View>
            </View>
            <GlassSurface
              tier="floating"
              borderRadius={tokens.radius.pill}
              onPress={() => setQuizOpen(false)}
              accessibilityLabel="Close quiz"
              style={styles.quizClose}
            >
              <X size={16} color={tokens.text.primary} strokeWidth={2} />
            </GlassSurface>
          </View>

          <Text style={styles.quizPrompt}>{question.prompt}</Text>

          <View style={styles.quizOptions}>
            {question.options.map((opt, i) => {
              let state: 'unanswered' | 'selected' | 'correct' | 'incorrect' = 'unanswered';
              if (graded) {
                if (i === question.correctIndex) state = 'correct';
                else if (i === selected) state = 'incorrect';
              } else if (selected === i) {
                state = 'selected';
              }
              return (
                <QuizOption
                  key={opt}
                  label={opt}
                  optionKey={String.fromCharCode(65 + i)}
                  state={state}
                  onPress={() => answer(i)}
                  disabled={graded}
                />
              );
            })}
          </View>

          {graded && (
            <Text style={styles.quizFeedback}>
              {selected === question.correctIndex
                ? 'Correct — mastery trending up.'
                : `Not quite. The answer is ${String.fromCharCode(65 + question.correctIndex)}.`}
            </Text>
          )}

          <View style={styles.quizFooter}>
            <View style={styles.quizDots}>
              {QUIZ_QUESTIONS.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.quizDot,
                    i < qIndex && styles.quizDotDone,
                    i === qIndex && styles.quizDotCurrent,
                  ]}
                />
              ))}
            </View>
            <GlassButton
              title={graded ? (qIndex < QUIZ_QUESTIONS.length - 1 ? 'Next' : 'Finish') : 'Check'}
              icon={graded ? undefined : Check}
              variant="primary"
              size="lg"
              fullWidth
              disabled={!graded && selected === null}
              onPress={graded ? nextQuestion : grade}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Subject deep-dive screen (reference: "STUDY DEEP DIVE (Mathematics)")
// ---------------------------------------------------------------------------

function SubjectDeepDive({
  subjectKey,
  onClose,
  onStartQuiz,
}: {
  subjectKey: SubjectKey;
  onClose: () => void;
  onStartQuiz: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);
  const { subjects } = useStudy();
  const data = subjects.find((s) => s.subject === subjectKey);

  const [tab, setTab] = useState<'topics' | 'concepts' | 'weak' | 'flashcards'>('topics');
  const [cardSide, setCardSide] = useState<'q' | 'a'>('q');

  if (!data) return null;

  const flashcards = data.topics.slice(0, 3).map((t) => ({
    q: `What are the key ideas of ${t.name}?`,
    a: `${t.name}: mastery at ${t.mastery}% across ${t.questions} practice questions. Focus on the derivations.`,
  }));
  const cardIndex = 0;

  return (
    <View style={[styles.drillScreen, { paddingTop: insets.top + tokens.space[4] }]}>
      <View style={styles.drillHead}>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={onClose}
          accessibilityLabel="Back to study"
          style={styles.drillBack}
        >
          <ChevronLeft size={18} color={tokens.text.primary} strokeWidth={2} />
        </GlassSurface>
        <View style={styles.drillMeta}>
          <SubjectIcon subject={subjectKey} size="sm" />
          <Text style={styles.drillTitle}>{SUBJECT_LABEL[subjectKey]}</Text>
        </View>
        <Text style={styles.drillMastery}>{data.mastery}%</Text>
      </View>

      {/* Tabs: Topics / Concepts / Weak Areas / Flashcards */}
      <View style={styles.drillTabs}>
        {(
          [
            ['topics', 'Topics'],
            ['concepts', 'Concepts'],
            ['weak', 'Weak Areas'],
            ['flashcards', 'Flashcards'],
          ] as const
        ).map(([key, label]) => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === key }}
            style={[styles.drillTab, tab === key && styles.drillTabActive]}
          >
            <Text style={[styles.drillTabText, tab === key && styles.drillTabTextActive]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.drillBody} showsVerticalScrollIndicator={false}>
        {tab === 'topics' &&
          data.topics.map((t, i) => (
            <View key={t.id} style={styles.topicRow}>
              <Text style={styles.topicIndex}>{i + 1}.</Text>
              <Text style={styles.topicName} numberOfLines={1}>
                {t.name}
              </Text>
              <View style={styles.topicBarWrap}>
                <ProgressBar progress={t.mastery / 100} subject={subjectKey} height={5} />
              </View>
              <Text style={styles.topicCountSmall}>
                {t.questions}/20
              </Text>
            </View>
          ))}

        {tab === 'concepts' && (
          <View style={styles.conceptList}>
            {data.topics.flatMap((t) =>
              t.mastery < 60
                ? [
                    <GlassSurface
                      key={t.id}
                      tier="primary"
                      borderRadius={tokens.radius.md}
                      style={styles.conceptRow}
                    >
                      <CircleAlert size={15} color={tokens.accent.warning} strokeWidth={2} />
                      <Text style={styles.conceptText}>
                        {t.name} — needs review ({t.mastery}% mastery)
                      </Text>
                    </GlassSurface>,
                  ]
                : [],
            )}
          </View>
        )}

        {tab === 'weak' &&
          data.topics
            .filter((t) => t.mastery < 60)
            .map((t) => (
              <GlassSurface key={t.id} tier="primary" style={styles.conceptRow} borderRadius={tokens.radius.md}>
                <CircleAlert size={15} color={tokens.accent.error} strokeWidth={2} />
                <View style={styles.recMeta}>
                  <Text style={styles.conceptText}>{t.name}</Text>
                  <Text style={styles.conceptSub}>{t.mastery}% mastery · {t.questions} questions</Text>
                </View>
              </GlassSurface>
            ))}

        {tab === 'flashcards' && flashcards.length > 0 && (
          <View style={styles.flashWrap}>
            <Pressable
              onPress={() => setCardSide((s) => (s === 'q' ? 'a' : 'q'))}
              accessibilityRole="button"
              accessibilityLabel="Flip flashcard"
              style={styles.flashCard}
            >
              <Text style={styles.flashLabel}>{cardSide === 'q' ? 'QUESTION' : 'ANSWER'}</Text>
              <Text style={styles.flashText}>
                {cardSide === 'q' ? flashcards[cardIndex]!.q : flashcards[cardIndex]!.a}
              </Text>
              <Text style={styles.flashHint}>Tap to flip</Text>
            </Pressable>
            <Text style={styles.flashCounter}>
              1 / {flashcards.length}
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.drillFooter, { paddingBottom: insets.bottom + tokens.space[4] }]}>
        <GlassButton
          title="Start Recommended Topic"
          variant="primary"
          size="lg"
          fullWidth
          onPress={onStartQuiz}
        />
      </View>
    </View>
  );
}

const makeStyles = (t: Tokens) =>
  StyleSheet.create({
    screen: { flex: 1 },
    content: {
      paddingHorizontal: t.space[4],
      paddingBottom: t.space[10] * 2,
      gap: t.space[4],
    },
    masteryCard: {
      padding: t.space[4],
      gap: t.space[1],
    },
    masteryLabel: {
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 0.6,
      color: t.text.secondary,
    },
    masteryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    masteryValue: {
      fontSize: 52,
      fontWeight: '300',
      color: t.text.primary,
      fontVariant: ['tabular-nums'],
      lineHeight: 58,
    },
    deltaText: {
      fontSize: t.font.label.size,
      fontWeight: '500',
      color: t.accent.success,
    },
    filterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[1],
    },
    filterBtn: {
      width: 32,
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 'auto',
    },
    section: { gap: t.space[2] },
    sectionHead: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    sectionTitle: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.8,
      color: t.text.secondary,
    },
    viewAll: {
      fontSize: t.font.label.size,
      color: t.text.tertiary,
    },
    subjectList: { gap: t.space[2] },
    subjectRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[3],
      padding: t.space[3],
    },
    subjectMeta: {
      flex: 1,
      gap: 3,
    },
    subjectName: {
      fontSize: 13.5,
      fontWeight: '600',
      color: t.text.primary,
    },
    subjectMasteryLabel: {
      fontSize: 10.5,
      color: t.text.tertiary,
    },
    subjectBar: {},
    topicCountCol: {
      alignItems: 'flex-end',
      gap: 1,
    },
    topicCount: {
      fontSize: 11,
      fontWeight: '600',
      color: t.text.secondary,
      fontVariant: ['tabular-nums'],
    },
    topicSub: {
      fontSize: 9.5,
      color: t.text.tertiary,
    },
    recList: { gap: t.space[2] },
    recRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[3],
      padding: t.space[3],
    },
    recIconBox: {
      width: 30,
      height: 30,
      borderRadius: 9,
      backgroundColor: t.glass.fillInteractive,
      alignItems: 'center',
      justifyContent: 'center',
    },
    recMeta: { flex: 1, gap: 1 },
    recTitle: {
      fontSize: 12.5,
      fontWeight: '600',
      color: t.text.primary,
    },
    recSub: {
      fontSize: 10.5,
      color: t.text.tertiary,
    },
    drillScreen: {
      flex: 1,
      paddingHorizontal: t.space[4],
      backgroundColor: t.background.stops[0],
    },
    drillHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[3],
    },
    drillBack: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
    },
    drillMeta: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
    },
    drillTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: t.text.primary,
    },
    drillMastery: {
      fontSize: 20,
      fontWeight: '300',
      color: t.text.primary,
      fontVariant: ['tabular-nums'],
    },
    drillTabs: {
      flexDirection: 'row',
      gap: t.space[1],
      marginTop: t.space[3],
      backgroundColor: t.glass.fill,
      borderRadius: t.radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
      padding: 3,
    },
    drillTab: {
      flex: 1,
      paddingVertical: t.space[2],
      borderRadius: t.radius.sm,
      alignItems: 'center',
    },
    drillTabActive: {
      backgroundColor: t.glass.fillInteractive,
    },
    drillTabText: {
      fontSize: 10.5,
      fontWeight: '500',
      color: t.text.tertiary,
    },
    drillTabTextActive: {
      color: t.text.primary,
      fontWeight: '600',
    },
    drillBody: {
      paddingVertical: t.space[4],
      gap: t.space[2],
      paddingBottom: t.space[8],
    },
    topicRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
      backgroundColor: t.glass.fill,
      borderRadius: t.radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
      padding: t.space[3],
    },
    topicIndex: {
      fontSize: 12,
      color: t.text.tertiary,
      fontVariant: ['tabular-nums'],
      width: 16,
    },
    topicName: {
      flex: 1,
      fontSize: 12.5,
      fontWeight: '500',
      color: t.text.primary,
    },
    topicBarWrap: { width: 72 },
    topicCountSmall: {
      fontSize: 10.5,
      color: t.text.secondary,
      fontVariant: ['tabular-nums'],
      width: 36,
      textAlign: 'right',
    },
    conceptList: { gap: t.space[2] },
    conceptRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[3],
      padding: t.space[3],
    },
    conceptText: {
      flex: 1,
      fontSize: 12.5,
      color: t.text.primary,
    },
    conceptSub: {
      fontSize: 10.5,
      color: t.text.tertiary,
    },
    flashWrap: { gap: t.space[3] },
    flashCard: {
      borderRadius: t.radius.lg,
      backgroundColor: t.glass.fill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
      padding: t.space[5],
      minHeight: 220,
      alignItems: 'center',
      justifyContent: 'center',
      gap: t.space[3],
    },
    flashLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 1,
      color: t.text.tertiary,
    },
    flashText: {
      fontSize: 15,
      lineHeight: 22,
      color: t.text.primary,
      textAlign: 'center',
    },
    flashHint: {
      fontSize: 10.5,
      color: t.text.tertiary,
    },
    flashCounter: {
      textAlign: 'center',
      fontSize: 11,
      color: t.text.tertiary,
    },
    drillFooter: {
      paddingTop: t.space[3],
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: t.glass.border,
    },
    quizScreen: {
      flex: 1,
      paddingHorizontal: t.space[4],
      backgroundColor: t.background.stops[0],
    },
    quizHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    quizMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
    },
    quizTopic: {
      fontSize: 13.5,
      fontWeight: '600',
      color: t.text.primary,
    },
    quizSub: {
      fontSize: 10.5,
      color: t.text.tertiary,
    },
    quizClose: {
      width: 34,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
    },
    quizPrompt: {
      fontSize: 15,
      lineHeight: 22,
      fontWeight: '500',
      color: t.text.primary,
      marginTop: t.space[4],
    },
    quizOptions: {
      gap: t.space[2],
      marginTop: t.space[4],
    },
    quizFeedback: {
      fontSize: 12,
      fontWeight: '500',
      color: t.text.secondary,
      marginTop: t.space[3],
    },
    quizFooter: {
      marginTop: 'auto',
      gap: t.space[3],
      paddingBottom: t.space[6],
      paddingTop: t.space[4],
    },
    quizDots: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: t.space[1],
    },
    quizDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: t.glass.fillInteractive,
    },
    quizDotDone: {
      backgroundColor: t.accent.success,
    },
    quizDotCurrent: {
      backgroundColor: t.accent.primaryStart,
    },
  });
