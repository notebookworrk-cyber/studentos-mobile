import React, { forwardRef } from 'react';
import type { View} from 'react-native';
import { Text, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { tokens, type SubjectKey } from '@studentos/design-tokens';
import { withAlpha } from '../utils/color';
import { useTheme } from '../providers/ThemeProvider';

export interface GlassChipProps {
  /** Chip label */
  label: string;
  /** Selected state */
  selected?: boolean;
  /** Subject for subject-tinted variant */
  subject?: SubjectKey;
  /** Press handler */
  onPress?: () => void;
  /** Disabled state */
  disabled?: boolean;
  /** Leading icon */
  icon?: React.ReactNode;
  /** Trailing icon */
  trailingIcon?: React.ReactNode;
  /** Custom style */
  style?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

/** 30% tint, per the subject-badge spec */
const TINT_ALPHA = 0.3;

export const GlassChip = forwardRef<View, GlassChipProps>(
  (
    { label, selected = false, subject, onPress, disabled = false, icon, trailingIcon, style, testID },
    ref
  ) => {
    const { accentStart } = useTheme();
    // Accent and subject hues are 6-digit hex; the fill is a 30% wash of the same hue.
    const hue = subject ? tokens.subject[subject] : accentStart;

    const bgColor = selected ? withAlpha(hue, TINT_ALPHA) : tokens.glass.fillInteractive;
    const borderColor = selected ? hue : 'transparent';
    const textColor = selected ? tokens.text.primary : tokens.text.secondary;

    return (
      <Pressable
        ref={ref}
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ selected, disabled }}
        testID={testID}
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: tokens.space[2],
            paddingHorizontal: tokens.space[3],
            paddingVertical: tokens.space[1],
            borderRadius: tokens.radius.pill,
            backgroundColor: bgColor,
            borderWidth: selected ? StyleSheet.hairlineWidth : 0,
            borderColor,
            opacity: disabled ? 0.5 : 1,
          },
          style,
        ]}
      >
        {icon}
        <Text
          style={{
            fontSize: tokens.font.label.size,
            fontWeight: tokens.font.label.weight,
            color: textColor,
          }}
        >
          {label}
        </Text>
        {trailingIcon}
      </Pressable>
    );
  }
);

GlassChip.displayName = 'GlassChip';
