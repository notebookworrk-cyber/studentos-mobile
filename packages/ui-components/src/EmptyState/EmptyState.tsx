import React, { forwardRef } from 'react';
import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { GlassButton } from '../GlassButton';
import { useTheme } from '../providers/ThemeProvider';
import type { LucideIcon } from 'lucide-react-native';

export interface EmptyStateProps {
  /** Headline, e.g. "No study blocks yet" */
  title: string;
  /** Supporting line explaining what to do next */
  message?: string;
  icon?: LucideIcon;
  /** Primary recovery action */
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const EmptyState = forwardRef<View, EmptyStateProps>(
  ({ title, message, icon: Icon, actionLabel, onAction, style, testID }, ref) => {
    const { tokens } = useTheme();
    return (
      <View
        ref={ref}
        style={[{ alignItems: 'center', paddingVertical: tokens.space[8], paddingHorizontal: tokens.space[5], gap: tokens.space[3] }, style]}
        testID={testID}
      >
        {Icon && (
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: tokens.glass.fill,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: tokens.glass.border,
            }}
          >
            <Icon size={24} color={tokens.text.tertiary} strokeWidth={1.75} />
          </View>
        )}

        <Text
          style={{
            fontSize: tokens.font.title.size,
            fontWeight: tokens.font.title.weight,
            color: tokens.text.primary,
            textAlign: 'center',
          }}
        >
          {title}
        </Text>

        {message && (
          <Text
            style={{
              fontSize: tokens.font.body.size,
              lineHeight: tokens.font.body.size * 1.5,
              color: tokens.text.secondary,
              textAlign: 'center',
            }}
          >
            {message}
          </Text>
        )}

        {actionLabel && onAction && (
          <GlassButton title={actionLabel} onPress={onAction} size="md" variant="primary" style={{ marginTop: tokens.space[2] }} />
        )}
      </View>
    );
  }
);

EmptyState.displayName = 'EmptyState';
