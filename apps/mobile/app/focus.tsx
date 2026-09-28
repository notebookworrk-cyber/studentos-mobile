import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, Pause, Square } from 'lucide-react-native';
import { GlassSurface, FocusTimer, SubjectBadge, tokens, type SubjectKey } from '@studentos/ui-components';

// Locked until a real subject is in session state.
const SUBJECT: SubjectKey = 'biology';
const SESSION_MINUTES = 25;

export default function FocusModeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.root, { paddingTop: insets.top + tokens.space[4], paddingBottom: insets.bottom + tokens.space[4] }]}>
      <View style={styles.header}>
        <SubjectBadge subject={SUBJECT} size="md" />
        <View style={styles.headerText}>
          <Text style={styles.subject}>Biology</Text>
          <Text style={styles.topic}>Cell Division - Mitosis</Text>
        </View>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={() => router.back()}
          accessibilityLabel="Close focus mode"
          style={styles.close}
        >
          <X size={20} color={tokens.text.primary} strokeWidth={2} />
        </GlassSurface>
      </View>

      <View style={styles.center}>
        <FocusTimer minutes={SESSION_MINUTES} subject={SUBJECT} />
        {/* Session progress dots */}
        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i === 0 ? tokens.accent.primaryStart : tokens.glass.fillInteractive },
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.controls}>
        <GlassSurface tier="floating" borderRadius={tokens.radius.pill} style={styles.control}>
          <Pause size={22} color={tokens.text.primary} strokeWidth={2} />
        </GlassSurface>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={() => router.back()}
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
});
