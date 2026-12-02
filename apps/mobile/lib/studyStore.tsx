import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { SubjectKey } from '@studentos/shared-types';

/**
 * Study screen data: per-subject mastery, topics and their mastery, quiz
 * generation and answering, and the recommendation engine. In-memory for now
 * (matches the reference's demo content); a server-backed implementation can
 * swap this store out behind the same hook interface.
 */

export interface Topic {
  id: string;
  name: string;
  /** 0-100 */
  mastery: number;
  questions: number;
}

export interface SubjectStudy {
  subject: SubjectKey;
  /** 0-100 overall mastery */
  mastery: number;
  /** 0-100 change this week (can be negative) */
  weeklyDelta: number;
  topics: Topic[];
  /** Topics the engine recommends studying next */
  recommended: string[];
}

export interface QuizQuestion {
  id: string;
  subject: SubjectKey;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  difficulty: 'easy' | 'medium' | 'hard';
  /** Index shown in the reference's quiz preview meta line */
  masteryNote: string;
}

interface StudyContextValue {
  subjects: SubjectStudy[];
  overallMastery: number;
  weeklyDelta: number;
  /** Mastery sparkline points, oldest first */
  trend: number[];
  weakAreas: { subject: SubjectKey; topic: string; mastery: number }[];
  /** Filtered subjects for the All / Weak Areas / Recommended chips */
  filtered: (filter: 'all' | 'weak' | 'recommended') => SubjectStudy[];
  recordQuizAnswer: (questionId: string, correct: boolean) => void;
  /** 1..4 session index for focus mode */
  focusSession: number;
  nextFocusSession: () => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

// Demo content mirroring the reference's Study screen numbers so the UI can be
// compared side-by-side. Replaced by server mastery when the backend lands.
const SUBJECTS: SubjectStudy[] = [
  {
    subject: 'math',
    mastery: 72,
    weeklyDelta: 4,
    topics: [
      { id: 'quad', name: 'Quadratic Equations', mastery: 60, questions: 20 },
      { id: 'poly', name: 'Polynomials', mastery: 62, questions: 16 },
      { id: 'ap', name: 'Arithmetic Progressions', mastery: 50, questions: 14 },
      { id: 'coord', name: 'Coordinate Geometry', mastery: 64, questions: 16 },
      { id: 'trig', name: 'Trigonometry', mastery: 58, questions: 12 },
      { id: 'mat', name: 'Matrices & Determinants', mastery: 40, questions: 10 },
    ],
    recommended: ['Quadratic Equations', 'Matrices & Determinants'],
  },
  {
    subject: 'physics',
    mastery: 65,
    weeklyDelta: 3,
    topics: [
      { id: 'laws', name: "Laws of Motion", mastery: 68, questions: 18 },
      { id: 'grav', name: 'Gravitation', mastery: 60, questions: 12 },
      { id: 'optics', name: 'Optics', mastery: 66, questions: 14 },
      { id: 'em', name: 'Electromagnetism', mastery: 55, questions: 10 },
    ],
    recommended: ['Electromagnetism'],
  },
  {
    subject: 'chemistry',
    mastery: 58,
    weeklyDelta: -2,
    topics: [
      { id: 'bond', name: 'Chemical Bonding', mastery: 62, questions: 17 },
      { id: 'struct', name: 'Atomic Structure', mastery: 54, questions: 15 },
      { id: 'equil', name: 'Equilibrium', mastery: 48, questions: 12 },
      { id: 'organic', name: 'Organic Basics', mastery: 45, questions: 9 },
    ],
    recommended: ['Equilibrium', 'Organic Basics'],
  },
  {
    subject: 'biology',
    mastery: 70,
    weeklyDelta: 5,
    topics: [
      { id: 'photo', name: 'Photosynthesis', mastery: 74, questions: 16 },
      { id: 'cell', name: 'Cell Structure', mastery: 70, questions: 18 },
      { id: 'genetics', name: 'Genetics', mastery: 62, questions: 12 },
    ],
    recommended: ['Genetics'],
  },
  {
    subject: 'english',
    mastery: 60,
    weeklyDelta: 2,
    topics: [
      { id: 'grammar', name: 'Grammar', mastery: 64, questions: 20 },
      { id: 'comp', name: 'Comprehension', mastery: 58, questions: 14 },
      { id: 'essay', name: 'Essay Writing', mastery: 55, questions: 8 },
    ],
    recommended: ['Essay Writing'],
  },
  {
    subject: 'history',
    mastery: 60,
    weeklyDelta: 1,
    topics: [
      { id: 'rev', name: 'The French Revolution', mastery: 63, questions: 15 },
      { id: 'ww2', name: 'World War II', mastery: 57, questions: 12 },
    ],
    recommended: ['World War II'],
  },
];

const QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    subject: 'math',
    topic: 'Quadratic Equations',
    prompt:
      'If the roots of a quadratic equation 5x² − 6x + 6 = 0 are α and β, what is the value of α² + β²?',
    options: ['13', '15', '25', '31'],
    correctIndex: 1,
    difficulty: 'medium',
    masteryNote: '1 / 10 · Medium',
  },
  {
    id: 'q2',
    subject: 'math',
    topic: 'Quadratic Equations',
    prompt: 'What is the discriminant of the equation x² − 4x + 4 = 0?',
    options: ['0', '4', '8', '16'],
    correctIndex: 0,
    difficulty: 'easy',
    masteryNote: '2 / 10 · Easy',
  },
  {
    id: 'q3',
    subject: 'math',
    topic: 'Quadratic Equations',
    prompt: 'Which method completes the square for x² + 6x + 5 = 0?',
    options: [
      'Add and subtract 9',
      'Add and subtract 6',
      'Factorise directly',
      'Use the quadratic formula only',
    ],
    correctIndex: 0,
    difficulty: 'medium',
    masteryNote: '3 / 10 · Medium',
  },
];

