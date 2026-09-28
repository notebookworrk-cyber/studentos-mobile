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

import type { Note, NoteKind, SubjectKey } from '@studentos/shared-types';

const STORAGE_KEY = 'studentos.notes.v1';

export interface NoteDraft {
  title: string;
  body: string;
  subject: SubjectKey;
  kind: NoteKind;
  conceptId?: string;
}

interface NotesContextValue {
  notes: Note[];
  ready: boolean;
  create: (draft: NoteDraft) => Note;
  update: (id: string, patch: Partial<NoteDraft>) => void;
  remove: (id: string) => void;
  togglePin: (id: string) => void;
  get: (id: string) => Note | undefined;
}

const NotesContext = createContext<NotesContextValue | null>(null);

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [ready, setReady] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!cancelled && raw) {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) setNotes(parsed as Note[]);
        }
      } catch {
        // A corrupt local file must not block the app; start with an empty list.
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
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes)).catch(() => {
      // Persisting is best-effort; the in-memory list stays authoritative this session.
    });
  }, [notes]);

  const create = useCallback((draft: NoteDraft): Note => {
    const note: Note = {
      id: makeId(),
      subject: draft.subject,
      title: draft.title.trim(),
      body: draft.body,
      updatedAt: new Date().toISOString(),
      pinned: false,
      kind: draft.kind,
      conceptId: draft.conceptId,
    };
    setNotes((prev) => [note, ...prev]);
    return note;
  }, []);

  const update = useCallback((id: string, patch: Partial<NoteDraft>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n)),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const togglePin = useCallback((id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)));
  }, []);

  const get = useCallback((id: string) => notes.find((n) => n.id === id), [notes]);

  const value = useMemo<NotesContextValue>(
    () => ({ notes, ready, create, update, remove, togglePin, get }),
    [notes, ready, create, update, remove, togglePin, get],
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes(): NotesContextValue {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error('useNotes must be used inside NotesProvider');
  return ctx;
}
