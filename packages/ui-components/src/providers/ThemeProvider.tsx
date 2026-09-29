import type { ReactNode } from 'react';
import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ColorSchemeName } from 'react-native';
import { Appearance } from 'react-native';
import { tokens, type Tokens } from '@studentos/design-tokens';

export type ThemeMode = 'light' | 'dark' | 'system';
export type GlassIntensity = 'subtle' | 'default' | 'bold';
export type AccentVariant = 'focus' | 'momentum' | 'growth';

export interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  resolvedColorScheme: ColorSchemeName;
  glassIntensity: GlassIntensity;
  setGlassIntensity: (intensity: GlassIntensity) => void;
  accent: AccentVariant;
  setAccent: (accent: AccentVariant) => void;
  /** Gradient endpoints of the chosen accent, for solid fills and tints */
  accentStart: string;
  accentEnd: string;
  tokens: Tokens;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
  defaultMode?: ThemeMode;
  defaultGlassIntensity?: GlassIntensity;
  defaultAccent?: AccentVariant;
}

export const ThemeProvider = ({
  children,
  defaultMode = 'system',
  defaultGlassIntensity = 'default',
  defaultAccent = 'focus',
}: ThemeProviderProps) => {
  const [mode, setMode] = useState<ThemeMode>(defaultMode);
  const [glassIntensity, setGlassIntensity] = useState<GlassIntensity>(defaultGlassIntensity);
  const [accent, setAccent] = useState<AccentVariant>(defaultAccent);
  const [resolvedColorScheme, setResolvedColorScheme] = useState<ColorSchemeName | null | undefined>('dark');

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setResolvedColorScheme(colorScheme);
    });
    setResolvedColorScheme(Appearance.getColorScheme());
    return () => subscription?.remove();
  }, []);

  // The glass design system is dark-only, so an unreported system scheme falls back to dark.
  const effectiveScheme = mode === 'system' ? (resolvedColorScheme ?? 'dark') : mode;
  const variant = tokens.accent.variants[accent];

  const value = {
    mode,
    setMode,
    resolvedColorScheme: effectiveScheme,
    glassIntensity,
    setGlassIntensity,
    accent,
    setAccent,
    accentStart: variant.start,
    accentEnd: variant.end,
    tokens,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};