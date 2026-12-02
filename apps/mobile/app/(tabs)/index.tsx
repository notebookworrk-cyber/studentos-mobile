import { useState } from 'react';
import { ScrollView, Text, View, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Settings, Play, Quote, Bell } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import {
  GlassSurface,
  GlassButton,
  ProgressBar,
  SubjectIcon,
  Toggle,
  useTheme,
  type SubjectKey,
} from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { TimeCard } from '../../components/TimeCard';
import { useProfile } from '../../lib/profileStore';
import { useHome } from '../../lib/homeStore';
import { NotificationSheet } from '../../components/NotificationSheet';

const SUBJECT_LABEL: Record<SubjectKey, string> = {
  math: 'Mathematics',
  physics: 'Physics',
  chemistry: 'Chemistry',
  biology: 'Biology',
  english: 'English',
  history: 'History',
};

// Spec 4.1 time-band greeting, matching the reference's tone.
function greetingFor(hour: number, name: string): { lead: string; tail: string } {
  const who = name.trim();
  if (hour < 5) return { lead: 'Still up, night owl', tail: who ? `, ${who}` : '' };
  if (hour < 12) return { lead: 'Good morning', tail: who ? `, ${who}` : '' };
  if (hour < 17) return { lead: 'Good afternoon', tail: who ? `, ${who}` : '' };
  if (hour < 21) return { lead: 'Good evening', tail: who ? `, ${who}` : '' };
  return { lead: 'Good night', tail: who ? `, ${who}` : '' };
}

const QUOTES = [
  { text: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
  { text: 'The expert in anything was once a beginner.', author: 'Helen Hayes' },
  { text: 'Small daily improvements are the key to staggering long-term results.', author: 'Robin Sharma' },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);
  const router = useRouter();
  const { profile } = useProfile();
  const { plan, togglePlanItem, projects, focusModeEnabled, setFocusModeEnabled } = useHome();
  const [notifOpen, setNotifOpen] = useState(false);

  const hour = new Date().getHours();
  const greeting = greetingFor(hour, profile.name);
  const quote = QUOTES[new Date().getDate() % QUOTES.length] ?? QUOTES[0]!;
  const doneCount = plan.filter((p) => p.done).length;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.space[3] }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting row: avatar, message, bell, settings */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(profile.name || 'S').slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.hello} numberOfLines={1}>
              {greeting.lead}
              {greeting.tail} 👋
            </Text>
            <Text style={styles.helloSub}>Let's make today legendary.</Text>
          </View>
          <GlassSurface
            tier="floating"
            borderRadius={tokens.radius.pill}
            onPress={() => setNotifOpen(true)}
            accessibilityLabel="Notifications"
            style={styles.iconButton}
          >
            <Bell size={18} color={tokens.text.primary} strokeWidth={2} />
          </GlassSurface>
          <GlassSurface
            tier="floating"
            borderRadius={tokens.radius.pill}
            onPress={() => router.push('/settings')}
            accessibilityLabel="Settings"
            style={styles.iconButton}
          >
            <Settings size={18} color={tokens.text.primary} strokeWidth={2} />
          </GlassSurface>
        </View>

        <TimeCard />

        {/* Today's plan */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>TODAY'S PLAN</Text>
            <Pressable onPress={() => router.push('/calendar')} hitSlop={8}>
              <Text style={styles.viewAll}>View all ›</Text>
            </Pressable>
          </View>
          <Text style={styles.progressCaption}>
            {doneCount} / {plan.length} tasks completed
          </Text>
          <ProgressBar progress={plan.length ? doneCount / plan.length : 0} height={5} />

          <View style={styles.planCard}>
            {plan.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  void Haptics.selectionAsync().catch(() => {});
                  togglePlanItem(item.id);
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.done }}
                style={styles.planRow}
              >
                <SubjectIcon subject={item.subject} size="sm" />
                <View style={styles.planText}>
                  <Text
                    style={[styles.planTitle, item.done && styles.planDone]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text style={styles.planSubject}>{SUBJECT_LABEL[item.subject]} · Studying</Text>
                </View>
                <Text style={styles.planTime}>{item.time}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Projects + Focus Mode side by side */}
        <View style={styles.duoRow}>
          <GlassSurface tier="primary" style={styles.duoCard} borderRadius={tokens.radius.lg}>
            <Text style={styles.duoTitle}>PROJECTS</Text>
            <View style={styles.projectList}>
              {projects.map((p) => (
                <View key={p.id} style={styles.projectItem}>
                  <Text style={styles.projectName} numberOfLines={1}>
                    {p.name}
                  </Text>
                  <ProgressBar progress={p.progress} height={4} style={styles.projectBar} />
                </View>
              ))}
            </View>
            <Text style={styles.duoMeta}>2 Active</Text>
          </GlassSurface>

          <GlassSurface tier="primary" style={styles.duoCard} borderRadius={tokens.radius.lg}>
            <View style={styles.focusHead}>
              <View>
                <Text style={styles.duoTitle}>FOCUS MODE</Text>
                <Text style={styles.focusSub}>Start deep work</Text>
                <Text style={styles.focusSubDim}>Start press clock</Text>
              </View>
              <Toggle value={focusModeEnabled} onChange={setFocusModeEnabled} />
            </View>
            <ProgressBar progress={0.6} height={4} style={styles.focusBar} />
            <Text style={styles.duoMeta}>60%</Text>
            <GlassButton
              title="Start"
              icon={Play}
              size="sm"
              variant="primary"
              onPress={() => router.push('/focus')}
              style={styles.focusBtn}
            />
          </GlassSurface>
        </View>

        {/* Daily quote */}
        <GlassSurface tier="primary" style={styles.quoteCard} borderRadius={tokens.radius.lg}>
          <Quote size={20} color={tokens.text.tertiary} style={styles.quoteIconOpen} />
          <Text style={styles.quoteText}>"{quote.text}"</Text>
          <Text style={styles.quoteAuthor}>— {quote.author}</Text>
          <Quote size={20} color={tokens.text.tertiary} style={[styles.quoteIconClose, styles.quoteFlip]} />
        </GlassSurface>
      </ScrollView>

      <NotificationSheet visible={notifOpen} onClose={() => setNotifOpen(false)} />
    </View>
  );
}

