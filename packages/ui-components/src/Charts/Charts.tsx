import React, { useEffect } from 'react';
import { View, Text, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Line, Polyline, Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../providers/ThemeProvider';
import { withAlpha } from '../utils/color';

const AnimatedPolyline = Animated.createAnimatedComponent(Polyline);

// ---------------------------------------------------------------------------
// MasterySparkline - the smooth rising green line with glow dots on the
// Study screen's Overall Mastery card (ref shows a jagged upward trace with
// two highlighted points and a "+12% this week" caption nearby).
// ---------------------------------------------------------------------------

export interface MasterySparklineProps {
  /** 0..100 mastery values, oldest first. 6-10 points reads best. */
  points: number[];
  /** Highlighted point indices (drawn as glowing dots) */
  highlight?: number[];
  width?: number;
  height?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const MasterySparkline = ({
  points,
  highlight = [],
  width = 150,
  height = 44,
  color,
  style,
  testID,
}: MasterySparklineProps) => {
  const { accentStart, tokens } = useTheme();
  const hue = color ?? tokens.accent.success;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, {
      duration: tokens.motion.duration.deliberate,
      easing: Easing.out(Easing.cubic),
    });
  }, [points, progress, tokens.motion.duration.deliberate]);

  if (points.length < 2) return null;

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const pad = 4;

  const coords = points.map((p, i) => {
    const x = pad + (i / (points.length - 1)) * (width - pad * 2);
    const y = height - pad - ((p - min) / range) * (height - pad * 2);
    return { x, y };
  });

  const d = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: (1 - progress.value) * 600,
  }));

  return (
    <View style={style} testID={testID}>
      <Svg width={width} height={height}>
        {/* Baseline grid lines */}
        {[0.25, 0.5, 0.75].map((f) => (
          <Line
            key={f}
            x1={0}
            y1={height * f}
            x2={width}
            y2={height * f}
            stroke={tokens.glass.border}
            strokeWidth={0.5}
            strokeDasharray="2 3"
          />
        ))}
        <AnimatedPolyline
          points={d}
          fill="none"
          stroke={hue}
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray="600 600"
          animatedProps={animatedProps}
          opacity={0.95}
        />
        {highlight.map((i) => {
          const c = coords[i];
          if (!c) return null;
          return (
            <Circle
              key={i}
              cx={c.x}
              cy={c.y}
              r={3.5}
              fill={hue}
              stroke={withAlpha(hue, 0.35)}
              strokeWidth={4}
            />
          );
        })}
      </Svg>
      {/* Accent glow dot echo for the last point */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: 24,
          justifyContent: 'center',
          alignItems: 'flex-end',
        }}
      >
        <View
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: withAlpha(accentStart, 0.6),
          }}
        />
      </View>
    </View>
  );
};

// ---------------------------------------------------------------------------
// MiniBars - the rounded bar histogram used by the screen-time time-card mode
// (ref shows 7 gradient bars of varying height with a red-ish tallest bar).
// ---------------------------------------------------------------------------

export interface MiniBarsProps {
  /** Relative bar heights 0..1 */
  values: number[];
  /** Index rendered in the highlight hue (e.g. today) */
  activeIndex?: number;
  width?: number;
  height?: number;
  color?: string;
  activeColor?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const MiniBars = ({
  values,
  activeIndex = -1,
  width = 120,
  height = 48,
  color,
  activeColor,
  style,
  testID,
}: MiniBarsProps) => {
  const { accentStart } = useTheme();
  const base = color ?? accentStart;
  const hot = activeColor ?? '#f43f5e';
  const barWidth = width / values.length - 4;

  return (
    <View style={[{ flexDirection: 'row', alignItems: 'flex-end', gap: 4 }, style]} testID={testID}>
      {values.map((v, i) => {
        const h = Math.max(4, Math.min(1, v) * height);
        const isActive = i === activeIndex;
        return (
          <LinearGradient
            key={i}
            colors={[isActive ? hot : base, withAlpha(isActive ? hot : base, 0.45)]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{
              width: barWidth,
              height: h,
              borderRadius: barWidth / 2,
              opacity: isActive ? 1 : 0.75,
            }}
          />
        );
      })}
    </View>
  );
};

// ---------------------------------------------------------------------------
// WeekDotRow - tiny week letter row under the screen-time bars (M T W T F S S)
// ---------------------------------------------------------------------------

export const WeekDotRow = ({ style }: { style?: StyleProp<ViewStyle> }) => {
  const { tokens } = useTheme();
  return (
    <View style={[{ flexDirection: 'row', gap: 9 }, style]}>
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
        <Text
          key={i}
          style={{
            width: 12,
            textAlign: 'center',
            fontSize: 8,
            fontWeight: '600',
            color: tokens.text.tertiary,
          }}
        >
          {d}
        </Text>
      ))}
    </View>
  );
};
