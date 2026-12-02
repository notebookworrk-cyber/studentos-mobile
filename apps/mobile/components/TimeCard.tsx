import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  cancelAnimation,
  runOnJS,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Rect, Svg } from 'react-native-svg';
import {
  CloudSun,
  CloudRain,
  Cloud,
  CloudLightning,
  Snowflake,
  Sun,
  Moon,
  MessageCircle,
  Music,
  Film,
  type LucideIcon,
} from 'lucide-react-native';
import { GlassSurface, MiniBars, MiniCalendar, WeekDotRow, useTheme } from '@studentos/ui-components';
import type { Tokens, WeatherKey } from '@studentos/design-tokens';
import { useHome, type TimeCardMode } from '../lib/homeStore';

const HOLD_MS = 2000;
const INSET = 4;

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const MODES: TimeCardMode[] = ['allinone', 'weather', 'screentime', 'timedate'];
const MODE_LABEL: Record<TimeCardMode, string> = {
  allinone: 'ALL-IN-ONE',
  weather: 'TIME + WEATHER',
  screentime: 'SCREEN TIME',
  timedate: 'TIME + DATE',
};

const WEATHER_ICON: Record<WeatherKey | 'partlyCloudy', LucideIcon> = {
  clearDay: Sun,
  partlyCloudy: CloudSun,
  cloudy: Cloud,
  rain: CloudRain,
  storm: CloudLightning,
  snow: Snowflake,
  night: Moon,
};

