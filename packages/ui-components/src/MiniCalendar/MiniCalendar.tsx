import React from 'react';
import { View, Text, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../providers/ThemeProvider';

const CELL = 24;
const GAP = 3;

const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

export interface MiniCalendarProps {
  /** Reference shows May 2025; defaults to the month of `selected` */
  year: number;
  /** 1-12 */
  month: number;
  /** ISO date (YYYY-MM-DD) of the selected day */
  selected: string;
  onSelect: (iso: string) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const pad2 = (n: number): string => String(n).padStart(2, '0');

/** ISO date for a given day in the rendered month. */
const isoFor = (year: number, month: number, day: number): string =>
  `${year}-${pad2(month)}-${pad2(day)}`;

/**
 * Compact month grid from the reference's Home time-card "all-in-one" mode:
 * day-of-week header, dimmed adjacent-month blanks, selected day in an accent pill.
 */
export const MiniCalendar = ({ year, month, selected, onSelect, style, testID }: MiniCalendarProps) => {
  const { accentStart, tokens } = useTheme();

  const daysInMonth = new Date(year, month, 0).getDate();
  // Monday-first offset
  const firstDow = (new Date(year, month - 1, 1).getDay() + 6) % 7;

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <View style={style} testID={testID}>
      <Text
        style={{
          fontSize: 11,
          fontWeight: '600',
          color: tokens.text.secondary,
          marginBottom: 4,
        }}
      >
        {new Date(year, month - 1, 1).toLocaleDateString([], { month: 'long', year: 'numeric' })}
      </Text>
      <View style={{ flexDirection: 'row', gap: GAP, marginBottom: 3 }}>
        {DOW.map((d, i) => (
          <Text
            key={i}
            style={{ width: CELL - 6, textAlign: 'center', fontSize: 8.5, color: tokens.text.tertiary }}
          >
            {d}
          </Text>
        ))}
      </View>
      <View style={{ flexDirection: 'column', gap: 2 }}>
        {Array.from({ length: cells.length / 7 }, (_, row) => (
          <View key={row} style={{ flexDirection: 'row', gap: GAP }}>
            {cells.slice(row * 7, row * 7 + 7).map((day, col) => {
              if (day === null) {
                return <View key={col} style={{ width: CELL - 6, height: 18 }} />;
              }
              const iso = isoFor(year, month, day);
              const isSelected = iso === selected;
              return (
                <Pressable
                  key={col}
                  onPress={() => onSelect(iso)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${year}-${month}-${day}`}
                  style={{
                    width: CELL - 6,
                    height: 18,
                    borderRadius: 5,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isSelected ? accentStart : 'transparent',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: isSelected ? '700' : '400',
                      color: isSelected ? tokens.text.onAccent : tokens.text.secondary,
                    }}
                  >
                    {day}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

MiniCalendar.displayName = 'MiniCalendar';
