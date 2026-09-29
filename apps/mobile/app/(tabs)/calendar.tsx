import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarDays } from 'lucide-react-native';
import { EmptyState, HeatmapGrid, useTheme } from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: insets.top + tokens.space[4] }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Calendar</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Study activity</Text>
        {/* No data source yet - the grid renders its own empty state below */}
        <HeatmapGrid data={[]} weeks={16} showDayLabels />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming</Text>
        <EmptyState
          icon={CalendarDays}
          title="Nothing scheduled"
          message="Generate a plan from the Home tab and your study blocks will show up here."
          style={styles.empty}
        />
      </View>
    </ScrollView>
  );
}

const makeStyles = (t: Tokens) => StyleSheet.create({
  content: {
    paddingHorizontal: t.space[5],
    paddingBottom: t.space[10] * 2,
    gap: t.space[6],
  },
  title: {
    fontSize: t.font.display.size,
    fontWeight: t.font.display.weight,
    color: t.text.primary,
  },
  section: { gap: t.space[3] },
  sectionTitle: {
    fontSize: t.font.title.size,
    fontWeight: t.font.title.weight,
    color: t.text.primary,
  },
  empty: { paddingVertical: t.space[6] },
});
