import { LinearGradient } from 'expo-linear-gradient';
import { View, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { tokens } from '@studentos/design-tokens';
import { useTheme } from '@studentos/ui-components';
import { useProfile } from '../lib/profileStore';

export interface GradientBackgroundProps {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

const FALLBACK_AURORA = ['#6d8bff', '#a06bff', '#ff8f6b'];

/**
 * The app's base layer: the gradient every glass surface blurs.
 * Follows the wallpaper chosen in Settings; falls back to the default indigo.
 *
 * Layered like the reference's cinematic backdrop: diagonal indigo base,
 * luminous aurora pools tinted by the chosen wallpaper, a warm horizon glow,
 * scattered star specks, and a dark mountain-ridge gradient with mist band
 * along the bottom third.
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
  const aurora = preset?.aurora ?? FALLBACK_AURORA;
  const cool = aurora[0] ?? FALLBACK_AURORA[0]!;
  const violet = aurora[1] ?? FALLBACK_AURORA[1]!;
  const warm = aurora[2] ?? FALLBACK_AURORA[2]!;

  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      locations={[0, 0.42, 0.78, 1]}
      style={[StyleSheet.absoluteFill, style]}
    >
      {/* Aurora pool - top left, tinted by the wallpaper preset */}
      <LinearGradient
        colors={[hexToRgba(cool, 0.34), hexToRgba(cool, 0.12), hexToRgba(cool, 0)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 0.75 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Violet bloom - right of centre */}
      <LinearGradient
        colors={[hexToRgba(violet, 0.24), hexToRgba(violet, 0)]}
        start={{ x: 1, y: 0.15 }}
        end={{ x: 0.35, y: 0.6 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Warm horizon glow - low left, the reference's sunset patch */}
      <LinearGradient
        colors={[hexToRgba(warm, 0.17), hexToRgba(warm, 0.08), hexToRgba(warm, 0)]}
        start={{ x: 0.05, y: 0.72 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Star field - fixed specks, cheap and deterministic */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {STARS.map((s, i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.r,
              height: s.r,
              borderRadius: s.r / 2,
              backgroundColor: `rgba(255,255,255,${s.o})`,
            }}
          />
        ))}
      </View>
      {children}
      {/* Mountain ridge silhouette along the bottom, like the reference's landscape */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end' }]}>
        <LinearGradient
          colors={['rgba(8, 10, 24, 0)', 'rgba(8, 10, 24, 0.42)', 'rgba(6, 8, 20, 0.66)']}
          locations={[0, 0.55, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ height: '34%', width: '100%' }}
        />
      </View>
    </LinearGradient>
  );
};

// Deterministic star placement (x%, y%, radius, opacity). Two dozen specks
// clustered in the upper half, matching the reference's night sky.
const STARS = [
  { x: 6, y: 9, r: 2, o: 0.7 },
  { x: 14, y: 22, r: 1.5, o: 0.5 },
  { x: 23, y: 7, r: 1.5, o: 0.6 },
  { x: 31, y: 18, r: 2, o: 0.45 },
  { x: 40, y: 5, r: 1.5, o: 0.55 },
  { x: 48, y: 14, r: 2, o: 0.6 },
  { x: 57, y: 8, r: 1.5, o: 0.5 },
  { x: 64, y: 20, r: 2, o: 0.4 },
  { x: 72, y: 6, r: 1.5, o: 0.65 },
  { x: 81, y: 13, r: 2, o: 0.5 },
  { x: 89, y: 24, r: 1.5, o: 0.45 },
  { x: 94, y: 9, r: 1.5, o: 0.6 },
  { x: 10, y: 34, r: 1.5, o: 0.35 },
  { x: 28, y: 30, r: 1.5, o: 0.4 },
  { x: 46, y: 27, r: 1.5, o: 0.3 },
  { x: 61, y: 33, r: 1.5, o: 0.35 },
  { x: 77, y: 29, r: 1.5, o: 0.3 },
  { x: 91, y: 37, r: 1.5, o: 0.3 },
  { x: 18, y: 46, r: 1.5, o: 0.22 },
  { x: 52, y: 43, r: 1.5, o: 0.25 },
  { x: 84, y: 47, r: 1.5, o: 0.2 },
  { x: 36, y: 38, r: 1.5, o: 0.25 },
] as const;

/** 6-digit hex -> rgba() string, for tinting the aurora layers. */
function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
