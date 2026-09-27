import type { ViewStyle } from 'react-native';
import { tokens } from '@studentos/design-tokens';

/**
 * Maps a token shadow onto a React Native ViewStyle.
 * RN wants numeric `elevation` rather than a blur radius, so approximate it.
 */
export function shadowStyle(key: keyof typeof tokens.shadow | undefined): ViewStyle {
  if (!key) return {};
  const s = tokens.shadow[key];
  return {
    shadowOffset: { width: 0, height: s.y },
    shadowRadius: s.blur,
    shadowColor: s.color,
    elevation: Math.round(s.blur / 3),
  };
}
