import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronLeft,
  Landmark,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Utensils,
  Wallet,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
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
import { getCardStyle } from '@/constants/cardDesigns';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Colors, Radius, Spacing, TabularNums } from '@/theme/tokens';
import {
  calculateAccountBalance,
  formatCurrency,
  getCurrencySymbol,
} from '@/utils/finance';

export default function CardDetailModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const accounts = useFinanceStore((s) => s.accounts);
  const transactions = useFinanceStore((s) => s.transactions);
  const categories = useFinanceStore((s) => s.categories);
  const deleteAccount = useFinanceStore((s) => s.deleteAccount);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [dialogMode, setDialogMode] = useState<'none' | 'options' | 'deleteConfirm'>('none');

  const account = useMemo(
    () => accounts.find((a) => a.id === id) ?? accounts[0],
    [accounts, id]
  );

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const cardTransactions = useMemo(() => {
    if (!account) return [];
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      const belongs =
        tx.accountId === account.id || tx.transferToAccountId === account.id;
      if (!belongs) return false;
      if (!q) return true;
      const catName = tx.categoryId
        ? (categoryMap.get(tx.categoryId)?.name ?? '')
        : '';
      return (
        (tx.title ?? '').toLowerCase().includes(q) ||
        catName.toLowerCase().includes(q)
      );
    });
  }, [account, transactions, searchQuery, categoryMap]);

  const { balance, startOfMonth, moneyIn, usedThisMonth } = useMemo(() => {
    if (!account) {
      return { balance: 0, startOfMonth: 0, moneyIn: 0, usedThisMonth: 0 };
    }

    const now = new Date();
    const monthStartMs = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const accountAllTxs = transactions.filter(
      (tx) => tx.accountId === account.id || tx.transferToAccountId === account.id
    );

    const beforeMonthTxs = accountAllTxs.filter(
      (tx) => tx.transactionDate < monthStartMs
    );
    const thisMonthTxs = accountAllTxs.filter(
      (tx) => tx.transactionDate >= monthStartMs && tx.isPending === 0
    );

    let inSum = 0;
    let outSum = 0;
    for (const tx of thisMonthTxs) {
      if (tx.type === 'income' && tx.accountId === account.id) {
        inSum += tx.amount;
      } else if (tx.type === 'expense' && tx.accountId === account.id) {
        outSum += tx.amount + (tx.adminFee ?? 0);
      } else if (tx.type === 'transfer') {
        if (tx.accountId === account.id) outSum += tx.amount + (tx.adminFee ?? 0);
        if (tx.transferToAccountId === account.id) inSum += tx.amount;
      }
    }

    return {
      balance: calculateAccountBalance(account.initialBalance, account.id, accountAllTxs),
      startOfMonth: calculateAccountBalance(account.initialBalance, account.id, beforeMonthTxs),
      moneyIn: inSum,
      usedThisMonth: outSum,
    };
  }, [account, transactions]);

  if (!account) {
    return null;
  }

  const symbol = getCurrencySymbol(account.currency);
  const cardStyle = getCardStyle(account.colorTheme);

  return (
    <FlexibleModalSheet
      onClose={() => router.back()}
      header={
        isSearching ? (
          <View style={styles.headerRow}>
            <View style={styles.searchPill}>
              <Search size={18} color={Colors.text.secondary} strokeWidth={2} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search transactions..."
                placeholderTextColor={Colors.text.muted}
                style={styles.searchInput}
                autoFocus
              />
            </View>

            <Pressable
              onPress={() => {
                setSearchQuery('');
                setIsSearching(false);
              }}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.closeBtnPressed]}
              accessibilityLabel="Close search"
            >
              <X size={20} color={Colors.text.primary} strokeWidth={2.2} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.defaultHeaderRow}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.closeBtnPressed]}
              accessibilityLabel="Back"
            >
              <ChevronLeft size={22} color={Colors.text.primary} strokeWidth={2.2} />
            </Pressable>

            <View style={styles.actionGroupPill}>
              <Pressable
                onPress={() => setIsSearching(true)}
                style={({ pressed }) => [
                  styles.actionGroupBtn,
                  pressed && styles.closeBtnPressed,
                ]}
                accessibilityLabel="Search transactions"
              >
                <Search size={19} color={Colors.text.primary} strokeWidth={2} />
              </Pressable>

              <Pressable
                onPress={() => setDialogMode('options')}
                style={({ pressed }) => [
                  styles.actionGroupBtn,
                  pressed && styles.closeBtnPressed,
                ]}
                accessibilityLabel="More options"
              >
                <MoreHorizontal size={19} color={Colors.text.primary} strokeWidth={2} />
              </Pressable>
            </View>
          </View>
        )
      }
    >
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 16) + 84 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Card Preview */}
          <View
            style={[
              styles.cardPreview,
              { backgroundColor: cardStyle.bg },
            ]}
          >
            {account.cardImageUri ? (
              <>
                <Image
                  source={{ uri: account.cardImageUri }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                />
                <View style={styles.photoScrim} />
              </>
            ) : cardStyle.accent ? (
              <View
                style={[styles.accentStripe, { backgroundColor: cardStyle.accent }]}
              />
            ) : null}

            <View>
              <Text style={styles.cardBank}>{account.bankName}</Text>
              <Text style={styles.cardProduct}>{account.productName}</Text>
            </View>

            <View style={styles.cardFooter}>
              <Text style={styles.currencyWatermark}>{symbol}</Text>
              <View style={styles.currencyBadge}>
                <Text style={styles.currencyBadgeText}>{account.currency}</Text>
              </View>
            </View>
          </View>

          {/* Balance Summary Card */}
          <View style={styles.balanceCard}>
            <View style={styles.balanceTopRow}>
              <View>
                <Text style={styles.balanceLabel}>Balance</Text>
                <Text style={[styles.balanceAmount, TabularNums]}>
                  {formatCurrency(balance, account.currency)}
                </Text>
              </View>

              <Pressable
                onPress={() =>
                  router.replace({
                    pathname: '/modals/edit-card',
                    params: { id: account.id },
                  })
                }
                style={({ pressed }) => [styles.editBtn, pressed && styles.editBtnPressed]}
                accessibilityLabel="Edit balance"
              >
                <Pencil size={16} color={Colors.text.secondary} strokeWidth={2} />
              </Pressable>
            </View>

            <View style={styles.progressTrack} />

            <View style={styles.statsList}>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Start of month</Text>
                <Text style={[styles.statValue, TabularNums]}>
                  {formatCurrency(startOfMonth, account.currency)}
                </Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Money in</Text>
                <Text style={[styles.statValue, TabularNums]}>
                  {formatCurrency(moneyIn, account.currency)}
                </Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Used this month</Text>
                <Text style={[styles.statValue, TabularNums]}>
                  {formatCurrency(usedThisMonth, account.currency)}
                </Text>
              </View>
            </View>
          </View>

          {/* Transactions List or Empty Box */}
          {cardTransactions.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No transactions yet</Text>
            </View>
          ) : (
            <View style={styles.txGroupCard}>
              {cardTransactions.map((tx, idx) => {
                const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : undefined;
                const isBank = cat?.iconName === 'Landmark';
                const isIncome =
                  tx.type === 'income' ||
                  (tx.type === 'transfer' && tx.transferToAccountId === account.id);
                const displayTitle = tx.title?.trim() || cat?.name || 'Transaction';

                return (
                  <View key={tx.id}>
                    {idx > 0 && <View style={styles.rowDivider} />}
                    <Pressable
                      onPress={() =>
                        router.replace({
                          pathname: '/modals/add-transaction',
                          params: { id: tx.id },
                        })
                      }
                      style={styles.txRow}
                    >
                      <View
                        style={[
                          styles.txIconBox,
                          isBank
                            ? styles.txIconBank
                            : isIncome
                              ? styles.txIconIncome
                              : styles.txIconFood,
                        ]}
                      >
                        {isBank ? (
                          <Landmark size={18} color="#3B82F6" strokeWidth={2} />
                        ) : isIncome ? (
                          <Wallet size={18} color="#4ADE80" strokeWidth={2} />
                        ) : (
                          <Utensils size={18} color="#C2591A" strokeWidth={2} />
                        )}
                      </View>

                      <View style={styles.txInfo}>
                        <Text style={styles.txTitle}>{displayTitle}</Text>
                        <Text style={styles.txSub}>
                          {cat?.name ?? tx.type}
                          {tx.isPending === 1 ? ' · Pending' : ''}
                        </Text>
                      </View>

                      <Text
                        style={[
                          styles.txAmount,
                          isIncome && styles.txAmountIncome,
                          TabularNums,
                        ]}
                      >
                        {formatCurrency(tx.amount, tx.currency, {
                          sign: isIncome ? 'positive' : 'negative',
                        })}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>

        {/* Bottom Action Button: Add Transaction with Plus icon */}
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <Pressable
            onPress={() =>
              router.replace({
                pathname: '/modals/add-transaction',
                params: { accountId: account.id },
              })
            }
            style={({ pressed }) => [
              styles.addTxBtn,
              pressed && styles.addTxBtnPressed,
            ]}
          >
            <Plus size={20} color="#000000" strokeWidth={2.3} />
            <Text style={styles.addTxText}>Add Transaction</Text>
          </Pressable>
        </View>
      </View>

      <AppDialog
        visible={dialogMode === 'options'}
        title={`${account.bankName} ${account.productName}`}
        onClose={() => setDialogMode('none')}
        actions={[
          {
            label: 'Edit Card',
            variant: 'default',
            onPress: () => {
              setDialogMode('none');
              router.replace({
                pathname: '/modals/edit-card',
                params: { id: account.id },
              });
            },
          },
          {
            label: 'Delete Card',
            variant: 'destructive',
            onPress: () => setDialogMode('deleteConfirm'),
          },
          {
            label: 'Cancel',
            variant: 'cancel',
            onPress: () => setDialogMode('none'),
          },
        ]}
      />

      <AppDialog
        visible={dialogMode === 'deleteConfirm'}
        title="Delete Card"
        message={`Delete ${account.bankName} ${account.productName} and all its transactions?`}
        onClose={() => setDialogMode('none')}
        actions={[
          {
            label: 'Delete',
            variant: 'destructive',
            onPress: async () => {
              setDialogMode('none');
              await deleteAccount(account.id);
              router.back();
            },
          },
          {
            label: 'Cancel',
            variant: 'cancel',
            onPress: () => setDialogMode('none'),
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
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.md,
  },
  defaultHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.md,
  },
  actionGroupPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg.surfaceElevated,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: '#2C2C30',
    height: 46,
    paddingHorizontal: 6,
    gap: 4,
  },
  actionGroupBtn: {
    width: 42,
    height: 36,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.bg.surfaceElevated,
    borderRadius: Radius.pill,
    paddingHorizontal: 16,
    height: 46,
  },
  searchInput: {
    flex: 1,
    color: Colors.text.primary,
    fontSize: 15,
    padding: 0,
  },
  closeBtn: {
    width: 46,
    height: 46,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnPressed: {
    backgroundColor: Colors.bg.surfacePressed,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  cardPreview: {
    height: 204,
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
  cardBank: {
    color: Colors.text.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  cardProduct: {
    color: Colors.text.secondary,
    fontSize: 14,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  currencyWatermark: {
    position: 'absolute',
    right: 12,
    bottom: 20,
    fontSize: 82,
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
    letterSpacing: 0.5,
  },
  balanceCard: {
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  balanceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceLabel: {
    color: Colors.text.secondary,
    fontSize: 14,
    marginBottom: 4,
  },
  balanceAmount: {
    color: Colors.text.primary,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  editBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtnPressed: {
    backgroundColor: Colors.bg.surfacePressed,
  },
  progressTrack: {
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: '#242428',
    marginVertical: 2,
  },
  statsList: {
    gap: 10,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    color: Colors.text.secondary,
    fontSize: 15,
  },
  statValue: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  emptyBox: {
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 18,
  },
  emptyText: {
    color: Colors.text.secondary,
    fontSize: 15,
  },
  txGroupCard: {
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    overflow: 'hidden',
  },
  rowDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border.subtle,
    marginHorizontal: Spacing.lg,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  txIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txIconBank: {
    backgroundColor: '#132033',
  },
  txIconFood: {
    backgroundColor: '#2B190F',
  },
  txIconIncome: {
    backgroundColor: '#112A1C',
  },
  txInfo: {
    flex: 1,
    gap: 2,
  },
  txTitle: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  txSub: {
    color: Colors.text.secondary,
    fontSize: 13,
  },
  txAmount: {
    color: Colors.status.expense,
    fontSize: 16,
    fontWeight: '600',
  },
  txAmountIncome: {
    color: Colors.status.income,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    backgroundColor: Colors.bg.modal,
  },
  addTxBtn: {
    height: 54,
    borderRadius: Radius.pill,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addTxBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  addTxText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
});
