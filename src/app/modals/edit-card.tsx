import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronDown, Trash2 } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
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

import { AppDialog } from '@/components/AppDialog';
import { FlexibleModalSheet } from '@/components/FlexibleModalSheet';
import { ModalHeader } from '@/components/ModalHeader';
import { CARD_COLORS, getCardStyle } from '@/constants/cardDesigns';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Colors, Radius, Spacing, TabularNums } from '@/theme/tokens';
import { getCurrencySymbol } from '@/utils/finance';

export default function EditCardModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const accounts = useFinanceStore((s) => s.accounts);
  const updateAccount = useFinanceStore((s) => s.updateAccount);
  const deleteAccount = useFinanceStore((s) => s.deleteAccount);

  const account = useMemo(
    () => accounts.find((a) => a.id === id) ?? accounts[0],
    [accounts, id]
  );

  const initialThemeIdx = account
    ? Math.max(
        CARD_COLORS.findIndex((t) => t.key === account.colorTheme),
        0
      )
    : 0;

  const [themeIdx, setThemeIdx] = useState(initialThemeIdx);
  const [bank, setBank] = useState(account?.bankName ?? '');
  const [productName, setProductName] = useState(account?.productName ?? '');
  const [initialBalance, setInitialBalance] = useState(
    account ? String(account.initialBalance) : '0'
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!account) {
    return null;
  }

  const activeTheme = account.cardImageUri
    ? getCardStyle(account.colorTheme)
    : (CARD_COLORS[themeIdx] ?? CARD_COLORS[0]);
  const symbol = getCurrencySymbol(account.currency);

  const handleConfirm = async () => {
    if (!bank.trim()) {
      Alert.alert('Missing bank', 'Please enter a bank or e-wallet name.');
      return;
    }

    const parsedBalance = parseInt(initialBalance.replace(/[^0-9-]/g, ''), 10) || 0;

    await updateAccount(account.id, {
      bankName: bank.trim(),
      productName: productName.trim() || 'Everyday card',
      colorTheme: activeTheme.key,
      initialBalance: parsedBalance,
    });

    router.back();
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  return (
    <FlexibleModalSheet
      onClose={() => router.back()}
      header={
        <ModalHeader
          title="Edit Card"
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
          {account.cardImageUri ? (
            <>
              <Image
                source={{ uri: account.cardImageUri }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
              <View style={styles.photoScrim} />
            </>
          ) : activeTheme.accent ? (
            <View
              style={[styles.accentStripe, { backgroundColor: activeTheme.accent }]}
            />
          ) : null}

          <View>
            <Text style={styles.previewBank}>{bank || account.bankName}</Text>
            <Text style={styles.previewProduct}>{productName || account.productName}</Text>
          </View>

          <View style={styles.emvChip} />

          <View style={styles.previewFooter}>
            <Text style={styles.previewWatermark}>{symbol}</Text>
            <View style={styles.currencyBadge}>
              <Text style={styles.currencyBadgeText}>{account.currency}</Text>
            </View>
          </View>
        </View>

        {/* Theme Switcher */}
        <Pressable
          onPress={() => setThemeIdx((prev) => (prev + 1) % CARD_COLORS.length)}
          style={styles.themePill}
        >
          <View style={[styles.themeDot, { backgroundColor: activeTheme.swatch }]} />
          <Text style={styles.themePillText}>{activeTheme.name}</Text>
          <ChevronDown size={15} color={Colors.text.secondary} />
        </Pressable>

        {/* Form Fields */}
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
          <View style={styles.rowDivider} />
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Initial balance</Text>
            <TextInput
              value={initialBalance}
              onChangeText={setInitialBalance}
              placeholder="0"
              placeholderTextColor={Colors.text.muted}
              keyboardType="numeric"
              style={[styles.textInput, TabularNums]}
              textAlign="right"
            />
          </View>
        </View>

        {/* Delete Card Button */}
        <Pressable
          onPress={handleDelete}
          style={({ pressed }) => [styles.deleteBtn, pressed && styles.deleteBtnPressed]}
        >
          <Trash2 size={18} color={Colors.status.expense} strokeWidth={2} />
          <Text style={styles.deleteBtnText}>Delete Card</Text>
        </Pressable>
      </ScrollView>

      <AppDialog
        visible={showDeleteConfirm}
        title="Delete Card"
        message={`Delete ${account.bankName} ${account.productName} and all its transactions?`}
        onClose={() => setShowDeleteConfirm(false)}
        actions={[
          {
            label: 'Delete',
            variant: 'destructive',
            onPress: async () => {
              setShowDeleteConfirm(false);
              await deleteAccount(account.id);
              router.replace('/');
            },
          },
          {
            label: 'Cancel',
            variant: 'cancel',
            onPress: () => setShowDeleteConfirm(false),
          },
        ]}
      />
    </FlexibleModalSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  previewCard: {
    height: 184,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: Spacing.xl,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  photoScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  accentStripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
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
    fontSize: 78,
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
  themePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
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
  deleteBtn: {
    height: 50,
    borderRadius: Radius.pill,
    backgroundColor: '#231416',
    borderWidth: 1,
    borderColor: '#3F1D20',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  deleteBtnPressed: {
    opacity: 0.8,
  },
  deleteBtnText: {
    color: Colors.status.expense,
    fontSize: 15,
    fontWeight: '600',
  },
});
