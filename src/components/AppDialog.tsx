import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/theme/tokens';

export interface AppDialogAction {
  label: string;
  variant?: 'default' | 'destructive' | 'cancel';
  onPress: () => void;
}

interface AppDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  actions: AppDialogAction[];
  onClose: () => void;
}

export function AppDialog({
  visible,
  title,
  message,
  actions,
  onClose,
}: AppDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.card}>
          <View style={styles.textBlock}>
            <Text style={styles.title}>{title}</Text>
            {message ? <Text style={styles.message}>{message}</Text> : null}
          </View>

          <View style={styles.actionsStack}>
            {actions.map((action) => {
              const isDestructive = action.variant === 'destructive';
              const isCancel = action.variant === 'cancel';

              return (
                <Pressable
                  key={action.label}
                  onPress={action.onPress}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    isDestructive
                      ? styles.actionBtnDestructive
                      : isCancel
                        ? styles.actionBtnCancel
                        : styles.actionBtnDefault,
                    pressed && styles.actionBtnPressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.actionText,
                      isDestructive
                        ? styles.actionTextDestructive
                        : isCancel
                          ? styles.actionTextCancel
                          : styles.actionTextDefault,
                    ]}
                  >
                    {action.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 330,
    backgroundColor: '#18181B',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#2A2A2F',
    padding: Spacing.xl,
    gap: Spacing.lg,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 16,
  },
  textBlock: {
    gap: 6,
    alignItems: 'center',
  },
  title: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    color: Colors.text.secondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  actionsStack: {
    gap: Spacing.sm,
  },
  actionBtn: {
    height: 46,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnDefault: {
    backgroundColor: '#FFFFFF',
  },
  actionBtnDestructive: {
    backgroundColor: '#271416',
    borderWidth: 1,
    borderColor: '#451F23',
  },
  actionBtnCancel: {
    backgroundColor: '#242428',
  },
  actionBtnPressed: {
    opacity: 0.82,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  actionTextDefault: {
    color: '#000000',
  },
  actionTextDestructive: {
    color: Colors.status.expense,
  },
  actionTextCancel: {
    color: Colors.text.secondary,
  },
});
