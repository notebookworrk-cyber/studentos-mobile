// @studentos/design-tokens - Single source of truth for StudentOS Liquid Glass design system
// Extracted pixel-faithfully from UI showcase reference

/** Non-empty gradient stops: expo-linear-gradient requires [string, string, ...]. */
type Stops = [string, string, ...string[]];

export type ThemeScheme = 'light' | 'dark';

// No `as const`: resolveTokens() returns scheme-specific strings for the same
// shape, so the inferred types must be plain `string`, not string literals.
export const tokens = {
  // ============================================================================
  // BACKGROUND
  // ============================================================================
  background: {
    // Deep indigo-to-violet gradient, diagonal, consistent across all screens
    base: 'linear-gradient(135deg, #1a1f3d 0%, #2d2a5e 50%, #3b3170 100%)',
    // Same gradient as discrete stops, for expo-linear-gradient.
    // Typed as a non-empty tuple: LinearGradient requires [string, string, ...].
    stops: ['#1a1f3d', '#2d2a5e', '#3b3170'] as [string, string, ...string[]],
    // Subtle ambient glow/noise texture behind glass layers
    ambientGlow: 'rgba(91, 110, 245, 0.08)',
  },

  // ============================================================================
  // WALLPAPER PRESETS (Settings -> Personalization)
  // ============================================================================
  wallpaper: {
    defaultId: 'indigo',
    // Every preset stays dark and low-chroma: glass surfaces sit on top of these
    // and must keep their contrast floors in all four. `aurora` tints the
    // luminous glow pools GradientBackground layers over the base gradient.
    presets: [
      {
        id: 'indigo',
        name: 'Indigo',
        stops: ['#12173a', '#232060', '#3b3170', '#1a1440'] as Stops,
        aurora: ['#6d8bff', '#a06bff', '#ff8f6b'],
      },
      {
        id: 'ocean',
        name: 'Ocean',
        stops: ['#081830', '#0d3050', '#155e75', '#0a2238'] as Stops,
        aurora: ['#38bdf8', '#22d3ee', '#67e8f9'],
      },
      {
        id: 'plum',
        name: 'Plum',
        stops: ['#170f26', '#33173f', '#5b2a72', '#241238'] as Stops,
        aurora: ['#c084fc', '#f472b6', '#fb7185'],
      },
      {
        id: 'forest',
        name: 'Forest',
        stops: ['#0a1a16', '#113328', '#1d5c40', '#0c241c'] as Stops,
        aurora: ['#34d399', '#a3e635', '#5eead4'],
      },
    ],
  },

  // ============================================================================
  // GLASS SURFACES
  // ============================================================================
  glass: {
    // Base fill values (8-14% opacity over blur)
    fill: 'rgba(255, 255, 255, 0.08)',
    fillElevated: 'rgba(255, 255, 255, 0.12)',
    fillInteractive: 'rgba(255, 255, 255, 0.14)',

    // Border: 1px hairline, white at ~15-20% opacity
    border: 'rgba(255, 255, 255, 0.15)',
    // Slightly brighter on top edge (simulated light source) - 1px inner highlight
    borderTopHighlight: 'rgba(255, 255, 255, 0.25)',

    // Blur values: backdrop-filter: blur(20-30px)
    blur: {
      sm: 12,
      md: 20,
      lg: 24,
      xl: 30,
    },

    // Glass saturation multiplier (140%)
    saturation: 1.4,

    // Eight glass tiers with specific properties
    tiers: {
      // Background tier - minimal glass, no blur
      background: { fill: 'rgba(255,255,255,0.04)', blur: 0 },

      // Primary cards - 20-24px radius, 8% fill, 20px blur
      primary: { fill: 'rgba(255,255,255,0.08)', blur: 20 },

      // Elevated elements - FABs, modals, bottom sheets
      elevated: { fill: 'rgba(255,255,255,0.12)', blur: 24, shadow: 'elevated' as const },

      // Floating elements
      floating: { fill: 'rgba(255,255,255,0.10)', blur: 24, shadow: 'floating' as const },

      // Interactive surfaces - buttons, chips, inputs
      interactive: { fill: 'rgba(255,255,255,0.14)', blur: 20 },

      // Selected state - 12% accent tint blended into glass
      selected: { fill: 'rgba(255,255,255,0.12)', blur: 20, tint: 'accent', tintOpacity: 0.12 },

      // Modal - maximum blur
      modal: { fill: 'rgba(255,255,255,0.14)', blur: 30, shadow: 'modal' as const },

      // Navigation bar
      navigation: { fill: 'rgba(255,255,255,0.10)', blur: 24 },
    },
  },

  // ============================================================================
  // SUBJECT COLORS
  // ============================================================================
  // Each subject gets a soft tinted rounded-square badge (~36-40px, ~30% opacity fill)
  subject: {
    math: '#3b82f6',        // Blue
    physics: '#f59e0b',     // Orange/amber
    chemistry: '#ec4899',   // Pink/red
    biology: '#22c55e',     // Green
    english: '#a855f7',     // Purple
    history: '#14b8a6',     // Teal
  },

  // ============================================================================
  // PRIORITY COLORS (calendar tasks, recommended study)
  // ============================================================================
  priority: {
    high: '#5b6ef5',   // Accent blue-violet, matches the reference's primary tasks
    medium: '#10b981', // Emerald
    low: '#f59e0b',    // Amber
  },

  // ============================================================================
  // WEATHER (time card weather mode)
  // ============================================================================
  weather: {
    clearDay: { tint: '#fbbf24', label: 'Clear' },
    partlyCloudy: { tint: '#93c5fd', label: 'Partly Cloudy' },
    cloudy: { tint: '#cbd5e1', label: 'Cloudy' },
    rain: { tint: '#60a5fa', label: 'Rain' },
    storm: { tint: '#818cf8', label: 'Thunderstorm' },
    snow: { tint: '#e0f2fe', label: 'Snow' },
    night: { tint: '#a5b4fc', label: 'Clear Night' },
  },

  // ============================================================================
  // FOLDER COLORS (Notes screen colored folders)
  // ============================================================================
  folder: {
    amber: '#fbbf24',
    rose: '#fb7185',
    violet: '#a78bfa',
    emerald: '#34d399',
    sky: '#38bdf8',
    fuchsia: '#e879f9',
    orange: '#fb923c',
    pink: '#f472b6',
  },

  // ============================================================================
  // ACCENT COLORS
  // ============================================================================
  accent: {
    // Primary interactive blue-violet gradient
    // Used on selected nav pill, primary buttons, progress fills, active tab
    // NOTE: gradient string - only valid behind expo-linear-gradient, never as backgroundColor.
    primary: 'linear-gradient(135deg, #5b6ef5 0%, #7c6ff0 100%)',
    // Gradient endpoints, for solid fills/tints where a gradient cannot be used.
    primaryStart: '#5b6ef5',
    primaryEnd: '#7c6ff0',
    // ~12% accent wash for selected surfaces
    primarySoft: 'rgba(91, 110, 245, 0.12)',

    // Accent choices from Settings (spec 10.3). Focus is the default indigo;
    // momentum and growth are the two selectable alternatives - urgent/coral is
    // deliberately absent so the error colour can never be adopted as a theme.
    variants: {
      focus: { start: '#5b6ef5', end: '#7c6ff0' },
      momentum: { start: '#7c6ff0', end: '#a855f7' },
      growth: { start: '#10b981', end: '#22c55e' },
    },

    // Semantic colors - used only in toasts/confirmations
    success: '#22c55e',   // Green
    error: '#ef4444',     // Red/coral
    warning: '#f59e0b',   // Amber
  },

  // ============================================================================
  // TEXT COLORS
  // ============================================================================
  text: {
    primary: 'rgba(255, 255, 255, 1)',      // Headings, primary content
    secondary: 'rgba(255, 255, 255, 0.7)',  // Body/meta text
    tertiary: 'rgba(255, 255, 255, 0.5)',   // Subtle labels
    onAccent: '#ffffff',                     // Text on accent gradient
  },

  // ============================================================================
  // TYPOGRAPHY
  // ============================================================================
  // System font (SF Pro / Inter equivalent)
  font: {
    family: 'System',
    // Greeting/H1: ~28-32px semibold
    display: { size: 32, weight: '600' as const },
    // Card titles: ~15-16px semibold
    title: { size: 16, weight: '600' as const },
    // Body/meta: ~12-13px regular, reduced opacity (~60-70% white)
    body: { size: 13, weight: '400' as const, opacity: 0.7 },
    // Large numerals (clock, mastery %): 44-56px light/regular, tabular figures
    numeral: { size: 56, weight: '300' as const, tabular: true },
    // Labels on chips/buttons: ~12px medium
    label: { size: 12, weight: '500' as const },
  },

  // ============================================================================
  // SPACING & RADIUS
  // ============================================================================
  // Spacing scale (4px base)
  space: {
    1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32, 9: 40, 10: 48,
  },

  // Corner radius: 20-24px primary cards, 14-16px nested, full pill (999px) chips/nav/buttons
  radius: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    pill: 9999,
  },

  // ============================================================================
  // SHADOWS
  // ============================================================================
  // Soft, low-opacity dark shadow offset down (y: 8-12px, blur: 24-32px)
  // Used sparingly — only on elevated/floating elements
  shadow: {
    elevated: { y: 10, blur: 28, color: 'rgba(0,0,0,0.15)' },
    floating: { y: 12, blur: 32, color: 'rgba(0,0,0,0.20)' },
    modal: { y: 16, blur: 40, color: 'rgba(0,0,0,0.25)' },
  },

  // ============================================================================
  // MOTION / ANIMATION
  // ============================================================================
  motion: {
    duration: {
      instant: 50,
      fast: 150,
      normal: 250,
      slow: 400,
      deliberate: 600,
    },
    easing: {
      standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
      decelerate: 'cubic-bezier(0, 0, 0.2, 1)',
      accelerate: 'cubic-bezier(0.4, 0, 1, 1)',
    },
    spring: {
      snappy: { damping: 15, stiffness: 150 },
      gentle: { damping: 20, stiffness: 100 },
    },
  },

  // ============================================================================
  // Z-INDEX LAYERS
  // ============================================================================
  zIndex: {
    base: 0,
    glass: 10,
    nav: 100,
    sheet: 200,
    modal: 300,
    toast: 400,
    focusMode: 500,
  },

  // ============================================================================
  // BLUR BUDGET
  // ============================================================================
  // Cap simultaneous blurred layers per screen (2-3 max) to protect scroll performance
  blurBudget: {
    maxConcurrentLayers: 3,
  },
};