const makeStyles = (t: Tokens) =>
  StyleSheet.create({
    screen: { flex: 1 },
    content: {
      paddingHorizontal: t.space[4],
      paddingBottom: t.space[10] * 2,
      gap: t.space[4],
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
    },
    avatar: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: t.glass.fillElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontSize: 17,
      fontWeight: '600',
      color: t.text.primary,
    },
    headerText: { flex: 1 },
    hello: {
      fontSize: 16,
      fontWeight: '600',
      color: t.text.primary,
    },
    helloSub: {
      fontSize: t.font.label.size,
      color: t.text.secondary,
      marginTop: 1,
    },
    iconButton: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
    },
    section: { gap: t.space[2], marginTop: t.space[1] },
    sectionHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sectionTitle: {
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 0.8,
      color: t.text.secondary,
    },
    viewAll: {
      fontSize: t.font.label.size,
      fontWeight: '500',
      color: t.text.secondary,
    },
    progressCaption: {
      fontSize: t.font.label.size,
      color: t.text.tertiary,
    },
    planCard: {
      borderRadius: t.radius.lg,
      backgroundColor: t.glass.fill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
      padding: t.space[2],
      gap: 2,
    },
    planRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
      paddingVertical: t.space[2],
      paddingHorizontal: t.space[1],
    },
    planText: { flex: 1, gap: 1 },
    planTitle: {
      fontSize: 13,
      fontWeight: '500',
      color: t.text.primary,
    },
    planDone: {
      textDecorationLine: 'line-through',
      color: t.text.tertiary,
    },
    planSubject: {
      fontSize: 10.5,
      color: t.text.tertiary,
    },
    planTime: {
      fontSize: 10.5,
      color: t.text.secondary,
      fontVariant: ['tabular-nums'],
    },
    duoRow: {
      flexDirection: 'row',
      gap: t.space[2],
    },
    duoCard: {
      flex: 1,
      padding: t.space[3],
      gap: t.space[2],
    },
    duoTitle: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.8,
      color: t.text.secondary,
    },
    duoMeta: {
      fontSize: 10.5,
      color: t.text.tertiary,
    },
    projectList: { gap: t.space[2] },
    projectItem: { gap: 3 },
    projectName: {
      fontSize: 12,
      fontWeight: '500',
      color: t.text.primary,
    },
    projectBar: {},
    focusHead: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: t.space[1],
    },
    focusSub: {
      fontSize: 11,
      color: t.text.secondary,
      marginTop: 2,
    },
    focusSubDim: {
      fontSize: 10,
      color: t.text.tertiary,
    },
    focusBar: {},
    focusBtn: { alignSelf: 'stretch' },
    quoteCard: {
      padding: t.space[4],
      gap: t.space[2],
    },
    quoteIconOpen: {},
    quoteIconClose: { alignSelf: 'flex-end' },
    quoteFlip: { transform: [{ rotateY: '180deg' }] },
    quoteText: {
      fontSize: 13,
      lineHeight: 19,
      color: t.text.primary,
      fontStyle: 'italic',
    },
    quoteAuthor: {
      fontSize: t.font.label.size,
      color: t.text.tertiary,
    },
  });
