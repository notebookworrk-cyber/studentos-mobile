import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { SubjectKey } from '@studentos/shared-types';

/**
 * Home dashboard state: time-card mode, today's plan, projects, focus prefs,
 * weather. Time-card mode persists; the rest is session state that a backend
 * replaces endpoint-by-endpoint behind the same hook.
 */

export type TimeCardMode = 'allinone' | 'weather' | 'screentime' | 'timedate';

export interface PlanItem {
  id: string;
  subject: SubjectKey;
  title: string;
  time: string;
  done: boolean;
}

export interface Project {
  id: string;
  name: string;
  progress: number;
}

export type WeatherCode = 'partlyCloudy' | 'clearDay' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'night';

interface HomeContextValue {
  timeCardMode: TimeCardMode;
  setTimeCardMode: (m: TimeCardMode) => void;
  plan: PlanItem[];
  togglePlanItem: (id: string) => void;
  projects: Project[];
  focusModeEnabled: boolean;
  setFocusModeEnabled: (v: boolean) => void;
  weather: { temp: number; code: WeatherCode; high: number; low: number };
  notifications: { id: string; title: string; body: string; time: string; kind: 'reminder' | 'quiz' | 'alert' | 'goal' }[];
  dismissNotification: (id: string) => void;
}

const HomeContext = createContext<HomeContextValue | null>(null);

const MODE_KEY = 'studentos.timecard.mode.v1';

const PLAN: PlanItem[] = [
  { id: 'p1', subject: 'math', title: 'Quadratic Equations', time: '9:00 AM - 10:30 AM', done: false },
  { id: 'p2', subject: 'physics', title: "Laws of Motion", time: '11:00 AM - 12:30 PM', done: true },
  { id: 'p3', subject: 'chemistry', title: 'Chemical Bonding', time: '2:00 PM - 3:30 PM', done: false },
  { id: 'p4', subject: 'english', title: 'Essay Writing Practice', time: '5:00 PM - 6:00 PM', done: false },
];

const NOTIFICATIONS = [
  { id: 'n1', title: 'Study Reminder', body: 'Time for Mathematics (30m session)', time: '5m ago', kind: 'reminder' as const },
  { id: 'n2', title: 'Quiz Completed', body: 'Great job! You scored 8/10', time: '30m ago', kind: 'quiz' as const },
  { id: 'n3', title: 'Weak Area Alert', body: 'Coordinate Geometry needs attention', time: '1h ago', kind: 'alert' as const },
  { id: 'n4', title: 'Daily Goal Achieved', body: 'You completed 6 tasks today!', time: '2h ago', kind: 'goal' as const },
];

export function HomeProvider({ children }: { children: React.ReactNode }) {
  const [timeCardMode, setTimeCardModeState] = useState<TimeCardMode>('allinone');
  const [plan, setPlan] = useState<PlanItem[]>(PLAN);
  const [focusModeEnabled, setFocusModeEnabled] = useState(false);
  const [hiddenNotifications, setHiddenNotifications] = useState<string[]>([]);

  useEffect(() => {
    void AsyncStorage.getItem(MODE_KEY)
      .then((raw) => {
        if (raw === 'allinone' || raw === 'weather' || raw === 'screentime' || raw === 'timedate') {
          setTimeCardModeState(raw);
        }
      })
      .catch(() => {});
  }, []);

  const setTimeCardMode = useCallback((m: TimeCardMode) => {
    setTimeCardModeState(m);
    void AsyncStorage.setItem(MODE_KEY, m).catch(() => {});
  }, []);

  const togglePlanItem = useCallback((id: string) => {
    setPlan((prev) => prev.map((p) => (p.id === id ? { ...p, done: !p.done } : p)));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setHiddenNotifications((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  // Memoized so context consumers don't re-render on unrelated state changes.
  const notifications = useMemo(
    () => NOTIFICATIONS.filter((n) => !hiddenNotifications.includes(n.id)),
    [hiddenNotifications],
  );

  const projects = useMemo<Project[]>(
    () => [
      { id: 'pr1', name: 'Thermodynamics Project', progress: 0.6 },
      { id: 'pr2', name: 'History Essay', progress: 0.3 },
    ],
    [],
  );

  const weather = useMemo(
    () => ({ temp: 28, code: 'partlyCloudy' as WeatherCode, high: 31, low: 22 }),
    [],
  );

  const value = useMemo<HomeContextValue>(
    () => ({
      timeCardMode,
      setTimeCardMode,
      plan,
      togglePlanItem,
      projects,
      focusModeEnabled,
      setFocusModeEnabled,
      weather,
      notifications,
      dismissNotification,
    }),
    [timeCardMode, setTimeCardMode, plan, togglePlanItem, projects, focusModeEnabled, weather, notifications, dismissNotification],
  );

  return <HomeContext.Provider value={value}>{children}</HomeContext.Provider>;
}

export function useHome(): HomeContextValue {
  const ctx = useContext(HomeContext);
  if (!ctx) throw new Error('useHome must be used inside HomeProvider');
  return ctx;
}
