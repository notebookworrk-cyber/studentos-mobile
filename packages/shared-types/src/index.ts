// @studentos/shared-types - Domain types shared by the mobile app and the API.
// Types only: no runtime values, so this package ships source and never builds.

/** The six subjects the app tracks. Matches the design-token subject keys. */
export type SubjectKey = 'math' | 'physics' | 'chemistry' | 'biology' | 'english' | 'history';

/** Mastery is 0-100. Computed server-side only - never on the client. */
export type MasteryLevel = number;

export type Difficulty = 'easy' | 'medium' | 'hard';

/** How the learner answered a question. Drives mastery deltas. */
export type AnswerOutcome = 'correct' | 'partial' | 'incorrect' | 'skipped';

export type StudyMode = 'review' | 'practice' | 'exam';

/** A single block of generated study time. */
export interface StudyBlock {
  id: string;
  subject: SubjectKey;
  /** ISO date (YYYY-MM-DD) this block belongs to. */
  date: string;
  /** Start time in minutes from midnight. */
  startMinute: number;
  durationMinutes: number;
  mode: StudyMode;
  /** Topics/chapter refs the block covers. */
  topicIds: string[];
  completed: boolean;
}

export interface DailyPlan {
  studentId: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  availableMinutes: number;
  blocks: StudyBlock[];
  /**
   * Subject the plan is focused on, when the user asked to bias generation.
   * NOTE: spec Conflict #1 - Section 1's PlannerService.generateDailyPlan
   * has no subject param, so the server may ignore this until resolved.
   */
  focusSubjectId?: SubjectKey;
}

export interface SubjectMastery {
  subject: SubjectKey;
  mastery: MasteryLevel;
  /** ISO timestamp of the last completed session for this subject. */
  lastPracticedAt: string | null;
  /** Consecutive correct answers, for streak display. */
  streak: number;
}

export interface Attempt {
  id: string;
  questionId: string;
  subject: SubjectKey;
  outcome: AnswerOutcome;
  /** Milliseconds taken. */
  durationMs: number;
  attemptedAt: string;
}

/** Daily activity cell for the heatmap grid. */
export interface ActivityDay {
  /** ISO date (YYYY-MM-DD). */
  date: string;
  minutesStudied: number;
  questionsAnswered: number;
}

/**
 * Origin of a note. AI-generated is orthogonal to the other three in the spec,
 * but is kept in the union so the corner tag renders one shape only.
 */
export type NoteKind = 'quick' | 'lecture' | 'revision' | 'ai';

export interface Note {
  id: string;
  subject: SubjectKey;
  title: string;
  body: string;
  updatedAt: string;
  pinned: boolean;
  kind?: NoteKind;
  /** Concept this note is linked to; unlinked notes show no chip row. */
  conceptId?: string;
}

/** The five-state model every UI component in the design system must implement. */
export type UIState = 'default' | 'hover' | 'pressed' | 'disabled' | 'loading';
