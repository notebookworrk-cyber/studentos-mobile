import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { SubjectKey } from '@studentos/shared-types';

/**
 * Local calendar events for the Calendar tab. Persisted offline like notes;
 * a backend sync layer can replace the storage calls without touching UI.
 */

export type EventKind = 'class' | 'study' | 'exam' | 'break' | 'lab' | 'gym' | 'reminder';

export interface CalEvent {
  id: string;
  /** ISO date (YYYY-MM-DD) */
  date: string;
  title: string;
  /** Minutes from midnight */
  startMinute: number;
  durationMinutes: number;
  subject?: SubjectKey;
  kind: EventKind;
  completed?: boolean;
}

interface CalendarContextValue {
  events: CalEvent[];
  ready: boolean;
  /** Events for one ISO date, ordered by start time */
  forDate: (date: string) => CalEvent[];
  add: (event: Omit<CalEvent, 'id'>) => void;
  remove: (id: string) => void;
  toggleComplete: (id: string) => void;
  /** Minutes studied across the heatmap window, by ISO date */
  activityByDate: (date: string) => number;
}

const STORAGE_KEY = 'studentos.calendar.v1';

const CalendarContext = createContext<CalendarContextValue | null>(null);

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const pad2 = (n: number): string => String(n).padStart(2, '0');

/** ISO date for today minus `daysAgo`, local time. */
export function isoDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function todayIso(): string {
  return isoDaysAgo(0);
}

/** Kind -> reference's event-card hue (subjects use the subject token). */
export const KIND_TINT: Record<EventKind, string> = {
  class: '#5b6ef5',
  study: '#8b5cf6',
  exam: '#ef4444',
  break: '#10b981',
  lab: '#06b6d4',
  gym: '#f59e0b',
  reminder: '#94a3b8',
};

// Seed mirrors the reference Calendar screen: a believable school day.
const SEED: CalEvent[] = [
  { id: 'seed-math', date: todayIso(), title: 'Mathematics Class', startMinute: 8 * 60 + 30, durationMinutes: 60, subject: 'math', kind: 'class' },
  { id: 'seed-physics', date: todayIso(), title: 'Physics Class', startMinute: 10 * 60, durationMinutes: 60, subject: 'physics', kind: 'class' },
  { id: 'seed-study', date: todayIso(), title: 'Study Session', startMinute: 11 * 60 + 30, durationMinutes: 90, subject: 'math', kind: 'study' },
  { id: 'seed-chem', date: todayIso(), title: 'Chemistry Class', startMinute: 13 * 60, durationMinutes: 60, subject: 'chemistry', kind: 'class' },
  { id: 'seed-library', date: todayIso(), title: 'Library Time', startMinute: 15 * 60, durationMinutes: 60, kind: 'study' },
  { id: 'seed-english', date: todayIso(), title: 'English Class', startMinute: 17 * 60, durationMinutes: 60, subject: 'english', kind: 'class' },
  { id: 'seed-gym', date: todayIso(), title: 'Gym Break', startMinute: 19 * 60, durationMinutes: 60, kind: 'gym' },
  { id: 'seed-lab', date: isoDaysAgo(6), title: 'Chemistry Lab', startMinute: 10 * 60, durationMinutes: 120, subject: 'chemistry', kind: 'lab', completed: true },
  { id: 'seed-test', date: isoDaysAgo(4), title: 'Math Test', startMinute: 9 * 60, durationMinutes: 60, subject: 'math', kind: 'exam', completed: true },
];

// Deterministic pseudo-activity for the heatmap until real sessions land.
function seedActivity(date: string): number {
  const d = new Date(`${date}T12:00:00`);
  if (Number.isNaN(d.getTime())) return 0;
  const dow = d.getDay();
  // Weekends lighter, weekdays fuller, some days empty.
  const base = [30, 85, 60, 110, 75, 45, 15][dow] ?? 40;
  const wobble = (d.getDate() * 37) % 40;
  return Math.max(0, base + wobble - 20);
}

export function CalendarProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<CalEvent[]>(SEED);
  const [ready, setReady] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!cancelled && raw) {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) setEvents(parsed as CalEvent[]);
        }
      } catch {
        // Corrupt storage must not block the app; keep seed data.
      } finally {
        if (!cancelled) {
          hydrated.current = true;
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(events)).catch(() => {});
  }, [events]);

  const forDate = useCallback(
    (date: string) =>
      events
        .filter((e) => e.date === date)
        .sort((a, b) => a.startMinute - b.startMinute),
    [events],
  );

  const add = useCallback((event: Omit<CalEvent, 'id'>) => {
    setEvents((prev) => [...prev, { ...event, id: makeId() }]);
  }, []);

  const remove = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, completed: !e.completed } : e)));
  }, []);

  const activityByDate = useCallback(
    (date: string) => {
      const fromEvents = events
        .filter((e) => e.date === date && e.completed)
        .reduce((sum, e) => sum + e.durationMinutes, 0);
      // Seed activity only counts before real events exist for that day.
      return fromEvents > 0 ? fromEvents : seedActivity(date);
    },
    [events],
  );

  const value = useMemo<CalendarContextValue>(
    () => ({ events, ready, forDate, add, remove, toggleComplete, activityByDate }),
    [events, ready, forDate, add, remove, toggleComplete, activityByDate],
  );

  return <CalendarContext.Provider value={value}>{children}</CalendarContext.Provider>;
}

export function useCalendar(): CalendarContextValue {
  const ctx = useContext(CalendarContext);
  if (!ctx) throw new Error('useCalendar must be used inside CalendarProvider');
  return ctx;
}
