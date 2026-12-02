import { useMemo, useState } from 'react';
import { ScrollView, Text, View, StyleSheet, Pressable, TextInput, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronDown, Search, Plus, X, CalendarDays } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import {
  GlassSurface,
  GlassButton,
  SegmentedControl,
  HeatmapGrid,
  EmptyState,
  GlassChip,
  useTheme,
  type SubjectKey,
} from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { useCalendar, todayIso, KIND_TINT, type CalEvent } from '../../lib/calendarStore';

const SUBJECTS: SubjectKey[] = ['math', 'physics', 'chemistry', 'biology', 'english', 'history'];
const SUBJECT_LABEL: Record<SubjectKey, string> = {
  math: 'Mathematics',
  physics: 'Physics',
  chemistry: 'Chemistry',
  biology: 'Biology',
  english: 'English',
  history: 'History',
};

const DOW = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

const pad2 = (n: number): string => String(n).padStart(2, '0');

/** Monday-first week of ISO dates containing `iso`. */
function weekOf(iso: string): string[] {
  const d = new Date(`${iso}T12:00:00`);
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(d);
    day.setDate(d.getDate() + i);
    return `${day.getFullYear()}-${pad2(day.getMonth() + 1)}-${pad2(day.getDate())}`;
  });
}

const fmtTime = (min: number): string => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad2(m)} ${h >= 12 ? 'PM' : 'AM'}`;
};

type ViewMode = 'day' | 'week' | 'agenda';

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);
  const { forDate, events, add, activityByDate, toggleComplete } = useCalendar();

  const [selected, setSelected] = useState(todayIso());
  const [view, setView] = useState<ViewMode>('day');
  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('09:00');
  const [newSubject, setNewSubject] = useState<SubjectKey>('math');

  const monthLabel = useMemo(
    () =>
      new Date(`${selected}T12:00:00`).toLocaleDateString([], { month: 'long', year: 'numeric' }),
    [selected],
  );
  const week = useMemo(() => weekOf(selected), [selected]);
  const dayEvents = forDate(selected);

  // Agenda: next 14 days flattened
  const agendaEvents = useMemo(() => {
    const base = new Date(`${selected}T12:00:00`);
    const out: { date: string; event: CalEvent }[] = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const iso = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
      for (const ev of forDate(iso)) out.push({ date: iso, event: ev });
    }
    return out;
  }, [selected, forDate]);

  // Heatmap data from real (seeded) activity
  const heatData = useMemo(() => {
    const out = [];
    for (let i = 0; i < 16 * 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
      out.push({ date: iso, minutesStudied: activityByDate(iso), questionsAnswered: 0 });
    }
    return out.reverse();
  }, [activityByDate]);

  const weekMinutes = useMemo(
    () => week.reduce((sum, iso) => sum + activityByDate(iso), 0),
    [week, activityByDate],
  );

  const shiftDay = (dir: 1 | -1) => {
    const d = new Date(`${selected}T12:00:00`);
    d.setDate(d.getDate() + dir * (view === 'week' ? 7 : 1));
    setSelected(`${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`);
  };

  const submitTask = () => {
    if (!newTitle.trim()) return;
    const [h, m] = newTime.split(':').map(Number);
    add({
      date: selected,
      title: newTitle.trim(),
      startMinute: (h || 9) * 60 + (m || 0),
      durationMinutes: 60,
      subject: newSubject,
      kind: 'study',
    });
    setNewTitle('');
    setAddOpen(false);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + tokens.space[3] }]}>
      {/* Header: menu, month nav, search, add — matching the reference */}
      <View style={styles.header}>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={() => shiftDay(-1)}
          accessibilityLabel="Previous week"
          style={styles.navBtn}
        >
          <ChevronLeft size={18} color={tokens.text.primary} strokeWidth={2} />
        </GlassSurface>
        <Pressable
          onPress={() => shiftDay(1)}
          accessibilityRole="button"
          accessibilityLabel="Next week"
          style={styles.monthCol}
        >
          <Text style={styles.month}>{monthLabel}</Text>
          <ChevronDown size={13} color={tokens.text.tertiary} strokeWidth={2} />
        </Pressable>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={() => {}}
          accessibilityLabel="Search schedule"
          style={styles.navBtn}
        >
          <Search size={17} color={tokens.text.primary} strokeWidth={2} />
        </GlassSurface>
        <GlassSurface
          tier="floating"
          borderRadius={tokens.radius.pill}
          onPress={() => setAddOpen(true)}
          accessibilityLabel="Add task"
          style={styles.navBtn}
        >
          <Plus size={17} color={tokens.text.primary} strokeWidth={2.5} />
        </GlassSurface>
      </View>

      {/* Week strip: date selector with highlighted selected day */}
      <View style={styles.weekStrip}>
        {week.map((iso, i) => {
          const dayNum = Number(iso.slice(8, 10));
          const isSel = iso === selected;
          const isToday = iso === todayIso();
          return (
            <Pressable
              key={iso}
              onPress={() => {
                void Haptics.selectionAsync().catch(() => {});
                setSelected(iso);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: isSel }}
              style={[styles.weekDay, isSel && styles.weekDaySelected]}
            >
              <Text style={[styles.weekDow, isSel && styles.weekDowSelected]}>{DOW[i]}</Text>
              <View style={[styles.weekNumBox, isSel && styles.weekNumSelected, isToday && !isSel && styles.weekNumToday]}>
                <Text style={[styles.weekNum, isSel && styles.weekNumTextSelected]}>
                  {dayNum}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <SegmentedControl
        options={[
          { label: 'Day', value: 'day' },
          { label: 'Week', value: 'week' },
          { label: 'Agenda', value: 'agenda' },
        ]}
        value={view}
        onChange={(v) => setView(v as ViewMode)}
      />

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        {view === 'day' && (
          <View style={styles.timeline}>
            {dayEvents.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="Nothing scheduled"
                message="Add a task with the + button to fill this day."
                style={styles.empty}
              />
            ) : (
              dayEvents.map((ev) => {
                const tint = ev.subject ? tokens.subject[ev.subject] : KIND_TINT[ev.kind];
                return (
                  <Pressable
                    key={ev.id}
                    onPress={() => toggleComplete(ev.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: ev.completed }}
                    style={styles.eventRow}
                  >
                    <Text style={styles.eventHour}>{fmtTime(ev.startMinute)}</Text>
                    <View
                      style={[
                        styles.eventCard,
                        { backgroundColor: `${tint}2E`, borderColor: `${tint}55` },
                        ev.completed && styles.eventDone,
                      ]}
                    >
                      <Text style={[styles.eventTitle, ev.completed && styles.eventDoneText]} numberOfLines={1}>
                        {ev.title}
                      </Text>
                      <Text style={[styles.eventRange, ev.completed && styles.eventDoneText]}>
                        {fmtTime(ev.startMinute)} - {fmtTime(ev.startMinute + ev.durationMinutes)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })
            )}
          </View>
        )}

        {view === 'week' && (
          <View style={styles.weekGrid}>
            {week.map((iso, dayIdx) => {
              const evts = forDate(iso);
              return (
                <View key={iso} style={styles.weekCol}>
                  <Text style={styles.weekColHead}>{DOW[dayIdx]}</Text>
                  {evts.length === 0 ? (
                    <View style={styles.weekColEmpty}>
                      <Text style={styles.weekColEmptyText}>—</Text>
                    </View>
                  ) : (
                    evts.map((ev) => {
                      const tint = ev.subject ? tokens.subject[ev.subject] : KIND_TINT[ev.kind];
                      return (
                        <View
                          key={ev.id}
                          style={[styles.weekEvent, { backgroundColor: `${tint}2E`, borderColor: `${tint}55` }]}
                        >
                          <Text style={styles.weekEventTime}>{fmtTime(ev.startMinute)}</Text>
                          <Text style={styles.weekEventTitle} numberOfLines={2}>
                            {ev.title}
                          </Text>
                        </View>
                      );
                    })
                  )}
                </View>
              );
            })}
          </View>
        )}

        {view === 'agenda' && (
          <View style={styles.agenda}>
            {agendaEvents.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No upcoming items"
                message="Your agenda fills in as you schedule study blocks."
                style={styles.empty}
              />
            ) : (
              agendaEvents.map(({ date, event }) => (
                <View key={event.id} style={styles.agendaRow}>
                  <View style={styles.agendaDate}>
                    <Text style={styles.agendaDay}>{Number(date.slice(8, 10))}</Text>
                    <Text style={styles.agendaMon}>
                      {new Date(`${date}T12:00:00`).toLocaleDateString([], { month: 'short' })}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.agendaCard,
                      {
                        backgroundColor: `${event.subject ? tokens.subject[event.subject] : KIND_TINT[event.kind]}2E`,
                      },
                    ]}
                  >
                    <Text style={styles.agendaTitle} numberOfLines={1}>
                      {event.title}
                    </Text>
                    <Text style={styles.agendaTime}>
                      {fmtTime(event.startMinute)} · {SUBJECT_LABEL[event.subject as SubjectKey] ?? 'General'}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* Study activity heatmap + weekly progress, like the reference's lower half */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>STUDY ACTIVITY</Text>
          <HeatmapGrid data={heatData} weeks={16} showDayLabels />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PROGRESS</Text>
          <GlassSurface tier="primary" style={styles.progressCard} borderRadius={tokens.radius.lg}>
            <View style={styles.progressRow}>
              <View style={styles.progressLeft}>
                <Text style={styles.progressLabel}>Study Hours</Text>
                <Text style={styles.progressSub}>This week</Text>
              </View>
              <Text style={styles.progressValue}>{Math.floor(weekMinutes / 60)}h {weekMinutes % 60}m</Text>
            </View>
            <View style={styles.progressRow}>
              <View style={styles.progressLeft}>
                <Text style={styles.progressLabel}>Tasks Done</Text>
                <Text style={styles.progressSub}>Completed events</Text>
              </View>
              <Text style={styles.progressValue}>
                {events.length ? Math.round((events.filter((e) => e.completed).length / events.length) * 100) : 0}%
              </Text>
            </View>
            <View style={styles.progressRow}>
              <View style={styles.progressLeft}>
                <Text style={styles.progressLabel}>Scheduled</Text>
                <Text style={styles.progressSub}>{events.length} events</Text>
              </View>
              <Text style={styles.progressValue}>{events.filter((e) => !e.completed).length}</Text>
            </View>
          </GlassSurface>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>UPCOMING</Text>
            <Text style={styles.viewAll}>View all ›</Text>
          </View>
          <View style={styles.upcomingCol}>
            {agendaEvents.slice(0, 3).map(({ date, event }) => (
              <View key={`up-${event.id}`} style={styles.upcomingRow}>
                <View
                  style={[
                    styles.upcomingCard,
                    {
                      backgroundColor: `${event.subject ? tokens.subject[event.subject] : KIND_TINT[event.kind]}2E`,
                    },
                  ]}
                >
                  <Text style={styles.upcomingTitle} numberOfLines={1}>
                    {event.title}
                  </Text>
                  <Text style={styles.upcomingMeta}>
                    {Number(date.slice(8, 10))}{' '}
                    {new Date(`${date}T12:00:00`).toLocaleDateString([], { month: 'short' })} ·{' '}
                    {fmtTime(event.startMinute)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Add task modal — glass confirmation-style form */}
      <Modal visible={addOpen} transparent animationType="fade" onRequestClose={() => setAddOpen(false)}>
        <View style={styles.modalBackdrop}>
          <GlassSurface tier="modal" style={styles.modal} borderRadius={tokens.radius.xl}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>Add Task</Text>
              <Pressable onPress={() => setAddOpen(false)} hitSlop={8} accessibilityLabel="Close">
                <X size={18} color={tokens.text.secondary} strokeWidth={2} />
              </Pressable>
            </View>
            <TextInput
              value={newTitle}
              onChangeText={setNewTitle}
              placeholder="Task title"
              placeholderTextColor={tokens.text.tertiary}
              style={styles.input}
              accessibilityLabel="Task title"
            />
            <TextInput
              value={newTime}
              onChangeText={setNewTime}
              placeholder="09:00"
              placeholderTextColor={tokens.text.tertiary}
              style={styles.input}
              accessibilityLabel="Start time (24h)"
            />
            <View style={styles.chipWrap}>
              {SUBJECTS.map((s) => (
                <GlassChip
                  key={s}
                  label={SUBJECT_LABEL[s]}
                  subject={s}
                  selected={newSubject === s}
                  onPress={() => setNewSubject(s)}
                />
              ))}
            </View>
            <GlassButton
              title="Add Task"
              variant="primary"
              size="lg"
              fullWidth
              onPress={submitTask}
              disabled={!newTitle.trim()}
            />
          </GlassSurface>
        </View>
      </Modal>
    </View>
  );
}

const makeStyles = (t: Tokens) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      paddingHorizontal: t.space[4],
      gap: t.space[3],
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
    },
    navBtn: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
    },
    monthCol: {
      flex: 1,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 5,
    },
    month: {
      fontSize: 17,
      fontWeight: '700',
      color: t.text.primary,
    },
    monthChevrons: {},
    weekStrip: {
      flexDirection: 'row',
      gap: 4,
    },
    weekDay: {
      flex: 1,
      alignItems: 'center',
      gap: 4,
      paddingVertical: t.space[2],
      borderRadius: t.radius.md,
      backgroundColor: t.glass.fill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
    },
    weekDaySelected: {
      backgroundColor: t.accent.primarySoft,
      borderColor: `${t.accent.primaryStart}66`,
    },
    weekDow: {
      fontSize: 9,
      fontWeight: '600',
      letterSpacing: 0.4,
      color: t.text.tertiary,
    },
    weekDowSelected: { color: t.text.primary },
    weekNumBox: {
      width: 24,
      height: 24,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    weekNumSelected: { backgroundColor: t.accent.primaryStart },
    weekNumToday: { borderWidth: 1, borderColor: `${t.accent.primaryStart}88` },
    weekNum: {
      fontSize: 13,
      fontWeight: '600',
      color: t.text.secondary,
      fontVariant: ['tabular-nums'],
    },
    weekNumTextSelected: { color: t.text.onAccent },
    body: {
      paddingBottom: t.space[10] * 2,
      gap: t.space[4],
    },
    timeline: { gap: t.space[2] },
    eventRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
    },
    eventHour: {
      width: 64,
      fontSize: 10,
      fontWeight: '500',
      color: t.text.tertiary,
      fontVariant: ['tabular-nums'],
      textAlign: 'right',
    },
    eventCard: {
      flex: 1,
      borderRadius: t.radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      paddingHorizontal: t.space[3],
      paddingVertical: t.space[3],
      gap: 2,
      overflow: 'hidden',
    },
    eventTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: t.text.primary,
    },
    eventRange: {
      fontSize: 10.5,
      color: t.text.secondary,
      fontVariant: ['tabular-nums'],
    },
    eventDone: { opacity: 0.55 },
    eventDoneText: { textDecorationLine: 'line-through' },
    empty: { paddingVertical: t.space[6] },
    weekGrid: {
      flexDirection: 'row',
      gap: 4,
    },
    weekCol: {
      flex: 1,
      gap: 4,
    },
    weekColHead: {
      fontSize: 9,
      fontWeight: '700',
      textAlign: 'center',
      color: t.text.tertiary,
      letterSpacing: 0.4,
    },
    weekColEmpty: {
      height: 48,
      borderRadius: 8,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    weekColEmptyText: { color: t.text.tertiary, fontSize: 11 },
    weekEvent: {
      borderRadius: 8,
      borderWidth: StyleSheet.hairlineWidth,
      paddingHorizontal: 5,
      paddingVertical: 6,
      gap: 1,
    },
    weekEventTime: {
      fontSize: 8,
      color: t.text.secondary,
      fontVariant: ['tabular-nums'],
    },
    weekEventTitle: {
      fontSize: 9,
      fontWeight: '600',
      color: t.text.primary,
    },
    agenda: { gap: t.space[2] },
    agendaRow: {
      flexDirection: 'row',
      gap: t.space[2],
    },
    agendaDate: {
      width: 40,
      alignItems: 'center',
      paddingTop: 2,
    },
    agendaDay: {
      fontSize: 16,
      fontWeight: '700',
      color: t.text.primary,
      fontVariant: ['tabular-nums'],
    },
    agendaMon: {
      fontSize: 9.5,
      color: t.text.tertiary,
      textTransform: 'uppercase',
    },
    agendaCard: {
      flex: 1,
      borderRadius: t.radius.md,
      paddingHorizontal: t.space[3],
      paddingVertical: t.space[2] + 2,
      gap: 1,
    },
    agendaTitle: {
      fontSize: 12.5,
      fontWeight: '600',
      color: t.text.primary,
    },
    agendaTime: {
      fontSize: 10.5,
      color: t.text.secondary,
    },
    section: { gap: t.space[2], marginTop: t.space[2] },
    sectionHead: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    sectionTitle: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.8,
      color: t.text.secondary,
    },
    viewAll: {
      fontSize: t.font.label.size,
      color: t.text.tertiary,
    },
    progressCard: {
      padding: t.space[3],
      gap: t.space[2],
    },
    progressRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    progressLeft: {
      gap: 1,
    },
    progressSub: {
      fontSize: 10,
      color: t.text.tertiary,
    },
    progressLabel: {
      fontSize: t.font.body.size,
      color: t.text.secondary,
    },
    progressValue: {
      fontSize: t.font.body.size,
      fontWeight: '600',
      color: t.text.primary,
      fontVariant: ['tabular-nums'],
    },
    upcomingCol: { gap: t.space[2] },
    upcomingRow: { flexDirection: 'row' },
    upcomingCard: {
      flex: 1,
      borderRadius: t.radius.md,
      paddingHorizontal: t.space[3],
      paddingVertical: t.space[2] + 2,
      gap: 1,
    },
    upcomingTitle: {
      fontSize: 12.5,
      fontWeight: '600',
      color: t.text.primary,
    },
    upcomingMeta: {
      fontSize: 10.5,
      color: t.text.secondary,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(5, 8, 20, 0.6)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: t.space[5],
    },
    modal: {
      width: '100%',
      maxWidth: 360,
      padding: t.space[5],
      gap: t.space[3],
    },
    modalHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    modalTitle: {
      fontSize: t.font.title.size,
      fontWeight: t.font.title.weight,
      color: t.text.primary,
    },
    input: {
      borderRadius: t.radius.md,
      backgroundColor: t.glass.fillInteractive,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
      paddingHorizontal: t.space[3],
      paddingVertical: t.space[2] + 2,
      fontSize: t.font.body.size,
      color: t.text.primary,
    },
    chipWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: t.space[1],
    },
  });
