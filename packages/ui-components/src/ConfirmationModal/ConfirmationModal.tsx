import React from 'react';
import { Modal, View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassButton } from '../GlassButton';
import { useTheme } from '../providers/ThemeProvider';
import { shadowStyle } from '../utils/shadows';

export interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Styles the confirm action as destructive */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  testID?: string;
}

export const ConfirmationModal = ({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
  testID,
}: ConfirmationModalProps) => {
  const { tokens } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: tokens.space[5],
          backgroundColor: tokens.text.primary,
          opacity: 0.94,
        }}
        testID={testID}
      >
        <View
          style={[
            {
              width: '100%',
              maxWidth: 360,
              borderRadius: tokens.radius.xl,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: tokens.glass.border,
              overflow: 'hidden',
              padding: tokens.space[5],
              gap: tokens.space[4],
            },
            shadowStyle('modal'),
          ]}
        >
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />

          <View style={{ gap: tokens.space[2] }}>
            <Text
              style={{
                fontSize: tokens.font.title.size,
                fontWeight: tokens.font.title.weight,
                color: tokens.text.primary,
              }}
            >
              {title}
            </Text>
            {message && (
              <Text
                style={{
                  fontSize: tokens.font.body.size,
                  lineHeight: tokens.font.body.size * 1.5,
                  color: tokens.text.secondary,
                }}
              >
                {message}
              </Text>
            )}
          </View>

          <View style={{ flexDirection: 'row', gap: tokens.space[2] }}>
            <GlassButton
              title={cancelLabel}
              variant="ghost"
              size="md"
              onPress={onCancel}
              style={{ flex: 1 }}
            />
            <GlassButton
              title={confirmLabel}
              variant={destructive ? 'danger' : 'primary'}
              size="md"
              onPress={onConfirm}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