/** Type inference */
export type Tokens = typeof tokens;
export type GlassTier = keyof typeof tokens.glass.tiers;
export type SubjectKey = keyof typeof tokens.subject;
export type PriorityKey = keyof typeof tokens.priority;
export type WeatherKey = keyof typeof tokens.weather;
export type FolderKey = keyof typeof tokens.folder;
export type AccentKey = keyof typeof tokens.accent;
export type TextKey = keyof typeof tokens.text;
export type FontToken = keyof typeof tokens.font;
export type SpaceToken = keyof typeof tokens.space;
export type RadiusToken = keyof typeof tokens.radius;
export type ShadowToken = keyof typeof tokens.shadow;
export type ZIndexToken = keyof typeof tokens.zIndex;

/**
 * Light scheme (spec 1.2 / 1.13): warm off-white wallpaper, dark text, milkier
 * glass - spec 2 "light mode opacity is higher so text stays legible against
 * bright wallpapers". Theme-invariant tokens (space, radius, font, motion,
 * blur, shadow, subject) are shared with dark.
 */
const light: Tokens = {
  ...tokens,
  background: {
    base: 'linear-gradient(135deg, #f7f6f3 0%, #f1f0ec 50%, #e8e7e2 100%)',
    stops: ['#f7f6f3', '#f1f0ec', '#e8e7e2'],
    ambientGlow: 'rgba(91, 110, 245, 0.10)',
  },
  glass: {
    ...tokens.glass,
    fill: 'rgba(255, 255, 255, 0.55)',
    fillElevated: 'rgba(255, 255, 255, 0.65)',
    fillInteractive: 'rgba(255, 255, 255, 0.40)',
    border: 'rgba(23, 22, 27, 0.10)',
    // White stays the highlight hue on light glass, per spec 2 top inner
    // highlight - raised here so it reads against a 55-85% white fill.
    borderTopHighlight: 'rgba(255, 255, 255, 0.80)',
    tiers: {
      background: { fill: 'rgba(255,255,255,0.06)', blur: 0 },
      primary: { fill: 'rgba(255,255,255,0.55)', blur: 20 },
      elevated: { fill: 'rgba(255,255,255,0.65)', blur: 24, shadow: 'elevated' as const },
      floating: { fill: 'rgba(255,255,255,0.75)', blur: 24, shadow: 'floating' as const },
      interactive: { fill: 'rgba(255,255,255,0.40)', blur: 20 },
      selected: { fill: 'rgba(255,255,255,0.70)', blur: 20, tint: 'accent', tintOpacity: 0.12 },
      modal: { fill: 'rgba(255,255,255,0.85)', blur: 30, shadow: 'modal' as const },
      navigation: { fill: 'rgba(255,255,255,0.80)', blur: 24 },
    },
  },
  accent: {
    ...tokens.accent,
    primary: 'linear-gradient(135deg, #5b5bd6 0%, #6a6ae0 100%)',
    primaryStart: '#5b5bd6',
    primaryEnd: '#6a6ae0',
    primarySoft: 'rgba(91, 91, 214, 0.12)',
    variants: {
      focus: { start: '#5b5bd6', end: '#6a6ae0' },
      momentum: { start: '#c8842a', end: '#d99a3d' },
      growth: { start: '#2f8f5b', end: '#4fae7c' },
    },
    success: '#2f8f5b',
    error: '#d14343',
    warning: '#c8842a',
  },
  text: {
    primary: 'rgba(23, 22, 27, 1)',
    secondary: 'rgba(92, 90, 99, 1)',
    tertiary: 'rgba(139, 136, 145, 1)',
    onAccent: '#ffffff',
  },
};

/** Tokens for a color scheme. `dark` is the exported `tokens` object itself. */
export function resolveTokens(scheme: ThemeScheme): Tokens {
  return scheme === 'light' ? light : tokens;
}