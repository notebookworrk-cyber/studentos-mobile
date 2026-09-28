import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarDays } from 'lucide-react-native';
import { EmptyState, HeatmapGrid, tokens } from '@studentos/ui-components';

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();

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

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: tokens.space[5],
    paddingBottom: tokens.space[10] * 2,
    gap: tokens.space[6],
  },
  title: {
    fontSize: tokens.font.display.size,
    fontWeight: tokens.font.display.weight,
    color: tokens.text.primary,
  },
  section: { gap: tokens.space[3] },
  sectionTitle: {
    fontSize: tokens.font.title.size,
    fontWeight: tokens.font.title.weight,
    color: tokens.text.primary,
  },
  empty: { paddingVertical: tokens.space[6] },
});
