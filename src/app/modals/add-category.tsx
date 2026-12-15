import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FlexibleModalSheet } from '@/components/FlexibleModalSheet';
import { ModalHeader } from '@/components/ModalHeader';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Colors, Radius, Spacing } from '@/theme/tokens';

export default function AddCategoryModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const addCategory = useFinanceStore((s) => s.addCategory);

  const [name, setName] = useState('');

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Category name required', 'Please enter a category name.');
      return;
    }

    await addCategory(trimmed, 'all');
    router.back();
  };

  return (
    <FlexibleModalSheet
      onClose={() => router.back()}
      header={
        <ModalHeader
          title="New Category"
          onClose={() => router.back()}
          onConfirm={handleSave}
          canConfirm={name.trim().length > 0}
        />
      }
    >
      <View style={[styles.content, { paddingBottom: Math.max(insets.bottom, 16) + 16 }]}>
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Category name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Transport, Coffee"
            placeholderTextColor={Colors.text.muted}
            style={styles.textInput}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleSave}
          />
        </View>

        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveBtn,
            name.trim().length === 0 && styles.saveBtnDisabled,
            pressed && styles.saveBtnPressed,
          ]}
        >
          <Text style={styles.saveBtnText}>Save</Text>
        </Pressable>
      </View>
    </FlexibleModalSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    justifyContent: 'space-between',
  },
  inputCard: {
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  inputLabel: {
    color: Colors.text.secondary,
    fontSize: 13,
    fontWeight: '500',
  },
  textInput: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: '500',
    paddingVertical: 4,
  },
  saveBtn: {
    height: 52,
    borderRadius: Radius.pill,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.45,
  },
  saveBtnPressed: {
    opacity: 0.85,
  },
  saveBtnText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
});
