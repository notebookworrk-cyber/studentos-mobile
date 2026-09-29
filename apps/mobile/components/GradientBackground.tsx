import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { tokens } from '@studentos/design-tokens';
import { useTheme } from '@studentos/ui-components';
import { useProfile } from '../lib/profileStore';

export interface GradientBackgroundProps {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

/**
 * The app's base layer: the gradient every glass surface blurs.
 * Follows the wallpaper chosen in Settings; falls back to the default indigo.
 */
export const GradientBackground = ({ style, children }: GradientBackgroundProps) => {
  const { profile } = useProfile();
  const { resolvedColorScheme, tokens: themed } = useTheme();
  // Wallpaper presets are dark-only palettes; in light mode the milkier glass
  // needs the scheme's own base gradient underneath, never a dark wallpaper.
  const preset =
    resolvedColorScheme === 'light'
      ? undefined
      : tokens.wallpaper.presets.find((p) => p.id === profile.wallpaperId);
  const colors = preset ? preset.stops : themed.background.stops;

  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[StyleSheet.absoluteFill, style]}
    >
      {children}
    </LinearGradient>
  );
};
