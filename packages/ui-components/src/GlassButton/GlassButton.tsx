import React, { forwardRef } from 'react';
import type { View} from 'react-native';
import { Text, Pressable, StyleSheet, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import Animated from 'react-native-reanimated';
import { tokens } from '@studentos/design-tokens';
import type { LucideIcon } from 'lucide-react-native';
import { shadowStyle } from '../utils/shadows';
import { useTheme } from '../providers/ThemeProvider';

// Reanimated 4 returns a branded style handle that only animated components accept.
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type ButtonVariant = 'primary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface SizeConfig {
  height: number;
  paddingHorizontal: number;
  fontSize: number;
  iconSize: number;
  gap: number;
}

const SIZE_CONFIG: Record<ButtonSize, SizeConfig> = {
  sm: { height: 36, paddingHorizontal: tokens.space[3], fontSize: tokens.font.label.size, iconSize: 16, gap: tokens.space[2] },
  md: { height: 44, paddingHorizontal: tokens.space[4], fontSize: tokens.font.body.size, iconSize: 18, gap: tokens.space[2] },
  lg: { height: 52, paddingHorizontal: tokens.space[5], fontSize: 14, iconSize: 20, gap: tokens.space[3] },
};

const VARIANT_STYLES: Record<ButtonVariant, { fill: string; textColor: string }> = {
  primary: { fill: tokens.accent.primaryStart, textColor: tokens.text.onAccent },
  ghost: { fill: tokens.glass.fillInteractive, textColor: tokens.text.primary },
  danger: { fill: tokens.accent.error, textColor: tokens.text.onAccent },
};

export interface GlassButtonProps {
  /** Button variant */
  variant?: ButtonVariant;
  /** Button size */
  size?: ButtonSize;
  /** Button text */
  title: string;
  /** Leading icon (Lucide icon component) */
  icon?: LucideIcon;
  /** Trailing icon (Lucide icon component) */
  trailingIcon?: LucideIcon;
  /** Loading state */
  loading?: boolean;
  /** Full width */
  fullWidth?: boolean;
  /** Press handler */
  onPress?: () => void;
  /** Disabled */
  disabled?: boolean;
  /** Custom style */
  style?: StyleProp<ViewStyle>;
  /** Text style */
  textStyle?: TextStyle;
  /** Accessibility label - defaults to title */
  accessibilityLabel?: string;
  /** Test ID */
  testID?: string;
}

export const GlassButton = forwardRef<View, GlassButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      title,
      icon: Icon,
      trailingIcon: TrailingIcon,
      loading = false,
      fullWidth = false,
      style,
      textStyle,
      disabled,
      onPress,
      accessibilityLabel,
      testID,
    },
    ref
  ) => {
    const sizeConfig = SIZE_CONFIG[size];
    const { accentStart } = useTheme();
    const variantConfig = VARIANT_STYLES[variant];
    const isDisabled = disabled || loading;
    const pressScale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: pressScale.value }],
      opacity: isDisabled ? 0.5 : 1,
    }));

    const containerStyle: ViewStyle = {
      height: sizeConfig.height,
      paddingHorizontal: sizeConfig.paddingHorizontal,
      justifyContent: 'center',
      alignItems: 'center',
      gap: sizeConfig.gap,
      borderRadius: tokens.radius.md,
      backgroundColor: variant === 'primary' ? accentStart : variantConfig.fill,
      ...(variant === 'primary' || variant === 'danger'
        ? shadowStyle('elevated')
        : {
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: tokens.glass.border,
          }),
      ...(fullWidth ? { width: '100%' } : {}),
    };

    return (
      <AnimatedPressable
        ref={ref}
        onPress={isDisabled ? undefined : onPress}
        disabled={isDisabled}
        onPressIn={() => {
          pressScale.value = withSpring(0.97, tokens.motion.spring.snappy);
        }}
        onPressOut={() => {
          pressScale.value = withTiming(1, { duration: tokens.motion.duration.fast });
        }}
        style={[containerStyle, animatedStyle, style]}
        accessibilityLabel={accessibilityLabel ?? title}
        accessibilityRole="button"
        accessibilityState={{ disabled: !!isDisabled, busy: loading }}
        testID={testID}
      >
        {Icon && !loading && <Icon size={sizeConfig.iconSize} color={variantConfig.textColor} strokeWidth={2} />}
        <Text
          numberOfLines={1}
          style={[
            {
              fontSize: sizeConfig.fontSize,
              fontWeight: tokens.font.title.weight,
              color: variantConfig.textColor,
            },
            textStyle,
          ]}
        >
          {loading ? 'Loading...' : title}
        </Text>
        {TrailingIcon && !loading && <TrailingIcon size={sizeConfig.iconSize} color={variantConfig.textColor} strokeWidth={2} />}
      </AnimatedPressable>
    );
  }
);

GlassButton.displayName = 'GlassButton';
