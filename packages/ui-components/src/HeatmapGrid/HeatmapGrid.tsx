import React, { useMemo } from 'react';
import { View, Text, type StyleProp, type ViewStyle } from 'react-native';
import { tokens } from '@studentos/design-tokens';
import { withAlpha } from '../utils/color';
import { useTheme } from '../providers/ThemeProvider';
import type { ActivityDay } from '@studentos/shared-types';

export interface HeatmapGridProps {
  /** Activity by ISO date (YYYY-MM-DD). Missing days render as empty. */
  data: ActivityDay[];
  /** Number of weeks (columns) to render, ending with the current week. */
  weeks?: number;
  /** Day labels shown at the start of each row */
  showDayLabels?: boolean;
  /** Called with the ISO date when a cell is pressed */
  onSelect?: (date: string) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const CELL = 12;
const GAP = 4;
/** GitHub-style buckets: no activity, then 25/50/75/100% of the busiest day. */
const BUCKETS = 4;

const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

/** ISO date for a day offset from today, in local time. */
function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const HeatmapGrid = ({
  data,
  weeks = 18,
  showDayLabels = true,
  onSelect,
  style,
  testID,
}: HeatmapGridProps) => {
  const { accentStart } = useTheme();
  const { cells, maxMinutes } = useMemo(() => {
    const byDate = new Map(data.map((d) => [d.date, d]));
    const total = weeks * 7;
    const rows: { date: string; minutes: number }[][] = Array.from({ length: 7 }, () => []);

    // Column 0 is the oldest day, so walk backwards from today.
    for (let i = total - 1; i >= 0; i--) {
      const date = isoDaysAgo(i);
      rows[i % 7]?.push({ date, minutes: byDate.get(date)?.minutesStudied ?? 0 });
    }

    return {
      cells: rows,
      maxMinutes: data.reduce((m, d) => Math.max(m, d.minutesStudied), 0),
    };
  }, [data, weeks]);

  // Colour scales with the busiest day in the window, so a light week still reads.
  const fillFor = (minutes: number): string => {
    if (minutes === 0) return tokens.glass.fill;
    if (maxMinutes === 0) return tokens.glass.fillInteractive;
    const bucket = Math.min(BUCKETS, Math.ceil((minutes / maxMinutes) * BUCKETS));
    return withAlpha(accentStart, 0.25 + bucket * 0.1875);
  };

  return (
    <View style={[{ flexDirection: 'row', gap: tokens.space[2] }, style]} testID={testID}>
      {showDayLabels && (
        <View style={{ justifyContent: 'space-between' }}>
          {DAY_LABELS.map((label, i) => (
            <Text
              key={i}
              style={{
                height: CELL,
                lineHeight: CELL,
                fontSize: 9,
                color: tokens.text.tertiary,
                width: 22,
              }}
            >
              {label}
            </Text>
          ))}
        </View>
      )}

      <View style={{ flexDirection: 'row', gap: GAP, flex: 1 }}>
        {cells.map((row, rowIndex) => (
          <View key={rowIndex} style={{ gap: GAP }}>
            {row.map((cell) => (
              <View
                key={cell.date}
                accessible
                accessibilityRole="button"
                accessibilityLabel={`${cell.date}: ${cell.minutes} minutes studied`}
                onTouchEnd={onSelect ? () => onSelect(cell.date) : undefined}
                style={{
                  width: CELL,
                  height: CELL,
                  borderRadius: 3,
                  backgroundColor: fillFor(cell.minutes),
                }}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};
