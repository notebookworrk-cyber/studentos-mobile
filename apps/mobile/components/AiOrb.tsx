import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * The AI avatar from the reference's AI Hub: a dark glossy sphere with a
 * luminous blue rim, floating in a glass ring. Gently breathes while idle.
 */
export function AiOrb({ size = 56 }: { size?: number }) {
  const breathe = useSharedValue(0);

  useEffect(() => {
    breathe.value = withRepeat(
      withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    return () => {
      breathe.value = 0;
    };
  }, [breathe]);

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(breathe.value, [0, 1], [1, 1.12]) }],
    opacity: interpolate(breathe.value, [0, 1], [0.55, 0.9]),
  }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Outer halo */}
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            width: size + 14,
            height: size + 14,
            borderRadius: (size + 14) / 2,
            backgroundColor: 'rgba(90, 130, 255, 0.18)',
          },
          haloStyle,
        ]}
      />
      {/* Glass ring */}
      <View
        style={{
          position: 'absolute',
          width: size + 6,
          height: size + 6,
          borderRadius: (size + 6) / 2,
          borderWidth: 1,
          borderColor: 'rgba(140, 170, 255, 0.35)',
          backgroundColor: 'rgba(70, 100, 220, 0.10)',
        }}
      />
      {/* The orb itself */}
      <LinearGradient
        colors={['#3a4a8f', '#131a3a', '#0a0e22']}
        locations={[0.05, 0.55, 1]}
        start={{ x: 0.3, y: 0.1 }}
        end={{ x: 0.7, y: 1 }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.5,
          borderColor: 'rgba(110, 150, 255, 0.55)',
          shadowColor: '#5b8af5',
          shadowOpacity: 0.55,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 0 },
          elevation: 6,
        }}
      >
        {/* Specular highlight, upper-left */}
        <LinearGradient
          colors={['rgba(255, 255, 255, 0.35)', 'rgba(255, 255, 255, 0)']}
          start={{ x: 0.2, y: 0.1 }}
          end={{ x: 0.6, y: 0.55 }}
          style={{
            position: 'absolute',
            top: size * 0.08,
            left: size * 0.14,
            width: size * 0.45,
            height: size * 0.32,
            borderRadius: size / 2,
          }}
        />
        {/* Bottom rim light */}
        <View
          style={{
            position: 'absolute',
            bottom: size * 0.05,
            left: size * 0.22,
            right: size * 0.22,
            height: size * 0.1,
            borderRadius: 8,
            backgroundColor: 'rgba(120, 160, 255, 0.30)',
          }}
        />
      </LinearGradient>
    </View>
  );
}
