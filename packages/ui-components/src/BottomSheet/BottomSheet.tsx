import React, { useEffect } from 'react';
import { Modal, View, Text, Pressable, ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { X } from 'lucide-react-native';
import { useTheme } from '../providers/ThemeProvider';
import { shadowStyle } from '../utils/shadows';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  /** Pinned action row below the scrollable body */
  footer?: React.ReactNode;
  /** Hide the close button when the sheet is driven by a swipe gesture */
  showClose?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const BottomSheet = ({
  visible,
  onClose,
  title,
  children,
  footer,
  showClose = true,
  style,
  testID,
}: BottomSheetProps) => {
  const { tokens } = useTheme();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(visible ? 1 : 0, {
      duration: tokens.motion.duration.normal,
      easing: Easing.out(Easing.cubic),
    });
  }, [visible, progress]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value * 0.6 }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * 400 }],
  }));

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end' }} testID={testID}>
        <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={[StyleSheet.absoluteFill, { backgroundColor: tokens.text.primary }]}
          />
        </Animated.View>

        <Animated.View
          style={[
            {
              borderTopLeftRadius: tokens.radius.xl,
              borderTopRightRadius: tokens.radius.xl,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: tokens.glass.border,
              overflow: 'hidden',
              maxHeight: '88%',
              paddingBottom: tokens.space[6],
            },
            shadowStyle('modal'),
            sheetStyle,
            style,
          ]}
        >
          <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />

          {/* Drag handle - visual affordance only; swipe-to-dismiss is not wired */}
          <View style={{ alignItems: 'center', paddingTop: tokens.space[2] }}>
            <View
              style={{
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: tokens.glass.borderTopHighlight,
              }}
            />
          </View>

          {title !== undefined && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: tokens.space[5],
                paddingTop: tokens.space[3],
                paddingBottom: tokens.space[2],
                gap: tokens.space[3],
              }}
            >
              <Text
                style={{
                  flex: 1,
                  fontSize: tokens.font.title.size,
                  fontWeight: tokens.font.title.weight,
                  color: tokens.text.primary,
                }}
              >
                {title}
              </Text>
              {showClose && (
                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  hitSlop={tokens.space[3]}
                >
                  <X size={20} color={tokens.text.secondary} strokeWidth={2} />
                </Pressable>
              )}
            </View>
          )}

          <ScrollView
            contentContainerStyle={{ paddingHorizontal: tokens.space[5], paddingTop: tokens.space[2] }}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>

          {footer && (
            <View
              style={{
                paddingHorizontal: tokens.space[5],
                paddingTop: tokens.space[4],
                gap: tokens.space[2],
              }}
            >
              {footer}
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};
