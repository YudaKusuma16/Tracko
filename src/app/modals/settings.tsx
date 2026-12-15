import { useRouter } from 'expo-router';
import {
  Download,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppDialog } from '@/components/AppDialog';
import { FlexibleModalSheet } from '@/components/FlexibleModalSheet';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Colors, Radius, Spacing, TabularNums } from '@/theme/tokens';

export default function SettingsModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const accounts = useFinanceStore((s) => s.accounts);
  const categories = useFinanceStore((s) => s.categories);
  const transactions = useFinanceStore((s) => s.transactions);
  const bills = useFinanceStore((s) => s.bills);
  const hideBillAmounts = useFinanceStore((s) => s.hideBillAmounts);
  const toggleHideBillAmounts = useFinanceStore((s) => s.toggleHideBillAmounts);
  const deleteCategory = useFinanceStore((s) => s.deleteCategory);
  const resetAllData = useFinanceStore((s) => s.resetAllData);

  const [pendingDeleteCat, setPendingDeleteCat] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleExportJson = async () => {
    const payload = {
      app: 'Tracko',
      exportedAt: new Date().toISOString(),
      accounts,
      categories,
      transactions,
      bills,
    };

    await Share.share({
      title: 'Tracko Backup (JSON)',
      message: JSON.stringify(payload, null, 2),
    });
  };

  return (
    <FlexibleModalSheet
      onClose={() => router.back()}
      header={
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.closeBtnPressed]}
            accessibilityLabel="Close settings"
          >
            <X size={20} color={Colors.text.primary} strokeWidth={2.2} />
          </Pressable>
        </View>
      }
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Preferences */}
        <Text style={styles.sectionLabel}>Preferences</Text>
        <View style={styles.groupCard}>
          <View style={styles.row}>
            <View style={styles.rowTextCol}>
              <Text style={styles.rowTitle}>Hide bill amounts</Text>
              <Text style={styles.rowSub}>Mask totals and bill values on Bills screen</Text>
            </View>
            <Switch
              value={hideBillAmounts}
              onValueChange={toggleHideBillAmounts}
              trackColor={{ false: '#2C2C30', true: '#4ADE80' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Categories */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>Categories ({categories.length})</Text>
          <Pressable
            onPress={() => router.push('/modals/add-category')}
            style={({ pressed }) => [styles.addSmallBtn, pressed && styles.closeBtnPressed]}
          >
            <Plus size={14} color={Colors.text.primary} strokeWidth={2.4} />
            <Text style={styles.addSmallText}>Add</Text>
          </Pressable>
        </View>

        <View style={styles.groupCard}>
          {categories.map((cat, idx) => {
            const isCustom = cat.isDefault === 0;
            return (
              <View key={cat.id}>
                {idx > 0 && <View style={styles.divider} />}
                <View style={styles.row}>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitle}>{cat.name}</Text>
                    <Text style={styles.rowSub}>
                      {isCustom ? 'Custom category' : 'Default'}
                    </Text>
                  </View>
                  {isCustom && (
                    <Pressable
                      onPress={() =>
                        setPendingDeleteCat({ id: cat.id, name: cat.name })
                      }
                      style={styles.iconBtn}
                      accessibilityLabel={`Delete ${cat.name}`}
                    >
                      <Trash2 size={17} color={Colors.status.expense} />
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Data & Backup */}
        <Text style={styles.sectionLabel}>Data & Backup</Text>
        <View style={styles.groupCard}>
          <Pressable
            onPress={handleExportJson}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
          >
            <View style={styles.rowTextCol}>
              <Text style={styles.rowTitle}>Export data (JSON)</Text>
              <Text style={[styles.rowSub, TabularNums]}>
                {accounts.length} cards · {transactions.length} transactions · {bills.length} bills
              </Text>
            </View>
            <Download size={18} color={Colors.text.secondary} />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => setShowResetConfirm(true)}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
          >
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, styles.destructiveText]}>Reset all data</Text>
              <Text style={styles.rowSub}>Restore initial sample cards and transactions</Text>
            </View>
            <RotateCcw size={18} color={Colors.status.expense} />
          </Pressable>
        </View>

        {/* Footer Info */}
        <Text style={styles.footerInfo}>Tracko · v1.0.0 · Local SQLite</Text>
      </ScrollView>

      <AppDialog
        visible={pendingDeleteCat !== null}
        title="Delete Category"
        message={
          pendingDeleteCat
            ? `Delete "${pendingDeleteCat.name}"? Existing transactions will keep their amounts.`
            : undefined
        }
        onClose={() => setPendingDeleteCat(null)}
        actions={[
          {
            label: 'Delete',
            variant: 'destructive',
            onPress: async () => {
              if (!pendingDeleteCat) return;
              const targetId = pendingDeleteCat.id;
              setPendingDeleteCat(null);
              await deleteCategory(targetId);
            },
          },
          {
            label: 'Cancel',
            variant: 'cancel',
            onPress: () => setPendingDeleteCat(null),
          },
        ]}
      />

      <AppDialog
        visible={showResetConfirm}
        title="Reset All Data"
        message="This will erase all your cards, transactions, and bills and restore the initial sample data."
        onClose={() => setShowResetConfirm(false)}
        actions={[
          {
            label: 'Reset Data',
            variant: 'destructive',
            onPress: async () => {
              setShowResetConfirm(false);
              await resetAllData();
              router.replace('/');
            },
          },
          {
            label: 'Cancel',
            variant: 'cancel',
            onPress: () => setShowResetConfirm(false),
          },
        ]}
      />
    </FlexibleModalSheet>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    color: Colors.text.primary,
    fontSize: 22,
    fontWeight: '700',
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnPressed: {
    backgroundColor: Colors.bg.surfacePressed,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  sectionLabel: {
    color: Colors.text.secondary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: Spacing.xs,
    marginLeft: 4,
  },
  addSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.bg.surfaceElevated,
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  addSmallText: {
    color: Colors.text.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  groupCard: {
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
    gap: Spacing.md,
  },
  rowPressed: {
    backgroundColor: Colors.bg.surfacePressed,
  },
  rowTextCol: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  rowSub: {
    color: Colors.text.secondary,
    fontSize: 13,
  },
  destructiveText: {
    color: Colors.status.expense,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border.subtle,
    marginHorizontal: Spacing.lg,
  },
  iconBtn: {
    padding: 6,
  },
  footerInfo: {
    color: Colors.text.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
});
