import { useRouter } from 'expo-router';
import {
  ChevronDown,
  Image as ImageIcon,
  Layers,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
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

const CARD_THEMES = [
  { key: 'graphite', name: 'Graphite', bg: '#27272A', swatch: '#3F3F46' },
  { key: 'bcaNavy', name: 'Navy', bg: '#1B2B4B', swatch: '#2563EB' },
  { key: 'espresso', name: 'Espresso', bg: '#2E231B', swatch: '#92400E' },
] as const;

export default function AddCardModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const addAccount = useFinanceStore((s) => s.addAccount);

  const [themeIdx, setThemeIdx] = useState(0);
  const [bank, setBank] = useState('');
  const [productName, setProductName] = useState('');

  const activeTheme = CARD_THEMES[themeIdx];
  const currency = 'IDR';
  const currencySymbol = 'Rp';

  const handleConfirm = async () => {
    if (!bank.trim()) {
      Alert.alert('Missing bank', 'Please enter a bank or e-wallet name.');
      return;
    }

    await addAccount({
      bankName: bank.trim(),
      productName: productName.trim() || 'Everyday card',
      type: 'debit',
      currency,
      initialBalance: 0,
      creditLimit: null,
      dueDay: null,
      statementDay: null,
      colorTheme: activeTheme.key,
    });

    router.back();
  };

  return (
    <FlexibleModalSheet
      onClose={() => router.back()}
      header={
        <ModalHeader
          title="Add Card"
          onClose={() => router.back()}
          onConfirm={handleConfirm}
          canConfirm={bank.trim().length > 0}
        />
      }
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Live Card Preview */}
        <View style={[styles.previewCard, { backgroundColor: activeTheme.bg }]}>
          <View style={styles.previewTop}>
            <View>
              {bank.length > 0 && <Text style={styles.previewBank}>{bank}</Text>}
              {productName.length > 0 && (
                <Text style={styles.previewProduct}>{productName}</Text>
              )}
            </View>
          </View>

          <View style={styles.emvChip} />

          <View style={styles.previewFooter}>
            <Text style={styles.previewWatermark}>{currencySymbol}</Text>
            <View style={styles.currencyBadge}>
              <Text style={styles.currencyBadgeText}>{currency}</Text>
            </View>
          </View>
        </View>

        {/* Theme / Designs / Photo Row */}
        <View style={styles.themeRow}>
          <Pressable
            onPress={() => setThemeIdx((prev) => (prev + 1) % CARD_THEMES.length)}
            style={styles.themePill}
          >
            <View style={[styles.themeDot, { backgroundColor: activeTheme.swatch }]} />
            <Text style={styles.themePillText}>{activeTheme.name}</Text>
            <ChevronDown size={15} color={Colors.text.secondary} />
          </Pressable>

          <Pressable
            onPress={() => Alert.alert('Card Designs', 'Card designs selection coming soon.')}
            style={styles.themePill}
          >
            <Layers size={16} color={Colors.text.secondary} />
            <Text style={styles.themePillText}>Designs</Text>
          </Pressable>

          <Pressable
            onPress={() => Alert.alert('Card Photo', 'Card photo upload coming soon.')}
            style={styles.themePill}
          >
            <ImageIcon size={16} color={Colors.text.secondary} />
            <Text style={styles.themePillText}>Photo</Text>
          </Pressable>
        </View>

        {/* Bank & Product Name Group */}
        <View style={styles.formCard}>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Bank</Text>
            <TextInput
              value={bank}
              onChangeText={setBank}
              placeholder="BCA"
              placeholderTextColor={Colors.text.muted}
              style={styles.textInput}
              textAlign="right"
            />
          </View>
          <View style={styles.rowDivider} />
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Product name</Text>
            <TextInput
              value={productName}
              onChangeText={setProductName}
              placeholder="Everyday card"
              placeholderTextColor={Colors.text.muted}
              style={styles.textInput}
              textAlign="right"
            />
          </View>
        </View>
      </ScrollView>
    </FlexibleModalSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  previewCard: {
    height: 196,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: Spacing.xl,
    justifyContent: 'space-between',
  },
  previewTop: {
    minHeight: 32,
  },
  previewBank: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  previewProduct: {
    color: Colors.text.secondary,
    fontSize: 13,
  },
  emvChip: {
    width: 40,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#C5A96F',
  },
  previewFooter: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  previewWatermark: {
    position: 'absolute',
    right: 12,
    bottom: 20,
    fontSize: 80,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.08)',
  },
  currencyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  currencyBadgeText: {
    color: Colors.text.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  themePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.bg.surfaceElevated,
    borderRadius: Radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  themeDot: {
    width: 18,
    height: 18,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: '#52525B',
  },
  themePillText: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  formCard: {
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    overflow: 'hidden',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 15,
  },
  rowDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border.subtle,
    marginHorizontal: Spacing.lg,
  },
  inputLabel: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '500',
  },
  textInput: {
    flex: 1,
    color: Colors.text.primary,
    fontSize: 15,
    marginLeft: Spacing.md,
    padding: 0,
  },
});