function useClock(): { now: Date; time: string; ampm: string; date: string } {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);

  return useMemo(() => {
    const hours = now.getHours();
    const h12 = hours % 12 === 0 ? 12 : hours % 12;
    return {
      now,
      time: `${String(h12).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      ampm: hours >= 12 ? 'PM' : 'AM',
      date: now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }),
    };
  }, [now]);
}

const SCREEN_TIME_VALUES = [0.35, 0.55, 0.75, 0.5, 0.95, 0.65, 0.45];

/**
 * Home's hero time card. Swipes horizontally through four modes (all-in-one,
 * weather, screen time, time+date); each keeps the same glass language while
 * swapping the content. Holding for 2000ms draws a rounded-rect progress ring
 * around the card and opens Focus Mode; releasing early retracts it.
 */
export function TimeCard() {
  const { accentStart, tokens } = useTheme();
  const styles = makeStyles(tokens);
  const router = useRouter();
  const { now, time, ampm, date } = useClock();
  const { timeCardMode, setTimeCardMode, weather } = useHome();

  const WeatherIcon = WEATHER_ICON[weather.code] ?? CloudSun;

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

  const swipe = (dir: 1 | -1) => {
    void Haptics.selectionAsync().catch(() => {});
    const idx = Math.max(0, MODES.indexOf(timeCardMode));
    const next: TimeCardMode = MODES[(idx + dir + MODES.length) % MODES.length]!;
    setTimeCardMode(next);
  };

  // Horizontal pan flips the time-card mode. Inner gesture activates at 18px,
  // before the tab-level swipe (24px), so swipes on the card change modes and
  // swipes anywhere else change tabs. Vertical movement fails the gesture so
  // home-screen scrolling still wins.
  const modePan = Gesture.Pan()
    .activeOffsetX([-18, 18])
    .failOffsetY([-20, 20])
    .onEnd((e) => {
      'worklet';
      if (Math.abs(e.translationX) > 18) {
        runOnJS(swipe)(e.translationX > 0 ? 1 : -1);
      }
    });

  return (
    <View>
      <GestureDetector gesture={modePan}>
      <GlassSurface
        tier="primary"
        borderRadius={radius}
        disablePressAnimation
        style={styles.card}
        onLayout={onLayout}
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
          onPressOut={cancel}
          onPressIn={start}
          onLongPress={complete}
          style={styles.press}
          accessibilityRole="button"
          accessibilityLabel={`Current time ${time} ${ampm}, ${date}`}
          accessibilityHint="Hold for two seconds to open focus mode, swipe to change mode"
        >
          {timeCardMode === 'allinone' && (
            <View style={styles.allInOne}>
              <View style={styles.allInOneHeader}>
                <View style={styles.allInOneTimeBlock}>
                  <Text style={styles.bigTime}>{time}</Text>
                  <Text style={styles.bigAmPm}>{ampm}</Text>
                  <Text style={styles.allInOneDate}>{date}</Text>
                </View>
                <View style={styles.weatherBlock}>
                  <WeatherIcon size={30} color={tokens.weather.partlyCloudy.tint} strokeWidth={1.75} />
                  <Text style={styles.temp}>{weather.temp}°</Text>
                </View>
              </View>
              <MiniCalendar
                year={now.getFullYear()}
                month={now.getMonth() + 1}
                selected={`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`}
                onSelect={() => {}}
                style={styles.miniCal}
              />
            </View>
          )}

          {timeCardMode === 'weather' && (
            <View style={styles.centerBlock}>
              <Text style={styles.modeDate}>
                {now.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}
              </Text>
              <WeatherIcon size={44} color={tokens.weather.partlyCloudy.tint} strokeWidth={1.5} />
              <Text style={styles.tempLarge}>{weather.temp}°</Text>
              <Text style={styles.weatherLabel}>{tokens.weather[weather.code].label}</Text>
              <Text style={styles.hilo}>
                H: {weather.high}°  L: {weather.low}°
              </Text>
            </View>
          )}

          {timeCardMode === 'screentime' && (
            <View style={styles.centerBlock}>
              <Text style={styles.modeDate}>Screen Time</Text>
              <Text style={styles.screenHours}>3h 42m</Text>
              <MiniBars values={SCREEN_TIME_VALUES} activeIndex={4} width={128} height={52} />
              <WeekDotRow style={{ marginTop: 6 }} />
              <View style={styles.socialRow}>
                <View style={[styles.socialDot, { backgroundColor: '#22c55e' }]}>
                  <MessageCircle size={11} color="#fff" strokeWidth={2.5} />
                </View>
                <View style={[styles.socialDot, { backgroundColor: '#a855f7' }]}>
                  <Music size={11} color="#fff" strokeWidth={2.5} />
                </View>
                <View style={[styles.socialDot, { backgroundColor: '#ef4444' }]}>
                  <Film size={11} color="#fff" strokeWidth={2.5} />
                </View>
              </View>
            </View>
          )}

          {timeCardMode === 'timedate' && (
            <View style={styles.centerBlock}>
              <Text style={styles.bigTime}>{time}</Text>
              <Text style={styles.bigAmPm}>{ampm}</Text>
              <Text style={styles.modeDate}>{date}</Text>
            </View>
          )}
        </Pressable>
      </GlassSurface>
      </GestureDetector>

      {/* Swipe hint strip below the card, like the reference's mode chips */}
      <View style={styles.hintRow}>
        {MODES.map((m) => (
          <Pressable
            key={m}
            onPress={() => setTimeCardMode(m)}
            accessibilityRole="button"
            accessibilityState={{ selected: m === timeCardMode }}
            style={[styles.modeChip, m === timeCardMode && styles.modeChipActive]}
          >
            <Text
              style={[
                styles.modeChipText,
                m === timeCardMode && styles.modeChipTextActive,
              ]}
              numberOfLines={1}
            >
              {MODE_LABEL[m]}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.holdHint}>
        <Text style={styles.holdHintIcon}>👆</Text>
        <Text style={styles.holdHintText}>Long-press any time card for 2 seconds to enter Focus Mode</Text>
      </View>
    </View>
  );
}

const makeStyles = (t: Tokens) =>
  StyleSheet.create({
    card: {
      minHeight: 210,
      overflow: 'hidden',
    },
    press: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: t.space[4],
    },
    bigTime: {
      fontSize: 48,
      fontWeight: '300',
      fontVariant: ['tabular-nums'],
      color: t.text.primary,
      lineHeight: 52,
    },
    bigAmPm: {
      fontSize: 13,
      fontWeight: '600',
      color: t.text.secondary,
      letterSpacing: 1,
      marginTop: 2,
    },
    allInOne: {
      width: '100%',
      gap: t.space[2],
    },
    allInOneHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
    },
    allInOneTimeBlock: { gap: 0 },
    allInOneDate: {
      fontSize: t.font.label.size,
      color: t.text.secondary,
      marginTop: 2,
    },
    weatherBlock: { alignItems: 'center', gap: 2 },
    temp: {
      fontSize: 18,
      fontWeight: '600',
      color: t.text.primary,
      fontVariant: ['tabular-nums'],
    },
    miniCal: { alignSelf: 'center' },
    centerBlock: { alignItems: 'center', gap: 4 },
    modeDate: {
      fontSize: t.font.label.size,
      color: t.text.secondary,
    },
    tempLarge: {
      fontSize: 44,
      fontWeight: '300',
      color: t.text.primary,
      fontVariant: ['tabular-nums'],
      lineHeight: 48,
    },
    weatherLabel: {
      fontSize: t.font.label.size,
      color: t.text.secondary,
    },
    hilo: {
      fontSize: t.font.label.size,
      color: t.text.tertiary,
      fontVariant: ['tabular-nums'],
    },
    screenHours: {
      fontSize: 34,
      fontWeight: '300',
      color: t.text.primary,
      fontVariant: ['tabular-nums'],
    },
    socialRow: {
      flexDirection: 'row',
      gap: 6,
      marginTop: 4,
    },
    socialDot: {
      width: 20,
      height: 20,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    hintRow: {
      flexDirection: 'row',
      gap: t.space[1],
      marginTop: t.space[2],
    },
    modeChip: {
      flex: 1,
      paddingVertical: 5,
      paddingHorizontal: 4,
      borderRadius: t.radius.pill,
      backgroundColor: t.glass.fill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
      alignItems: 'center',
    },
    modeChipActive: {
      backgroundColor: t.glass.fillInteractive,
      borderColor: `${t.accent.primaryStart}99`,
    },
    modeChipText: {
      fontSize: 8.5,
      fontWeight: '600',
      letterSpacing: 0.4,
      color: t.text.tertiary,
    },
    modeChipTextActive: {
      color: t.text.primary,
    },
    holdHint: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
      marginTop: t.space[2],
      paddingHorizontal: t.space[2],
    },
    holdHintIcon: { fontSize: 13 },
    holdHintText: {
      flex: 1,
      fontSize: t.font.label.size,
      color: t.text.tertiary,
    },
  });


