import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { tokens } from '@studentos/design-tokens';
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
  const preset = tokens.wallpaper.presets.find((p) => p.id === profile.wallpaperId);

  return (
    <LinearGradient
      colors={preset ? preset.stops : tokens.background.stops}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[StyleSheet.absoluteFill, style]}
    >
      {children}
    </LinearGradient>
  );
};
