import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react-native';
import { tokens } from '@studentos/design-tokens';
import { useTheme } from '../providers/ThemeProvider';
import { shadowStyle } from '../utils/shadows';
import type { LucideIcon } from 'lucide-react-native';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  visible: boolean;
  message: string;
  variant?: ToastVariant;
  /** Auto-dismiss delay in ms. Pass 0 to keep it up until dismissed. */
  duration?: number;
  onDismiss: () => void;
  /** Optional trailing action, e.g. "Undo" */
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const VARIANT: Record<ToastVariant, { hue: string; icon: LucideIcon }> = {
  success: { hue: tokens.accent.success, icon: CheckCircle2 },
  error: { hue: tokens.accent.error, icon: XCircle },
  warning: { hue: tokens.accent.warning, icon: AlertTriangle },
  info: { hue: tokens.accent.primaryStart, icon: Info },
};

/**
 * Floating toast. Deliberately not a Modal - it must not trap focus or
 * interrupt an in-progress answer. Renders null while hidden.
 */
export const Toast = ({
  visible,
  message,
  variant = 'info',
  duration = 3000,
  onDismiss,
  actionLabel,
  onAction,
  style,
  testID,
}: ToastProps) => {
  const { tokens } = useTheme();
  const progress = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!visible) {
      progress.value = withTiming(0, { duration: tokens.motion.duration.fast });
      return;
    }

    progress.value = withTiming(1, {
      duration: tokens.motion.duration.normal,
      easing: Easing.out(Easing.cubic),
    });

    if (duration > 0) {
      timer.current = setTimeout(onDismiss, duration);
    }
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [visible, duration, onDismiss, progress]);

  const wrapperStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * -24 }],
  }));

  if (!visible) return null;

  const { hue, icon: Icon } = VARIANT[variant];

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        {
          position: 'absolute',
          top: tokens.space[10],
          left: tokens.space[4],
          right: tokens.space[4],
          zIndex: tokens.zIndex.toast,
        },
        wrapperStyle,
        style,
      ]}
      testID={testID}
    >
      <View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: tokens.space[3],
            paddingVertical: tokens.space[3],
            paddingHorizontal: tokens.space[4],
            borderRadius: tokens.radius.lg,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: tokens.glass.border,
            overflow: 'hidden',
          },
          shadowStyle('floating'),
        ]}
      >
        <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />

        <Icon size={20} color={hue} strokeWidth={2} />

        <Text
          numberOfLines={2}
          style={{ flex: 1, fontSize: tokens.font.body.size, color: tokens.text.primary }}
        >
          {message}
        </Text>

        {actionLabel && onAction && (
          <Pressable onPress={onAction} accessibilityRole="button" hitSlop={tokens.space[2]}>
            <Text style={{ fontSize: tokens.font.label.size, fontWeight: tokens.font.label.weight, color: hue }}>
              {actionLabel}
            </Text>
          </Pressable>
        )}

        <Pressable
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          hitSlop={tokens.space[2]}
        >
          <X size={16} color={tokens.text.tertiary} strokeWidth={2} />
        </Pressable>
      </View>
    </Animated.View>
  );
};
