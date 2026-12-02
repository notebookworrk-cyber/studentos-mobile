import React, { forwardRef, useMemo } from 'react';
import { View, StyleSheet, Platform, Pressable, type AccessibilityState, type AccessibilityRole, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSharedValue, useAnimatedStyle, withSpring, withTiming, Easing, default as Animated } from 'react-native-reanimated';
import type { GlassTier, Tokens } from '@studentos/design-tokens';
import { shadowStyle } from '../utils/shadows';
import { getRgbaAlpha, setRgbaAlpha, withAlpha } from '../utils/color';
import { useTheme } from '../providers/ThemeProvider';

// Reanimated 4 returns a branded style handle that only animated components accept.
const AnimatedView = Animated.createAnimatedComponent(View);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface GlassSurfaceProps {
  /** Glass tier determining blur, opacity, and shadow */
  tier?: GlassTier;
  /** Additional style overrides */
  style?: StyleProp<ViewStyle>;
  /** Children content */
  children?: React.ReactNode;
  /** Press handler - adds press animation */
  onPress?: () => void;
  /** Long-press handler, e.g. to open a context menu */
  onLongPress?: () => void;
  /** Accessibility label */
  accessibilityLabel?: string;
  /** Accessibility hint */
  accessibilityHint?: string;
  /** Accessibility state (selected/disabled/busy) */
  accessibilityState?: AccessibilityState;
  /** Accessibility role (button/tab/checkbox...) */
  accessibilityRole?: AccessibilityRole;
  /** Layout callback, e.g. to measure the surface for overlays */
  onLayout?: (event: LayoutChangeEvent) => void;
  /** Test ID */
  testID?: string;
  /** Disable press animation */
  disablePressAnimation?: boolean;
  /** Disable focus ring */
  disableFocusRing?: boolean;
  /** Selected state - applies accent tint */
  selected?: boolean;
  /** Custom tint color for selected state (defaults to accent.primary) */
  selectedTint?: string;
  /** Border radius override */
  borderRadius?: number;
  /** Allow popovers/menus to escape the surface (default 'hidden' for the glass edge) */
  overflow?: 'hidden' | 'visible';
}

/** Uniform view of a tier: not every tier declares a shadow, so widen the union. */
type TierConfig = { fill: string; blur: number; shadow?: keyof Tokens['shadow'] };

/**
 * Token blur is a CSS px radius (12-30); BlurView.intensity is 1-100.
 * A CSS blur(20px) over the 20-30px design range is visually "strong", which
 * lands near 60 on the 1-100 scale.
 */
const blurPxToIntensity = (px: number): number => Math.min(100, Math.max(1, Math.round(px * 3)));

export const GlassSurface = forwardRef<View, GlassSurfaceProps>(
  (
    {
      tier = 'primary',
      style,
      children,
      onPress,
      onLongPress,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  accessibilityRole,
  onLayout,
      testID,
      disablePressAnimation = false,
      disableFocusRing = false,
      selected = false,
      selectedTint,
      borderRadius,
      overflow = 'hidden',
    },
    ref
  ) => {
    const { glassIntensity, accentStart, tokens } = useTheme();
    const tierConfig: TierConfig = tokens.glass.tiers[tier];
    const pressScale = useSharedValue(1);
    const focusOpacity = useSharedValue(0);

    // Spec 10.3: the three intensity stops move base opacity by +/-10% and blur
    // by +/-6px, staying inside the tier's contrast floor.
    const intensityStep = glassIntensity === 'subtle' ? -1 : glassIntensity === 'bold' ? 1 : 0;
    const blur = Math.max(0, tierConfig.blur + intensityStep * 6);
    const baseFill =
      intensityStep === 0
        ? tierConfig.fill
        : (() => {
            const alpha = getRgbaAlpha(tierConfig.fill);
            return alpha === null
              ? tierConfig.fill
              : setRgbaAlpha(tierConfig.fill, alpha * (1 + intensityStep * 0.1));
          })();

    const surfaceStyle = useMemo<ViewStyle>(
      () => ({
        overflow,
        borderRadius: borderRadius ?? tokens.radius.xl,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: tokens.glass.border,
        backgroundColor: selected ? selectedTint ?? withAlpha(accentStart, 0.12) : baseFill,
        ...shadowStyle(tierConfig.shadow),
      }),
      [overflow, tier, selected, selectedTint, borderRadius, baseFill, accentStart, tierConfig.shadow]
    );

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: pressScale.value }],
      opacity: 1 - focusOpacity.value * 0.08,
    }));

    const handlePressIn = () => {
      if (!disablePressAnimation) pressScale.value = withSpring(0.97, tokens.motion.spring.snappy);
    };

    const handlePressOut = () => {
      if (!disablePressAnimation) pressScale.value = withSpring(1, tokens.motion.spring.snappy);
    };

    const handleFocus = () => {
      if (!disableFocusRing) {
        focusOpacity.value = withTiming(1, {
          duration: tokens.motion.duration.fast,
          easing: Easing.out(Easing.cubic),
        });
      }
    };

    const handleBlur = () => {
      if (!disableFocusRing) {
        focusOpacity.value = withTiming(0, {
          duration: tokens.motion.duration.normal,
          easing: Easing.out(Easing.cubic),
        });
      }
    };

    const body = (): React.ReactNode => {
      const inner = (
        <View
          style={{
            flex: 1,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: tokens.glass.borderTopHighlight,
          }}
        >
          {children}
        </View>
      );

      // BlurView is native-only; web falls back to the translucent fill already on surfaceStyle.
      if (Platform.OS === 'web' || blur === 0) return inner;

      return (
        <BlurView intensity={blurPxToIntensity(blur)} tint="light" style={StyleSheet.absoluteFill}>
          {inner}
        </BlurView>
      );
    };

    if (!onPress) {
      return (
        <AnimatedView
          ref={ref}
          onLayout={onLayout}
          style={[surfaceStyle, animatedStyle, style]}
          testID={testID}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          accessibilityState={accessibilityState}
        >
          {body()}
        </AnimatedView>
      );
    }

    return (
      <AnimatedPressable
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onLayout={onLayout}
        accessible
        accessibilityRole={accessibilityRole ?? 'button'}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={accessibilityState}
        testID={testID}
        style={[surfaceStyle, animatedStyle, style]}
      >
        {body()}
      </AnimatedPressable>
    );
  }
);

GlassSurface.displayName = 'GlassSurface';
