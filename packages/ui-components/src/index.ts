// Design Tokens
export { tokens, type Tokens } from '@studentos/design-tokens';
export type {
  GlassTier,
  SubjectKey,
  AccentKey,
  TextKey,
  FontToken,
  SpaceToken,
  RadiusToken,
  ShadowToken,
  ZIndexToken,
  PriorityKey,
  WeatherKey,
  FolderKey,
} from '@studentos/design-tokens';

// Glass Surface
export { GlassSurface, type GlassSurfaceProps } from './GlassSurface';

// Charts & derived visuals
export {
  MasterySparkline,
  MiniBars,
  WeekDotRow,
  type MasterySparklineProps,
  type MiniBarsProps,
} from './Charts';
export { SubjectIcon, type SubjectIconProps, type SubjectIconSize } from './SubjectIcon';
export { MiniCalendar, type MiniCalendarProps } from './MiniCalendar';
export { Toggle, type ToggleProps } from './Toggle';

// Primitive Components
export { GlassCard, type GlassCardProps } from './GlassCard';
export { GlassButton, type GlassButtonProps, type ButtonVariant, type ButtonSize } from './GlassButton';
export { GlassTabBar, type GlassTabBarProps, type TabConfig } from './GlassTabBar';
export { GlassChip, type GlassChipProps } from './GlassChip';
export { ProgressBar, type ProgressBarProps } from './ProgressBar';
export { SubjectBadge, type SubjectBadgeProps, type BadgeSize } from './SubjectBadge';
export { AvatarRing, type AvatarRingProps } from './AvatarRing';
export { EventBlock, formatTime, type EventBlockProps } from './EventBlock';
export { StatRow, type StatRowProps } from './StatRow';
export { TimeCard, type TimeCardProps } from './TimeCard';
export { HeatmapGrid, type HeatmapGridProps } from './HeatmapGrid';
export { NoteCard, relativeTime, type NoteCardProps } from './NoteCard';
export { QuizOption, stateForOutcome, type QuizOptionProps, type OptionState } from './QuizOption';
export { SegmentedControl, type SegmentedControlProps, type SegmentedOption } from './SegmentedControl';
export { EmptyState, type EmptyStateProps } from './EmptyState';
export { LoadingState, type LoadingStateProps } from './LoadingState';

// Overlays
export { BottomSheet, type BottomSheetProps } from './BottomSheet';
export { ConfirmationModal, type ConfirmationModalProps } from './ConfirmationModal';
export { Toast, type ToastProps, type ToastVariant } from './Toast';
export { FocusTimer, formatCountdown, type FocusTimerProps } from './FocusTimer';
export { RingProgress, type RingProgressProps, type RingSegment } from './RingProgress';

// Providers
export { ThemeProvider, useTheme, type ThemeContextValue, type ThemeMode, type GlassIntensity, type AccentVariant } from './providers/ThemeProvider';
export { WallpaperProvider, useWallpaper, type WallpaperContextValue, type WallpaperType } from './providers/WallpaperProvider';

// Hooks
export { useBlurBudget, getActiveBlurLayers, resetBlurBudget } from './hooks/useBlurBudget';

// Utilities
export { shadowStyle } from './utils/shadows';
export { withAlpha } from './utils/color';