import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { tokens } from '@studentos/design-tokens';
import { useTheme } from '../providers/ThemeProvider';

export interface RingSegment {
  /** 0..1 share of the ring */
  value: number;
  color: string;
}

export interface RingProgressProps {
  /** Single value 0..1, used when no segments are given */
  progress?: number;
  /**
   * Up to 4 segments. Rendered as separate arcs with small gaps so the ring
   * stays a single component as the mastery engine gains sub-dimensions.
   */
  segments?: RingSegment[];
  size?: number;
  strokeWidth?: number;
  /** Fills the circle centre; pass a Text for numerals */
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

/**
 * Stroke ring drawn with SVG. Arc length is `circumference * value` via
 * dash-array/offset, rotated to start at 12 o'clock - unlike the rotated
 * half-disc trick, the pivot is unambiguous and the geometry is exact.
 */
export const RingProgress = ({
  progress = 0,
  segments,
  size = 200,
  strokeWidth = 8,
  children,
  style,
  accessibilityLabel,
  testID,
}: RingProgressProps) => {
  const { accentStart } = useTheme();
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const gap = tokens.space[1];
  const clamped = Math.min(1, Math.max(0, progress));

  const arcs: RingSegment[] = segments?.length
    ? segments
    : [{ value: clamped, color: accentStart }];

  // Total gap between segments, so the gaps don't eat into the track.
  const totalGap = arcs.length > 1 ? gap * arcs.length : 0;
  const usable = circumference - totalGap;

  let offset = 0;
  const laidOut = arcs.map((segment) => {
    const length = Math.max(0, Math.min(1, segment.value)) * usable;
    const item = { ...segment, length, offset };
    offset += length + gap;
    return item;
  });

  return (
    <View
      style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      testID={testID}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={tokens.glass.fillInteractive}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {laidOut.map((arc, index) =>
          arc.length <= 0 ? null : (
            <Circle
              key={index}
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={arc.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${arc.length} ${circumference - arc.length}`}
              strokeDashoffset={-arc.offset}
              strokeLinecap="butt"
              fill="none"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          )
        )}
      </Svg>
      {children}
    </View>
  );
};

RingProgress.displayName = 'RingProgress';
