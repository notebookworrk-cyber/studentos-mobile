import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { Pause, Play, RotateCcw } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { GlassButton } from '../GlassButton';
import { SubjectBadge } from '../SubjectBadge';
import { tokens, type SubjectKey } from '@studentos/design-tokens';

export interface FocusTimerProps {
  /** Session length in minutes */
  minutes: number;
  /** Subject tinting the ring and badge */
  subject?: SubjectKey;
  /** Fires once when the countdown reaches zero */
  onComplete?: () => void;
  /** Fires on every whole-minute boundary while running */
  onMinuteTick?: (remaining: number) => void;
  /** Enables the pause / resume / reset controls */
  interactive?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const RING = 260;
const STROKE = 8;

/** "25:00" */
export function formatCountdown(seconds: number): string {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.max(0, seconds) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Countdown ring built from two rotating half-discs - avoids pulling in
 * react-native-svg for one circle. Runs entirely off a local interval:
 * Focus Mode must keep counting with no network.
 */
export const FocusTimer = ({
  minutes,
  subject,
  onComplete,
  onMinuteTick,
  interactive = true,
  style,
  testID,
}: FocusTimerProps) => {
  const total = minutes * 60;
  const [remaining, setRemaining] = useState(total);
  const [running, setRunning] = useState(false);
  const completed = useRef(false);

  const progress = useSharedValue(0);
  const glow = useSharedValue(0.4);

  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [running]);

  // Whole-minute boundaries drive the tick callback (and any per-minute haptic).
  useEffect(() => {
    if (remaining % 60 === 0 && remaining < total) onMinuteTick?.(remaining);
  }, [remaining, total, onMinuteTick]);

  useEffect(() => {
    if (remaining === 0 && !completed.current) {
      completed.current = true;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onComplete?.();
    }
    if (remaining > 0) completed.current = false;
  }, [remaining, onComplete]);

  progress.value = withTiming(total === 0 ? 0 : remaining / total, {
    duration: tokens.motion.duration.normal,
    easing: Easing.linear,
  });

  useEffect(() => {
    if (running) {
      glow.value = withRepeat(
        withTiming(1, { duration: tokens.motion.duration.slow, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
    } else {
      cancelAnimation(glow);
      glow.value = withTiming(0.4, { duration: tokens.motion.duration.fast });
    }
    return () => cancelAnimation(glow);
  }, [running, glow]);

  const reset = useCallback(() => {
    setRunning(false);
    setRemaining(total);
    completed.current = false;
  }, [total]);

  const firstHalf = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.value * 360}deg` }],
  }));
  const secondHalf = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(progress.value - 0.5) * 360}deg` }],
  }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  const hue = subject ? tokens.subject[subject] : tokens.accent.primaryStart;
  // Ring is split into two halves; the right half is masked and only shows past 50%.
  const showSecond = remaining / total <= 0.5;
  const fillRatio = remaining / total;

  const halfStyle = {
    position: 'absolute' as const,
    width: RING / 2,
    height: RING,
    overflow: 'hidden' as const,
  };

  const arc = (borderColor: string, radius: number) => ({
    position: 'absolute' as const,
    top: 0,
    left: 0,
    width: RING,
    height: RING,
    borderRadius: radius,
    borderWidth: STROKE,
    borderColor,
  });

  return (
    <View style={[{ alignItems: 'center', gap: tokens.space[5] }, style]} testID={testID}>
      {subject && (
        <SubjectBadge subject={subject} size="md" />
      )}

      <View
        style={{ width: RING, height: RING, alignItems: 'center', justifyContent: 'center' }}
        accessibilityRole="timer"
        accessibilityLabel={`${formatCountdown(remaining)} remaining`}
      >
        {/* Pulsing halo behind the ring, so the timer reads as "active" */}
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              width: RING + 24,
              height: RING + 24,
              borderRadius: (RING + 24) / 2,
              borderWidth: 2,
              borderColor: hue,
            },
            glowStyle,
          ]}
        />

        {/* Track */}
        <View
          style={[
            arc(tokens.glass.fill, RING / 2),
            { width: RING - STROKE * 2, height: RING - STROKE * 2, top: STROKE, left: STROKE, opacity: 0.35 },
          ]}
        />

        {/* Progress - left half */}
        <Animated.View style={[halfStyle, { left: 0 }, firstHalf]}>
          <View style={arc(hue, RING / 2)} />
        </Animated.View>

        {/* Progress - right half, only visible past 50% remaining */}
        {showSecond && (
          <Animated.View style={[halfStyle, { right: 0 }, secondHalf]}>
            <View style={arc(hue, RING / 2)} />
          </Animated.View>
        )}

        <Text
          style={{
            fontSize: tokens.font.numeral.size,
            fontWeight: tokens.font.numeral.weight,
            color: tokens.text.primary,
            fontVariant: ['tabular-nums'],
          }}
        >
          {formatCountdown(remaining)}
        </Text>
        <Text style={{ fontSize: tokens.font.label.size, color: tokens.text.tertiary }}>
          {fillRatio > 0 ? `${Math.round(fillRatio * 100)}% left` : 'Complete'}
        </Text>
      </View>

      {interactive && (
        <View style={{ flexDirection: 'row', gap: tokens.space[3] }}>
          <GlassButton
            title={running ? 'Pause' : remaining < total ? 'Resume' : 'Start'}
            icon={running ? Pause : Play}
            variant="primary"
            size="lg"
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
              setRunning((r) => !r);
            }}
          />
          <GlassButton
            title="Reset"
            icon={RotateCcw}
            variant="ghost"
            size="lg"
            onPress={reset}
            disabled={remaining === total}
          />
        </View>
      )}
    </View>
  );
};
