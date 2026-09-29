import React from 'react';
import { View, Text, Easing, StyleSheet, Animated, type ViewStyle, type StyleProp } from 'react-native';
import { tokens, type SubjectKey } from '@studentos/design-tokens';
import { useTheme } from '../providers/ThemeProvider';

export interface ProgressBarProps {
  /** Progress value 0-1 */
  progress: number;
  /** Subject for tint color */
  subject?: SubjectKey;
  /** Custom tint color */
  tintColor?: string;
  /** Height */
  height?: number;
  /** Border radius */
  borderRadius?: number;
  /** Animated */
  animated?: boolean;
  /** Animation duration */
  duration?: number;
  /** Show label */
  showLabel?: boolean;
  /** Label text */
  label?: string;
  /** Custom style */
  style?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

export const ProgressBar = ({
  progress,
  subject,
  tintColor,
  height = 6,
  borderRadius = tokens.radius.pill,
  animated = true,
  duration = tokens.motion.duration.normal,
  showLabel = false,
  label,
  style,
  testID,
}: ProgressBarProps) => {
  const { accentStart, tokens } = useTheme();
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const progressValue = new Animated.Value(0);

  if (animated) {
    Animated.timing(progressValue, {
      toValue: clampedProgress,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  } else {
    progressValue.setValue(clampedProgress);
  }

  const color = tintColor || (subject ? tokens.subject[subject] : accentStart);

  const animatedWidth = progressValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[{ width: '100%' }, style]} testID={testID}>
      <View
        style={{
          height,
          borderRadius,
          backgroundColor: tokens.glass.fill,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: tokens.glass.border,
          overflow: 'hidden',
        }}
      >
        <Animated.View
          style={[
            {
              height: '100%',
              borderRadius,
              backgroundColor: color,
            },
            { width: animatedWidth },
          ]}
        />
      </View>
      {(showLabel || label) && (
        <Text
          style={{
            marginTop: tokens.space[1],
            fontSize: tokens.font.body.size,
            fontWeight: '500',
            color: tokens.text.secondary,
            textAlign: 'right',
          }}
        >
          {label ?? `${Math.round(clampedProgress * 100)}%`}
        </Text>
      )}
    </View>
  );
};

ProgressBar.displayName = 'ProgressBar';