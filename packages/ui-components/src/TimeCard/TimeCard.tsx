import React, { forwardRef } from 'react';
import { View, Text, type StyleProp, type ViewStyle } from 'react-native';
import { GlassSurface } from '../GlassSurface';
import { tokens } from '@studentos/design-tokens';
import { withAlpha } from '../utils/color';
import { useTheme } from '../providers/ThemeProvider';

export interface TimeCardProps {
  /** Time range label, e.g. "09:30 - 10:15" */
  label: string;
  /** Optional subtitle, e.g. a topic or room */
  subtitle?: string;
  /** Accent hue for the leading bar */
  tint?: string;
  /** Currently active slot */
  active?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const TimeCard = forwardRef<View, TimeCardProps>(
  ({ label, subtitle, tint, active = false, onPress, disabled, style, testID }, ref) => {
    const { accentStart } = useTheme();
    const hue = tint ?? accentStart;
    return (
      <GlassSurface
        ref={ref}
        tier={active ? 'selected' : 'primary'}
        selected={active}
        selectedTint={withAlpha(hue, 0.12)}
        borderRadius={tokens.radius.md}
        onPress={onPress}
        accessibilityState={{ selected: active, disabled: !!disabled }}
        testID={testID}
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            padding: tokens.space[3],
            gap: tokens.space[3],
            opacity: disabled ? 0.5 : 1,
          },
          style,
        ]}
      >
        {/* Leading accent bar marks the subject hue at a glance */}
        <View style={{ width: 3, alignSelf: 'stretch', borderRadius: 2, backgroundColor: hue }} />

        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={{
              fontSize: tokens.font.title.size,
              fontWeight: tokens.font.title.weight,
              color: tokens.text.primary,
              fontVariant: ['tabular-nums'],
            }}
          >
            {label}
          </Text>
          {subtitle && (
            <Text numberOfLines={1} style={{ fontSize: tokens.font.body.size, color: tokens.text.secondary, marginTop: 2 }}>
              {subtitle}
            </Text>
          )}
        </View>

        {active && (
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: hue,
            }}
          />
        )}
      </GlassSurface>
    );
  }
);

TimeCard.displayName = 'TimeCard';
