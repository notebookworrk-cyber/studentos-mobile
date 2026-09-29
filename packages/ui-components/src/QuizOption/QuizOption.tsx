import React, { forwardRef } from 'react';
import { View, Text, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { tokens } from '@studentos/design-tokens';
import { withAlpha } from '../utils/color';
import { useTheme } from '../providers/ThemeProvider';
import type { AnswerOutcome } from '@studentos/shared-types';

export type OptionState = 'unanswered' | 'selected' | 'correct' | 'incorrect' | 'revealed';

export interface QuizOptionProps {
  /** Option text */
  label: string;
  /** Short key badge, e.g. "A" */
  optionKey?: string;
  state?: OptionState;
  /** Disabled once the answer is revealed */
  disabled?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Outcome -> state, for wiring a graded response back into the option list. */
export function stateForOutcome(outcome: AnswerOutcome, selected: boolean): OptionState {
  if (outcome === 'correct') return 'correct';
  if (outcome === 'incorrect') return 'incorrect';
  return selected ? 'selected' : 'revealed';
}

export const QuizOption = forwardRef<View, QuizOptionProps>(
  ({ label, optionKey, state = 'unanswered', disabled = false, onPress, style, testID }, ref) => {
    const { accentStart } = useTheme();
    const isCorrect = state === 'correct';
    const isIncorrect = state === 'incorrect';
    const isDimmed = state === 'revealed' || state === 'unanswered';

    const borderColor = isCorrect
      ? tokens.accent.success
      : isIncorrect
        ? tokens.accent.error
        : state === 'selected'
          ? accentStart
          : tokens.glass.border;

    const backgroundColor = isCorrect
      ? withAlpha(tokens.accent.success, 0.12)
      : isIncorrect
        ? withAlpha(tokens.accent.error, 0.12)
        : state === 'selected'
          ? withAlpha(accentStart, 0.12)
          : tokens.glass.fill;

    return (
      <Pressable
        ref={ref}
        onPress={disabled ? undefined : onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ selected: state === 'selected', disabled }}
        accessibilityLabel={label}
        testID={testID}
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: tokens.space[3],
            padding: tokens.space[4],
            borderRadius: tokens.radius.md,
            backgroundColor,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor,
            opacity: disabled && !isCorrect && !isIncorrect ? 0.5 : 1,
          },
          style,
        ]}
      >
        {optionKey && (
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isCorrect
                ? tokens.accent.success
                : isIncorrect
                  ? tokens.accent.error
                  : tokens.glass.fillInteractive,
            }}
          >
            <Text
              style={{
                fontSize: tokens.font.label.size,
                fontWeight: tokens.font.label.weight,
                color: isCorrect || isIncorrect ? tokens.text.onAccent : tokens.text.secondary,
              }}
            >
              {optionKey}
            </Text>
          </View>
        )}

        <Text
          style={{
            flex: 1,
            fontSize: tokens.font.body.size,
            color: isDimmed ? tokens.text.secondary : tokens.text.primary,
          }}
        >
          {label}
        </Text>
      </Pressable>
    );
  }
);

QuizOption.displayName = 'QuizOption';
