import React, { forwardRef } from 'react';
import { View, Text, type StyleProp, type ViewStyle } from 'react-native';
import { GlassSurface } from '../GlassSurface';
import { useTheme } from '../providers/ThemeProvider';
import type { LucideIcon } from 'lucide-react-native';

export interface StatRowProps {
  /** Row label */
  label: string;
  /** Large value, rendered in the numeral font */
  value: string | number;
  /** Optional unit rendered after the value (e.g. "min", "%") */
  unit?: string;
  /** Optional leading icon */
  icon?: LucideIcon;
  /** Trend indicator */
  trend?: 'up' | 'down' | 'flat';
  /** Trend caption shown under the label */
  trendLabel?: string;
  /** Tint the value, typically to a subject or semantic colour */
  tint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const StatRow = forwardRef<View, StatRowProps>(
  ({ label, value, unit, icon: Icon, trend, trendLabel, tint, style, testID }, ref) => {
    const { tokens } = useTheme();
    const trendColor =
      trend === 'up' ? tokens.accent.success : trend === 'down' ? tokens.accent.error : tokens.text.tertiary;

    return (
      <GlassSurface
        ref={ref}
        tier="primary"
        borderRadius={tokens.radius.md}
        testID={testID}
        style={[{ flexDirection: 'row', alignItems: 'center', padding: tokens.space[4] }, style]}
      >
        {Icon && (
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: tokens.radius.sm,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: tokens.space[3],
              backgroundColor: tint ? `${tint}26` : tokens.glass.fillInteractive,
            }}
          >
            <Icon size={18} color={tint ?? tokens.text.secondary} strokeWidth={2} />
          </View>
        )}

        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: tokens.font.label.size, color: tokens.text.secondary }}>{label}</Text>
          {trendLabel && (
            <Text style={{ fontSize: tokens.font.label.size, color: trendColor, marginTop: 2 }}>{trendLabel}</Text>
          )}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text
            style={{
              fontSize: tokens.font.numeral.size,
              fontWeight: tokens.font.numeral.weight,
              color: tint ?? tokens.text.primary,
              fontVariant: tokens.font.numeral.tabular ? ['tabular-nums'] : undefined,
            }}
          >
            {value}
          </Text>
          {unit && (
            <Text style={{ fontSize: tokens.font.body.size, color: tokens.text.secondary, marginLeft: 2 }}>
              {unit}
            </Text>
          )}
        </View>
      </GlassSurface>
    );
  }
);

StatRow.displayName = 'StatRow';
