import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  tokens,
  type AccentVariant,
  type GlassIntensity,
  type SubjectKey,
  type ThemeMode,
} from '@studentos/ui-components';

/**
 * Local-only student profile (Settings -> Profile, spec 10.1) plus the app's
 * persisted preferences. User-owned data, so it persists offline and is never
 * gated on the backend being reachable.
 */
export interface StudentProfile {
  name: string;
  className: string;
  school: string;
  academicYear: string;
  subjects: SubjectKey[];
  /** Wallpaper preset id from tokens.wallpaper.presets */
  wallpaperId: string;
  mode: ThemeMode;
  glassIntensity: GlassIntensity;
  accent: AccentVariant;
}

const STORAGE_KEY = 'studentos.profile.v1';

export const DEFAULT_PROFILE: StudentProfile = {
  name: 'Lucky',
  className: '',
  school: '',
  academicYear: '',
  subjects: [],
  wallpaperId: tokens.wallpaper.defaultId,
  mode: 'dark',
  glassIntensity: 'default',
  accent: 'focus',
};

interface ProfileContextValue {
  profile: StudentProfile;
  ready: boolean;
  update: (patch: Partial<StudentProfile>) => void;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [ready, setReady] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!cancelled && raw) {
          const parsed = JSON.parse(raw) as Partial<StudentProfile>;
          setProfile({ ...DEFAULT_PROFILE, ...parsed });
        }
      } catch {
        // A corrupt local file must not block the app.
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
    // Best-effort; the in-memory profile stays authoritative this session.
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile)).catch(() => {});
  }, [profile]);

  const update = useCallback((patch: Partial<StudentProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <ProfileContext.Provider value={{ profile, ready, update }}>{children}</ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}
