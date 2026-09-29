import React, { forwardRef } from 'react';
import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { GlassSurface } from '../GlassSurface';
import { SubjectBadge } from '../SubjectBadge';
import type { SubjectKey } from '@studentos/design-tokens';
import { useTheme } from '../providers/ThemeProvider';
import type { StudyBlock, StudyMode } from '@studentos/shared-types';

const MODE_LABEL: Record<StudyMode, string> = {
  review: 'Review',
  practice: 'Practice',
  exam: 'Exam',
};

export interface EventBlockProps {
  block: StudyBlock;
  /** Press handler */
  onPress?: () => void;
  /** Show the mode label */
  showMode?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Minutes-from-midnight -> "09:30". */
export function formatTime(startMinute: number): string {
  const h = Math.floor(startMinute / 60) % 24;
  const m = startMinute % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const EventBlock = forwardRef<View, EventBlockProps>(
  ({ block, onPress, showMode = true, style, testID }, ref) => {
  const { tokens } = useTheme();
    return (
      <GlassSurface
        ref={ref}
        tier="primary"
        borderRadius={tokens.radius.md}
        onPress={onPress}
        accessibilityLabel={`${block.subject} ${MODE_LABEL[block.mode]}, ${formatTime(block.startMinute)} for ${block.durationMinutes} minutes`}
        accessibilityState={{ selected: block.completed }}
        testID={testID ?? `event-block-${block.id}`}
        style={[
          {
            padding: tokens.space[3],
            gap: tokens.space[2],
            opacity: block.completed ? 0.55 : 1,
          },
          style,
        ]}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: tokens.space[2],
          }}
        >
          <SubjectBadge subject={block.subject as SubjectKey} size="sm" />
          <Text
            numberOfLines={1}
            style={{
              flex: 1,
              fontSize: tokens.font.title.size,
              fontWeight: tokens.font.title.weight,
              color: tokens.text.primary,
            }}
          >
            {MODE_LABEL[block.mode]}
          </Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: tokens.space[2],
          }}
        >
          <Text
            style={{
              fontSize: tokens.font.body.size,
              color: tokens.text.secondary,
              fontVariant: ['tabular-nums'],
            }}
          >
            {formatTime(block.startMinute)}
          </Text>
          <Text style={{ color: tokens.text.tertiary, fontSize: tokens.font.body.size }}>|</Text>
          <Text
            style={{
              fontSize: tokens.font.body.size,
              color: tokens.text.secondary,
              fontVariant: ['tabular-nums'],
            }}
          >
            {block.durationMinutes} min
          </Text>
          {showMode && block.topicIds.length > 0 && (
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text
                numberOfLines={1}
                style={{
                  fontSize: tokens.font.label.size,
                  color: tokens.text.tertiary,
                }}
              >
                {block.topicIds.length} topic{block.topicIds.length === 1 ? '' : 's'}
              </Text>
            </View>
          )}
        </View>

        {block.completed && (
          <View
            style={{
              position: 'absolute',
              top: tokens.space[2],
              right: tokens.space[2],
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: tokens.accent.success,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: tokens.glass.border,
            }}
          />
        )}
      </GlassSurface>
    );
  }
);

EventBlock.displayName = 'EventBlock';
