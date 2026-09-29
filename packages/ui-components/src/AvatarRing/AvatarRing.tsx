import React from 'react';
import type { ViewStyle} from 'react-native';
import { View, Image, Text } from 'react-native';
import { useTheme } from '../providers/ThemeProvider';

export interface AvatarRingProps {
  /** Image source */
  source?: { uri: string } | number;
  /** Fallback name for initials */
  name?: string;
  /** Size */
  size?: number;
  /** Border width */
  borderWidth?: number;
  /** Custom style */
  style?: ViewStyle;
  /** Test ID */
  testID?: string;
}

export const AvatarRing = ({
  source,
  name,
  size = 40,
  borderWidth = 2,
  style,
  testID,
}: AvatarRingProps) => {
  const { tokens } = useTheme();
  const showImage = !!source;
  const initials = name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth,
          borderColor: tokens.glass.border,
          backgroundColor: tokens.glass.fillElevated,
          overflow: 'hidden',
        },
        style,
      ]}
      testID={testID}
    >
      {showImage ? (
        <Image
          source={source}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          resizeMode="cover"
        />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text
            style={{
              fontSize: size * 0.35,
              fontWeight: '600',
              color: tokens.text.primary,
            }}
          >
            {initials || '?'}
          </Text>
        </View>
      )}
    </View>
  );
};

AvatarRing.displayName = 'AvatarRing';
