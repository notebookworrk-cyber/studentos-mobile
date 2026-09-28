import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { tokens } from '@studentos/design-tokens';

export interface GradientBackgroundProps {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

/**
 * The app's base layer: the indigo-violet gradient every glass surface blurs.
 */
export const GradientBackground = ({ style, children }: GradientBackgroundProps) => (
  <LinearGradient
    colors={tokens.background.stops}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={[StyleSheet.absoluteFill, style]}
  >
    {children}
  </LinearGradient>
);
