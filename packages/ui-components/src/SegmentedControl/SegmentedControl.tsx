import React, { forwardRef } from 'react';
import { View, Text, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../providers/ThemeProvider';

export interface SegmentedOption {
  label: string;
  value: string;
  /** Optional leading icon */
  icon?: React.ReactNode;
}

export interface SegmentedControlProps {
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const SegmentedControl = forwardRef<View, SegmentedControlProps>(
  ({ options, value, onChange, disabled = false, style, testID }, ref) => {
    const { tokens } = useTheme();
    return (
      <View
        ref={ref}
        accessibilityRole="tablist"
        style={[
          {
            flexDirection: 'row',
            padding: 3,
            borderRadius: tokens.radius.md,
            backgroundColor: tokens.glass.fill,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: tokens.glass.border,
            opacity: disabled ? 0.5 : 1,
          },
          style,
        ]}
        testID={testID}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <Pressable
              key={option.value}
              onPress={disabled ? undefined : () => onChange(option.value)}
              disabled={disabled}
              accessibilityRole="tab"
              accessibilityState={{ selected: active, disabled }}
              accessibilityLabel={option.label}
              testID={`segment-${option.value}`}
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: tokens.space[1],
                paddingVertical: tokens.space[2],
                paddingHorizontal: tokens.space[2],
                borderRadius: tokens.radius.sm,
                backgroundColor: active ? tokens.glass.fillInteractive : 'transparent',
              }}
            >
              {option.icon}
              <Text
                numberOfLines={1}
                style={{
                  fontSize: tokens.font.label.size,
                  fontWeight: tokens.font.label.weight,
                  color: active ? tokens.text.primary : tokens.text.tertiary,
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }
);

SegmentedControl.displayName = 'SegmentedControl';
