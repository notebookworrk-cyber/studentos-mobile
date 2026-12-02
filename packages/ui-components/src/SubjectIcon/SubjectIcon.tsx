import React from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import {
  Sigma,
  Atom,
  FlaskConical,
  Leaf,
  BookOpen,
  Landmark,
  type LucideIcon,
} from 'lucide-react-native';
import { withAlpha } from '../utils/color';
import { useTheme } from '../providers/ThemeProvider';
import type { SubjectKey } from '@studentos/design-tokens';

/**
 * Per-subject glyphs matching the reference's subject badges:
 * sigma maths, atom physics, flask chemistry, leaf biology, book english,
 * landmark history.
 */
const SUBJECT_ICON: Record<SubjectKey, LucideIcon> = {
  math: Sigma,
  physics: Atom,
  chemistry: FlaskConical,
  biology: Leaf,
  english: BookOpen,
  history: Landmark,
};

const SIZE = {
  sm: { box: 26, icon: 13, radius: 8 },
  md: { box: 34, icon: 16, radius: 10 },
  lg: { box: 44, icon: 21, radius: 13 },
} as const;

export type SubjectIconSize = keyof typeof SIZE;

export interface SubjectIconProps {
  subject: SubjectKey;
  size?: SubjectIconSize;
  /** Solid hue variant (e.g. for chips where the badge is a colored square) */
  style?: ViewStyle;
  testID?: string;
}

export const SubjectIcon = ({ subject, size = 'md', style, testID }: SubjectIconProps) => {
  const { tokens } = useTheme();
  const conf = SIZE[size];
  const Icon = SUBJECT_ICON[subject];
  const hue = tokens.subject[subject];

  return (
    <View
      testID={testID}
      style={[
        {
          width: conf.box,
          height: conf.box,
          borderRadius: conf.radius,
          backgroundColor: withAlpha(hue, 0.22),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: withAlpha(hue, 0.35),
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Icon size={conf.icon} color={hue} strokeWidth={2} />
    </View>
  );
};

SubjectIcon.displayName = 'SubjectIcon';
