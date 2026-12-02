import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolateColor,
} from 'react-native-reanimated';
import { useTheme } from '../providers/ThemeProvider';

export interface ToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  testID?: string;
}

/** 44x26 switch, matching the reference's Focus Mode card control. */
export const Toggle = ({ value, onChange, disabled = false, testID }: ToggleProps) => {
  const { accentStart, tokens } = useTheme();
  const progress = useSharedValue(value ? 1 : 0);

  // Drive the animation from an effect, never by reading .value during render.
  useEffect(() => {
    progress.value = withSpring(value ? 1 : 0, tokens.motion.spring.snappy);
  }, [value, progress, tokens.motion.spring.snappy]);

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [tokens.glass.fillInteractive, accentStart],
    ),
  }));

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * 18 }],
  }));

  return (
    <Pressable
      onPress={() => onChange(!value)}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      testID={testID}
      style={{
        width: 44,
        height: 26,
        borderRadius: 13,
        padding: 2,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Animated.View
        style={[
          {
            flex: 1,
            borderRadius: 11,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: tokens.glass.border,
          },
          trackStyle,
        ]}
      >
        <Animated.View
          style={[
            {
              width: 22,
              height: 22,
              borderRadius: 11,
              backgroundColor: '#ffffff',
              shadowColor: '#000',
              shadowOpacity: 0.25,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 2 },
              elevation: 2,
            },
            knobStyle,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
};

Toggle.displayName = 'Toggle';