const TREND = [52, 55, 54, 58, 60, 62, 61, 64, 66, 68];

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [subjects, setSubjects] = useState<SubjectStudy[]>(SUBJECTS);
  const [focusSession, setFocusSession] = useState(1);

  const overallMastery = useMemo(
    () =>
      Math.round(
        subjects.reduce((sum, s) => sum + s.mastery, 0) / Math.max(1, subjects.length),
      ),
    [subjects],
  );

  const weeklyDelta = useMemo(
    () =>
      Math.round(
        subjects.reduce((sum, s) => sum + s.weeklyDelta, 0) / Math.max(1, subjects.length),
      ),
    [subjects],
  );

  const filtered = useCallback(
    (filter: 'all' | 'weak' | 'recommended') => {
      if (filter === 'all') return subjects;
      if (filter === 'weak')
        return [...subjects].sort((a, b) => a.mastery - b.mastery).slice(0, 3);
      return [...subjects].sort((a, b) => b.weeklyDelta - a.weeklyDelta).slice(0, 3);
    },
    [subjects],
  );

  const weakAreas = useMemo(() => {
    const all = subjects.flatMap((s) =>
      s.topics.map((t) => ({ subject: s.subject, topic: t.name, mastery: t.mastery })),
    );
    return all.sort((a, b) => a.mastery - b.mastery).slice(0, 4);
  }, [subjects]);

  // Each correct answer nudges the topic's mastery up (and wrong down slightly),
  // so the bars visibly respond to quiz play — the "real learning system" feel.
  const recordQuizAnswer = useCallback((questionId: string, correct: boolean) => {
    setSubjects((prev) =>
      prev.map((s) => {
        const topic = s.topics.find((t) =>
          QUESTIONS.some((q) => q.id === questionId && q.topic === t.name),
        );
        if (!topic) return s;
        const delta = correct ? 2 : -1;
        const topics = s.topics.map((t) =>
          t.id === topic.id
            ? { ...t, mastery: Math.max(0, Math.min(100, t.mastery + delta)), questions: t.questions + 1 }
            : t,
        );
        const newMastery = Math.round(
          topics.reduce((sum, t) => sum + t.mastery, 0) / Math.max(1, topics.length),
        );
        return { ...s, topics, mastery: newMastery };
      }),
    );
  }, []);

  const nextFocusSession = useCallback(() => {
    setFocusSession((s) => (s >= 4 ? 1 : s + 1));
  }, []);

  const value = useMemo<StudyContextValue>(
    () => ({
      subjects,
      overallMastery,
      weeklyDelta,
      trend: TREND,
      weakAreas,
      filtered,
      recordQuizAnswer,
      focusSession,
      nextFocusSession,
    }),
    [subjects, overallMastery, weeklyDelta, weakAreas, filtered, recordQuizAnswer, focusSession, nextFocusSession],
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy(): StudyContextValue {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used inside StudyProvider');
  return ctx;
}

export { QUESTIONS as QUIZ_QUESTIONS };
