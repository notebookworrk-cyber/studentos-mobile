import { View, Text, StyleSheet } from 'react-native';
import { CalendarClock, CheckCircle2, AlertTriangle, Target, type LucideIcon } from 'lucide-react-native';
import { BottomSheet, GlassSurface, EmptyState, useTheme } from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { useHome } from '../lib/homeStore';

const KIND: Record<string, { icon: LucideIcon; hue: string }> = {
  reminder: { icon: CalendarClock, hue: '#5b6ef5' },
  quiz: { icon: CheckCircle2, hue: '#22c55e' },
  alert: { icon: AlertTriangle, hue: '#ef4444' },
  goal: { icon: Target, hue: '#10b981' },
};

/** Notifications panel matching the reference's notification example cards. */
export function NotificationSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);
  const { notifications, dismissNotification } = useHome();

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Notifications">
      {notifications.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="You're all caught up"
          message="No new notifications right now."
        />
      ) : (
        <View style={styles.list}>
          {notifications.map((n) => {
            const conf: { icon: LucideIcon; hue: string } = KIND[n.kind] ?? KIND.reminder!;
            const Icon = conf.icon;
            return (
              <GlassSurface
                key={n.id}
                tier="primary"
                borderRadius={tokens.radius.md}
                onPress={() => dismissNotification(n.id)}
                accessibilityLabel={`${n.title}. ${n.body}. Tap to dismiss.`}
                style={styles.card}
              >
                <View style={[styles.iconBox, { backgroundColor: `${conf.hue}26` }]}>
                  <Icon size={16} color={conf.hue} strokeWidth={2} />
                </View>
                <View style={styles.textCol}>
                  <View style={styles.titleRow}>
                    <Text style={styles.title}>{n.title}</Text>
                    <Text style={styles.time}>{n.time}</Text>
                  </View>
                  <Text style={styles.body} numberOfLines={2}>
                    {n.body}
                  </Text>
                </View>
              </GlassSurface>
            );
          })}
        </View>
      )}
    </BottomSheet>
  );
}

const makeStyles = (t: Tokens) =>
  StyleSheet.create({
    list: { gap: t.space[2], paddingBottom: t.space[2] },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[3],
      padding: t.space[3],
    },
    iconBox: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textCol: { flex: 1, gap: 2 },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: t.space[2],
    },
    title: {
      fontSize: 13,
      fontWeight: '600',
      color: t.text.primary,
    },
    time: {
      fontSize: 10.5,
      color: t.text.tertiary,
    },
    body: {
      fontSize: 11.5,
      color: t.text.secondary,
    },
  });
