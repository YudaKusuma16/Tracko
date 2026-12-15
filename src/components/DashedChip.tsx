import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { Colors, Radius, Spacing } from '@/theme/tokens';

interface DashedChipProps {
  label: string;
  onPress?: () => void;
  active?: boolean;
  style?: ViewStyle;
}

export function DashedChip({ label, onPress, active = false, style }: DashedChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        active && styles.chipActive,
        pressed && styles.chipPressed,
        style,
      ]}
    >
      <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 11,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.border.dashed,
    backgroundColor: 'transparent',
    alignSelf: 'center',
  },
  chipActive: {
    borderStyle: 'solid',
    borderColor: Colors.text.primary,
    backgroundColor: Colors.bg.surfaceElevated,
  },
  chipPressed: {
    backgroundColor: Colors.bg.surface,
  },
  label: {
    color: Colors.text.secondary,
    fontSize: 15,
    fontWeight: '500',
  },
  labelActive: {
    color: Colors.text.primary,
  },
});
