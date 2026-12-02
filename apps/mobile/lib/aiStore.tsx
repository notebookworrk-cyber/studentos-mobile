import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { SubjectKey } from '@studentos/shared-types';
import { useProfile } from './profileStore';

/**
 * AI Hub state: chat thread, quick actions, recent files, and the file
 * processing pipeline. Responses are canned for now — swap `respond()` for the
 * real StudentOS AI gateway without touching the UI.
 */

export type ChatRole = 'user' | 'ai';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  /** Optional structured card content rendered under an AI message */
  card?: {
    title: string;
    bullets: string[];
    visualization?: 'graph' | 'none';
    convertToNotes?: boolean;
  };
  createdAt: number;
}

export type FileStage = 'extracting' | 'notes' | 'flashcards' | 'quiz' | 'done';

export interface ProcessedFile {
  id: string;
  name: string;
  size: string;
  pages: number;
  stage: FileStage;
  /** 0-100 pipeline progress */
  progress: number;
  subject?: SubjectKey;
}

export interface RecentFile {
  id: string;
  name: string;
  size: string;
  kind: 'pdf' | 'notes' | 'sheet';
  subject: string;
}

interface AiContextValue {
  messages: ChatMessage[];
  send: (text: string) => void;
  thinking: boolean;
  clear: () => void;
  recentFiles: RecentFile[];
  /** Active file pipeline, if any */
  processing: ProcessedFile | null;
  startFileProcessing: (name: string) => void;
  resetProcessing: () => void;
  suggestionUsed: (label: string) => void;
  usedSuggestions: string[];
}

const AiContext = createContext<AiContextValue | null>(null);

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const RECENT_FILES: RecentFile[] = [
  { id: 'f1', name: 'Class 11 Physics.pdf', size: '2.4 MB', kind: 'pdf', subject: 'Physics' },
  { id: 'f2', name: 'Chemistry Notes.pdf', size: '1.5 MB', kind: 'notes', subject: 'Chemistry' },
  { id: 'f3', name: 'Physics Formula Sheet', size: '1.2 MB', kind: 'sheet', subject: 'Physics' },
];

/** The reference's "Suggested for you" rows. */
export const SUGGESTIONS = [
  { id: 's1', label: 'Explain Photosynthesis in simple words', meta: 'Biology' },
  { id: 's2', label: 'Make a quiz on Quadratic Equations', meta: 'Mathematics' },
  { id: 's3', label: 'Create notes from my uploaded PDF', meta: 'Physics' },
  { id: 's4', label: 'Help me plan for my exams', meta: 'Planner' },
] as const;

// Canned responses keyed by loose keyword match. The real gateway replaces this.
function respond(text: string, name: string): ChatMessage {
  const lower = text.toLowerCase();
  const base = { id: makeId(), role: 'ai' as const, createdAt: Date.now() };

  if (lower.includes('photosynthesis')) {
    return {
      ...base,
      text: `Here's a summary of Photosynthesis, ${name}:`,
      card: {
        title: 'Photosynthesis',
        bullets: [
          'Light-dependent reactions',
          'Dark reactions',
          'Nature of roots',
          'Graphical representation',
        ],
        visualization: 'graph',
        convertToNotes: true,
      },
    };
  }
  if (lower.includes('quiz')) {
    return {
      ...base,
      text: 'I have put together a 5-question quiz on Quadratic Equations. It starts at medium difficulty and adapts to your answers.',
      card: {
        title: 'Quiz ready',
        bullets: ['5 questions · adaptive', 'Estimated time: 6 min', 'Mastery impact: +4% potential'],
      },
    };
  }
  if (lower.includes('plan') || lower.includes('exam')) {
    return {
      ...base,
      text: 'Based on your mastery levels, I would weight Mathematics and Chemistry higher this week:',
      card: {
        title: 'Exam plan',
        bullets: [
          'Mon: Quadratic Equations practice (30 min)',
          'Tue: Chemical Bonding review (25 min)',
          'Wed: Physics numericals (30 min)',
          'Fri: Mixed quiz (20 min)',
        ],
      },
    };
  }
  if (lower.includes('pdf') || lower.includes('note')) {
    return {
      ...base,
      text: 'Upload the PDF and I will extract the content, generate structured notes, flashcards and a quiz from it.',
      card: {
        title: 'Pipeline',
        bullets: ['Extract content', 'Generate notes', 'Create flashcards', 'Build quiz'],
      },
    };
  }
  return {
    ...base,
    text: `Got it, ${name}. I looked at your recent mastery data and your strongest gains this week came from Biology. Want me to build a short revision set for your weakest topic instead?`,
  };
}

export function AiProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const [processing, setProcessing] = useState<ProcessedFile | null>(null);
  const [usedSuggestions, setUsedSuggestions] = useState<string[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  // Read once from the persisted profile so responses greet the actual user.
  const userName = useProfile().profile.name.trim() || 'there';

  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const userMsg: ChatMessage = {
        id: makeId(),
        role: 'user',
        text: trimmed,
        createdAt: Date.now(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setThinking(true);

      // Simulated latency; the real gateway swaps in here.
      setTimeout(() => {
        setMessages((prev) => [...prev, respond(trimmed, userName)]);
        setThinking(false);
      }, 900);
    },
    [userName],
  );

  const startFileProcessing = useCallback((name: string) => {
    const file: ProcessedFile = {
      id: makeId(),
      name,
      size: '2.4 MB',
      pages: 24,
      stage: 'extracting',
      progress: 0,
      subject: 'math',
    };
    setProcessing(file);

    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setProcessing((prev) => {
        if (!prev) return prev;
        const next = Math.min(100, prev.progress + 4);
        const stage: FileStage =
          next < 25 ? 'extracting' : next < 55 ? 'notes' : next < 80 ? 'flashcards' : 'quiz';
        if (next >= 100) {
          if (timer.current) clearInterval(timer.current);
          return { ...prev, progress: 100, stage: 'done' };
        }
        return { ...prev, progress: next, stage };
      });
    }, 220);
  }, []);

  const resetProcessing = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    setProcessing(null);
  }, []);

  const suggestionUsed = useCallback((label: string) => {
    setUsedSuggestions((prev) => (prev.includes(label) ? prev : [...prev, label]));
  }, []);

  const clear = useCallback(() => setMessages([]), []);

  const value = useMemo<AiContextValue>(
    () => ({
      messages,
      send,
      thinking,
      clear,
      recentFiles: RECENT_FILES,
      processing,
      startFileProcessing,
      resetProcessing,
      suggestionUsed,
      usedSuggestions,
    }),
    [messages, send, thinking, clear, processing, startFileProcessing, resetProcessing, suggestionUsed, usedSuggestions],
  );

  return <AiContext.Provider value={value}>{children}</AiContext.Provider>;
}

export function useAi(): AiContextValue {
  const ctx = useContext(AiContext);
  if (!ctx) throw new Error('useAi must be used inside AiProvider');
  return ctx;
}
