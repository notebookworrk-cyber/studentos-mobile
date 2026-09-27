import React from 'react';
import type { ViewStyle} from 'react-native';
import { View } from 'react-native';
import { tokens, type SubjectKey } from '@studentos/design-tokens';

export type BadgeSize = 'sm' | 'md' | 'lg';

const SIZE_CONFIG: Record<BadgeSize, { size: number; iconSize: number }> = {
  sm: { size: 28, iconSize: 14 },
  md: { size: 36, iconSize: 18 },
  lg: { size: 44, iconSize: 22 },
};

export interface SubjectBadgeProps {
  /** Subject key */
  subject: SubjectKey;
  /** Badge size */
  size?: BadgeSize;
  /** Custom icon */
  icon?: React.ReactNode;
  /** Custom style */
  style?: ViewStyle;
  /** Test ID */
  testID?: string;
}

export const SubjectBadge = ({
  subject,
  size = 'md',
  icon,
  style,
  testID,
}: SubjectBadgeProps) => {
  const config = SIZE_CONFIG[size];
  const subjectColor = tokens.subject[subject];

  return (
    <View
      style={[
        {
          width: config.size,
          height: config.size,
          borderRadius: tokens.radius.md,
          backgroundColor: `${subjectColor}4D`, // 30% opacity
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
      testID={testID}
    >
      {icon || (
        <View
          style={{
            width: config.iconSize,
            height: config.iconSize,
            borderRadius: tokens.radius.sm,
            backgroundColor: subjectColor,
          }}
        />
      )}
    </View>
  );
};

SubjectBadge.displayName = 'SubjectBadge';