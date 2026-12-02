import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, Pause, Play, FastForward, Repeat } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import {
  GlassSurface,
  GlassButton,
  formatCountdown,
  useTheme,
} from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { useStudy } from '../lib/studyStore';

// Session configuration mirrors the reference: 25:00, Mathematics, session 1 of 4.
const SESSION_MINUTES = 25;
const SESSIONS = 4;
const ACCIDENTAL_EXIT_MS = 5000;



export default function FocusModeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);
  const { focusSession, nextFocusSession } = useStudy();

  const [remaining, setRemaining] = useState(SESSION_MINUTES * 60);
  const [running, setRunning] = useState(true);
  const [done, setDone] = useState(false);
  const [confirmingExit, setConfirmingExit] = useState(false);
  const startedAt = useRef(Date.now());

  // Breathing glow around the timer while the session runs, like the reference.
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (running && !done) {
      pulse.value = withRepeat(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
    } else {
      pulse.value = withTiming(0, { duration: 600 });
    }
  }, [running, done, pulse]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0.45, 0.9]),
    transform: [{ scale: interpolate(pulse.value, [0, 1], [1, 1.07]) }],
  }));

  useEffect(() => {
    if (!running || done) return;
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setDone(true);
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, done]);

  const exit = () => router.back();

  const requestExit = () => {
    if (Date.now() - startedAt.current < ACCIDENTAL_EXIT_MS) {
      exit();
      return;
    }
    if (confirmingExit) {
      exit();
      return;
    }
    setConfirmingExit(true);
  };

  const toggle = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setRunning((r) => !r);
  };

  const skipBreak = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    // Skipping the break jumps straight into the next session, like the reference's flow.
    setRemaining(SESSION_MINUTES * 60);
    setRunning(true);
    setDone(false);
    nextFocusSession();
  };

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top + tokens.space[4], paddingBottom: insets.bottom + tokens.space[4] },
      ]}
    >
      {/* Header: subject + topic + close, like the reference's FOCUS MODE header */}
      <View style={styles.header}>
        <Text style={styles.subject}>Mathematics</Text>
        <Text style={styles.topic}>Quadratic Equations</Text>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={requestExit}
          accessibilityLabel="Close focus mode"
          style={styles.close}
        >
          <X size={18} color={tokens.text.primary} strokeWidth={2} />
        </GlassSurface>
      </View>

      {/* Session indicator */}
      <Text style={styles.sessionLabel}>
        Focus Session - {focusSession}/{SESSIONS}
      </Text>

      {/* The big countdown */}
      <View style={styles.timerWrap} accessibilityRole="timer" accessibilityLabel={`${formatCountdown(remaining)} remaining`}>
        <Animated.View style={[styles.glowRing, glowStyle]} />
        <Text style={styles.timer}>{formatCountdown(remaining)}</Text>
        <Text style={styles.phase}>{done ? 'Session complete' : running ? 'Focusing' : 'Paused'}</Text>
      </View>

      {/* Progress dots: 4 sessions */}
      <View style={styles.dots}>
        {Array.from({ length: SESSIONS }, (_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i < focusSession - 1 && styles.dotDone,
              i === focusSession - 1 && styles.dotCurrent,
            ]}
          />
        ))}
      </View>

      {confirmingExit ? (
        <GlassSurface tier="elevated" style={styles.confirm} borderRadius={tokens.radius.lg}>
          <Text style={styles.confirmTitle}>End session?</Text>
          <Text style={styles.confirmBody}>
            Your progress for this session will be saved as partial focus time.
          </Text>
          <View style={styles.confirmActions}>
            <GlassButton title="Keep going" variant="ghost" size="md" onPress={() => setConfirmingExit(false)} style={styles.confirmBtn} />
            <GlassButton title="End Session" variant="danger" size="md" onPress={exit} style={styles.confirmBtn} />
          </View>
        </GlassSurface>
      ) : (
        <View style={styles.controls}>
          {/* End Session - left pill */}
          <GlassButton title="End Session" variant="ghost" size="md" onPress={requestExit} />

          {/* Play / pause - the big center control */}
          <GlassSurface
            tier="floating"
            borderRadius={tokens.radius.pill}
            onPress={toggle}
            accessibilityLabel={running ? 'Pause session' : 'Resume session'}
            style={styles.mainControl}
          >
            {running ? (
              <Pause size={26} color={tokens.text.primary} strokeWidth={2.25} />
            ) : (
              <Play size={26} color={tokens.text.primary} strokeWidth={2.25} />
            )}
          </GlassSurface>

          {/* Skip break - right pill */}
          <GlassButton
            title="Skip Break"
            variant="ghost"
            size="md"
            icon={FastForward}
            onPress={skipBreak}
          />
        </View>
      )}

      {done && (
        <GlassSurface tier="elevated" style={styles.confirm} borderRadius={tokens.radius.lg}>
          <Text style={styles.confirmTitle}>Session complete 🎉</Text>
          <Text style={styles.confirmBody}>25 minutes of deep focus on {`Quadratic Equations`}.</Text>
          <View style={styles.confirmActions}>
            <GlassButton title="Start next session" icon={Repeat} variant="primary" size="md" onPress={skipBreak} />
          </View>
        </GlassSurface>
      )}
    </View>
  );
}

const makeStyles = (t: Tokens) =>
  StyleSheet.create({
    root: {
      flex: 1,
      paddingHorizontal: t.space[5],
      justifyContent: 'space-between',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: t.space[2],
      position: 'relative',
    },
    subject: {
      fontSize: 19,
      fontWeight: '700',
      color: t.text.primary,
    },
    topic: {
      fontSize: t.font.body.size,
      color: t.text.secondary,
    },
    close: {
      position: 'absolute',
      right: 0,
      top: -t.space[1],
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sessionLabel: {
      textAlign: 'center',
      fontSize: t.font.label.size,
      color: t.text.tertiary,
      marginTop: t.space[2],
    },
    timerWrap: {
      alignItems: 'center',
      gap: t.space[2],
    },
    glowRing: {
      position: 'absolute',
      width: 240,
      height: 240,
      borderRadius: 120,
      borderWidth: 1.5,
      borderColor: 'rgba(110, 140, 255, 0.35)',
      backgroundColor: 'rgba(90, 120, 255, 0.05)',
    },
    timer: {
      fontSize: 64,
      fontWeight: '300',
      color: t.text.primary,
      fontVariant: ['tabular-nums'],
      letterSpacing: 1,
    },
    phase: {
      fontSize: t.font.label.size,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 1.5,
      color: t.text.secondary,
    },
    dots: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: t.space[2],
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: t.glass.fillInteractive,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
    },
    dotDone: {
      backgroundColor: t.accent.success,
      borderColor: 'transparent',
    },
    dotCurrent: {
      backgroundColor: t.accent.primaryStart,
    },
    controls: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: t.space[4],
    },
    mainControl: {
      width: 64,
      height: 64,
      alignItems: 'center',
      justifyContent: 'center',
    },
    confirm: {
      padding: t.space[4],
      gap: t.space[3],
      marginBottom: t.space[4],
    },
    confirmTitle: {
      fontSize: t.font.title.size,
      fontWeight: t.font.title.weight,
      color: t.text.primary,
      textAlign: 'center',
    },
    confirmBody: {
      fontSize: t.font.body.size,
      color: t.text.secondary,
      textAlign: 'center',
    },
    confirmActions: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: t.space[3],
    },
    confirmBtn: { flex: 1 },
  });
