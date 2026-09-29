import React, { forwardRef } from 'react';
import { View, Text, ActivityIndicator, type StyleProp, type ViewStyle } from 'react-native';
import { GlassSurface } from '../GlassSurface';
import { tokens } from '@studentos/design-tokens';
import { useTheme } from '../providers/ThemeProvider';
import type { LucideIcon } from 'lucide-react-native';

export interface LoadingStateProps {
  /** Optional message under the spinner */
  message?: string;
  /** Icon to show instead of the default ActivityIndicator */
  icon?: LucideIcon;
  /** Wrap the loader in a glass card */
  inCard?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const LoadingState = forwardRef<View, LoadingStateProps>(
  ({ message, icon: Icon, inCard = true, style, testID }, ref) => {
    const { accentStart } = useTheme();
    const body = (
      <View
        style={{ alignItems: 'center', justifyContent: 'center', gap: tokens.space[3], padding: tokens.space[6] }}
        accessibilityRole="progressbar"
        accessibilityLabel={message ?? 'Loading'}
      >
        {Icon ? (
          <Icon size={24} color={tokens.text.tertiary} strokeWidth={1.75} />
        ) : (
          <ActivityIndicator color={accentStart} />
        )}
        {message && <Text style={{ fontSize: tokens.font.body.size, color: tokens.text.secondary }}>{message}</Text>}
      </View>
    );

    if (!inCard) {
      return (
        <View ref={ref} style={style} testID={testID}>
          {body}
        </View>
      );
    }

    return (
      <GlassSurface ref={ref} tier="primary" style={style} testID={testID}>
        {body}
      </GlassSurface>
    );
  }
);

LoadingState.displayName = 'LoadingState';
