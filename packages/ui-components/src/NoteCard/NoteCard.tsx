import React, { forwardRef } from 'react';
import { View, Text, type StyleProp, type ViewStyle } from 'react-native';
import { GlassSurface } from '../GlassSurface';
import { SubjectBadge } from '../SubjectBadge';
import type { SubjectKey } from '@studentos/design-tokens';
import { useTheme } from '../providers/ThemeProvider';
import type { Note } from '@studentos/shared-types';

export interface NoteCardProps {
  note: Note;
  /** Lines of body text to show before truncating */
  maxLines?: number;
  onPress?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** "2d ago" style relative stamp. Falls back to the raw date past a month. */
export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return iso;

  const mins = Math.round((Date.now() - then) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;

  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;

  return new Date(iso).toLocaleDateString();
}

export const NoteCard = forwardRef<View, NoteCardProps>(
  ({ note, maxLines = 3, onPress, onLongPress, style, testID }, ref) => {
  const { tokens } = useTheme();
    return (
      <GlassSurface
        ref={ref}
        tier="primary"
        borderRadius={tokens.radius.lg}
        onPress={onPress}
        onLongPress={onLongPress}
        testID={testID ?? `note-${note.id}`}
        accessibilityLabel={note.title}
        style={[{ padding: tokens.space[4], gap: tokens.space[2] }, style]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: tokens.space[2] }}>
          <SubjectBadge subject={note.subject as SubjectKey} size="sm" />
          <Text
            numberOfLines={1}
            style={{
              flex: 1,
              fontSize: tokens.font.title.size,
              fontWeight: tokens.font.title.weight,
              color: tokens.text.primary,
            }}
          >
            {note.title}
          </Text>
          {note.pinned && (
            <Text style={{ fontSize: tokens.font.label.size, color: tokens.text.tertiary }}>Pinned</Text>
          )}
        </View>

        <Text
          numberOfLines={maxLines}
          style={{
            fontSize: tokens.font.body.size,
            lineHeight: tokens.font.body.size * 1.5,
            color: tokens.text.secondary,
          }}
        >
          {note.body}
        </Text>

        <Text style={{ fontSize: tokens.font.label.size, color: tokens.text.tertiary }}>
          {relativeTime(note.updatedAt)}
        </Text>
      </GlassSurface>
    );
  }
);

NoteCard.displayName = 'NoteCard';
