import { Check, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/theme/tokens';

interface ModalHeaderProps {
  title?: string;
  centerContent?: React.ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  canConfirm?: boolean;
  showHandle?: boolean;
}

export function ModalHeader({
  title,
  centerContent,
  onClose,
  onConfirm,
  canConfirm = true,
  showHandle = false,
}: ModalHeaderProps) {
  return (
    <View style={styles.wrapper}>
      {showHandle && <View style={styles.handle} />}
      <View style={styles.row}>
        <Pressable
          onPress={onClose}
          style={({ pressed }) => [styles.circleBtn, pressed && styles.circleBtnPressed]}
          accessibilityLabel="Close"
        >
          <X size={20} color={Colors.text.primary} strokeWidth={2.2} />
        </Pressable>

        <View style={styles.center}>
          {centerContent ?? <Text style={styles.title}>{title}</Text>}
        </View>

        <Pressable
          onPress={onConfirm}
          style={({ pressed }) => [
            styles.confirmBtn,
            canConfirm ? styles.confirmBtnActive : styles.confirmBtnMuted,
            pressed && styles.confirmBtnPressed,
          ]}
          accessibilityLabel="Confirm"
        >
          <Check size={20} color="#000000" strokeWidth={2.5} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: '#3F3F46',
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circleBtn: {
    width: 46,
    height: 46,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtnPressed: {
    backgroundColor: Colors.bg.surfacePressed,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
  },
  title: {
    color: Colors.text.primary,
    fontSize: 17,
    fontWeight: '600',
  },
  confirmBtn: {
    width: 46,
    height: 46,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnActive: {
    backgroundColor: '#D4D4D8',
  },
  confirmBtnMuted: {
    backgroundColor: '#71717A',
  },
  confirmBtnPressed: {
    opacity: 0.85,
  },
});
