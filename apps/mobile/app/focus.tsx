import { useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, Pause, Play, Square, Check } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import {
  GlassSurface,
  GlassButton,
  FocusTimer,
  SubjectBadge,
  StatRow,
  tokens,
  useTheme,
  type SubjectKey,
} from '@studentos/ui-components';

// Locked until a real subject is in session state.
const SUBJECT: SubjectKey = 'biology';
const SESSION_MINUTES = 25;
const SESSIONS = 3;
// Spec 5: leaving within the first 5 seconds is assumed a mis-tap into the screen.
const ACCIDENTAL_EXIT_MS = 5000;

export default function FocusModeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { accentStart } = useTheme();

  const [running, setRunning] = useState(true);
  const [done, setDone] = useState(false);
  const [confirmingExit, setConfirmingExit] = useState(false);
  const startedAt = useRef(Date.now());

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
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setRunning((r) => !r);
  };

  const onExitPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    requestExit();
  };

  if (done) {
    return (
      <View
        style={[
          styles.root,
          styles.doneRoot,
          { paddingTop: insets.top + tokens.space[4], paddingBottom: insets.bottom + tokens.space[4] },
        ]}
      >
        <View style={styles.doneCard}>
          <View style={styles.doneBadge}>
            <Check size={32} color={tokens.accent.success} strokeWidth={2.5} />
          </View>
          <Text style={styles.doneTitle}>Session complete</Text>
          <StatRow label="Focused" value={SESSION_MINUTES} unit="min" tint={tokens.accent.success} />
          <StatRow label="Sessions today" value={1} unit={`of ${SESSIONS}`} />
        </View>
        <GlassButton title="Done" variant="primary" size="lg" fullWidth onPress={exit} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top + tokens.space[4], paddingBottom: insets.bottom + tokens.space[4] },
      ]}
    >
      <View style={styles.header}>
        <SubjectBadge subject={SUBJECT} size="md" />
        <View style={styles.headerText}>
          <Text style={styles.subject}>Biology</Text>
          <Text style={styles.topic}>Cell Division - Mitosis</Text>
        </View>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={onExitPress}
          accessibilityLabel="Close focus mode"
          style={styles.close}
        >
          <X size={20} color={tokens.text.primary} strokeWidth={2} />
        </GlassSurface>
      </View>

      {confirmingExit ? (
        <View style={styles.confirm}>
          <Text style={styles.confirmText}>End session?</Text>
          <View style={styles.confirmActions}>
            <GlassButton
              title="Keep going"
              variant="ghost"
              size="md"
              onPress={() => setConfirmingExit(false)}
            />
            <GlassButton title="End" variant="danger" size="md" onPress={exit} />
          </View>
        </View>
      ) : null}

      <View style={styles.center}>
        <FocusTimer
          minutes={SESSION_MINUTES}
          subject={SUBJECT}
          running={running}
          onRunningChange={setRunning}
          interactive={false}
          onComplete={() => {
            setRunning(false);
            setDone(true);
          }}
        />
        {/* Session progress: filled = complete, ring = current, hollow = upcoming */}
        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i === 0 ? accentStart : 'transparent',
                  borderWidth: i === 0 ? 0 : 1.5,
                  borderColor: tokens.glass.border,
                },
              ]}
            />
          ))}
        </View>
        {!running && !done ? <Text style={styles.paused}>Paused</Text> : null}
      </View>

      <View style={styles.controls}>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={toggle}
          accessibilityLabel={running ? 'Pause session' : 'Resume session'}
          style={styles.control}
        >
          {running ? (
            <Pause size={22} color={tokens.text.primary} strokeWidth={2} />
          ) : (
            <Play size={22} color={tokens.text.primary} strokeWidth={2} />
          )}
        </GlassSurface>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={onExitPress}
          accessibilityLabel="End session"
          style={styles.control}
        >
          <Square size={22} color={tokens.accent.error} strokeWidth={2} />
        </GlassSurface>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: tokens.space[5],
    justifyContent: 'space-between',
    backgroundColor: tokens.background.stops[0],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
  },
  headerText: { flex: 1, gap: tokens.space[1] },
  subject: {
    fontSize: tokens.font.title.size,
    fontWeight: tokens.font.title.weight,
    color: tokens.text.primary,
  },
  topic: {
    fontSize: tokens.font.body.size,
    color: tokens.text.secondary,
  },
  close: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirm: {
    alignItems: 'center',
    gap: tokens.space[3],
    paddingVertical: tokens.space[4],
  },
  confirmText: {
    fontSize: tokens.font.title.size,
    fontWeight: tokens.font.title.weight,
    color: tokens.text.primary,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: tokens.space[3],
  },
  center: {
    alignItems: 'center',
    gap: tokens.space[5],
  },
  dots: {
    flexDirection: 'row',
    gap: tokens.space[2],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  paused: {
    fontSize: tokens.font.label.size,
    fontWeight: tokens.font.label.weight,
    color: tokens.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: tokens.space[5],
  },
  control: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneRoot: {
    justifyContent: 'center',
    gap: tokens.space[8],
  },
  doneCard: {
    gap: tokens.space[4],
    padding: tokens.space[6],
    borderRadius: tokens.radius.lg,
    backgroundColor: tokens.glass.fillElevated,
    borderWidth: 1,
    borderColor: tokens.glass.border,
    alignItems: 'center',
  },
  doneBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
  },
  doneTitle: {
    fontSize: tokens.font.display.size,
    fontWeight: tokens.font.display.weight,
    color: tokens.text.primary,
  },
});
