import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Rect, Svg } from 'react-native-svg';
import { GlassSurface, tokens, useTheme } from '@studentos/ui-components';

const HOLD_MS = 2000;
const INSET = 4;

const AnimatedRect = Animated.createAnimatedComponent(Rect);

function useClock(): { time: string; date: string } {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);

  return useMemo(
    () => ({
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }),
    }),
    [now],
  );
}

/**
 * Home's time card. Holding for 2000ms draws a radial ring around the card and
 * opens Focus Mode; releasing early retracts it, so a stray touch never navigates.
 * The ring follows the rounded-rect path (SVG rect dash), not a circle overlay.
 */
export function TimeCard() {
  const { accentStart } = useTheme();
  const router = useRouter();
  const { time, date } = useClock();

  const progress = useSharedValue(0);
  const [size, setSize] = useState({ width: 0, height: 0 });

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height },
    );
  }, []);

  useEffect(() => () => cancelAnimation(progress), [progress]);

  const radius = tokens.radius.md;
  const innerW = Math.max(size.width - INSET * 2, 0);
  const innerH = Math.max(size.height - INSET * 2, 0);
  const perimeter = useMemo(() => {
    if (innerW <= radius * 2 || innerH <= radius * 2) return 0;
    return 2 * (innerW - radius * 2) + 2 * (innerH - radius * 2) + 2 * Math.PI * radius;
  }, [innerW, innerH, radius]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: perimeter * (1 - progress.value),
  }));

  const start = () => {
    if (perimeter === 0) return;
    progress.value = withTiming(1, { duration: HOLD_MS, easing: Easing.linear });
  };

  const cancel = () => {
    cancelAnimation(progress);
    progress.value = withTiming(0, { duration: 150, easing: Easing.out(Easing.quad) });
  };

  const complete = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    cancelAnimation(progress);
    progress.value = 0;
    router.push('/focus');
  };

  return (
    <GlassSurface
      tier="primary"
      borderRadius={radius}
      disablePressAnimation
      style={styles.card}
    >
      {perimeter > 0 ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
          <Svg width="100%" height="100%">
            <AnimatedRect
              x={INSET}
              y={INSET}
              width={innerW}
              height={innerH}
              rx={radius}
              ry={radius}
              fill="none"
              stroke={accentStart}
              strokeWidth={2}
              strokeDasharray={`${perimeter} ${perimeter}`}
              animatedProps={animatedProps}
            />
          </Svg>
        </View>
      ) : null}

      <Pressable
        delayLongPress={HOLD_MS}
        onPressIn={start}
        onPressOut={cancel}
        onLongPress={complete}
        onLayout={onLayout}
        style={styles.press}
        accessibilityRole="button"
        accessibilityLabel={`Current time ${time}, ${date}`}
        accessibilityHint="Hold for two seconds to open focus mode"
      >
        <Text style={styles.time}>{time}</Text>
        <Text style={styles.date}>{date}</Text>
        <Text style={styles.hint}>Hold to focus</Text>
      </Pressable>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: tokens.space[8],
    paddingHorizontal: tokens.space[6],
    overflow: 'hidden',
  },
  press: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.space[1],
  },
  time: {
    fontSize: tokens.font.numeral.size,
    fontWeight: tokens.font.numeral.weight,
    fontVariant: ['tabular-nums'],
    color: tokens.text.primary,
  },
  date: {
    fontSize: tokens.font.title.size,
    fontWeight: tokens.font.title.weight,
    color: tokens.text.secondary,
  },
  hint: {
    marginTop: tokens.space[3],
    fontSize: tokens.font.label.size,
    fontWeight: tokens.font.label.weight,
    color: tokens.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
