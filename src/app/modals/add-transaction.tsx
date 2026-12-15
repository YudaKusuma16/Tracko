import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  isToday,
  isYesterday,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Trash2,
} from 'lucide-react-native';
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
import { DashedChip } from '@/components/DashedChip';
import { FlexibleModalSheet } from '@/components/FlexibleModalSheet';
import { ModalHeader } from '@/components/ModalHeader';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Colors, Radius, Spacing, TabularNums } from '@/theme/tokens';
import { calculateAccountBalance, formatCurrency } from '@/utils/finance';

function getCardBackground(colorTheme: string): string {
  switch (colorTheme) {
    case 'mandiriGold':
      return '#261F18';
    case 'shopeePay':
      return '#27282D';
    case 'bcaNavy':
      return '#1A263E';
    case 'espresso':
      return '#2E231B';
    default:
      return '#27272A';
  }
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export default function AddTransactionModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { accountId: initialAccountId, id: editId } = useLocalSearchParams<{
    accountId?: string;
    id?: string;
  }>();

  const accounts = useFinanceStore((s) => s.accounts);
  const categories = useFinanceStore((s) => s.categories);
  const transactions = useFinanceStore((s) => s.transactions);
  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const updateTransaction = useFinanceStore((s) => s.updateTransaction);
  const deleteTransaction = useFinanceStore((s) => s.deleteTransaction);

  const editingTx = useMemo(
    () => (editId ? transactions.find((t) => t.id === editId) : undefined),
    [editId, transactions]
  );

  const [txType, setTxType] = useState<'Expense' | 'Income'>(
    editingTx?.type === 'income' ? 'Income' : 'Expense'
  );
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);

  const [amount, setAmount] = useState(editingTx ? String(editingTx.amount) : '');
  const [note, setNote] = useState(editingTx?.title ?? '');

  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    editingTx?.accountId ??
      (initialAccountId && accounts.some((a) => a.id === initialAccountId)
        ? initialAccountId
        : (accounts[0]?.id ?? ''))
  );
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);

  const [selectedDate, setSelectedDate] = useState<Date>(() =>
    editingTx ? new Date(editingTx.transactionDate) : new Date()
  );
  const [calendarMonth, setCalendarMonth] = useState<Date>(() =>
    editingTx ? new Date(editingTx.transactionDate) : new Date()
  );
  const [showCalendar, setShowCalendar] = useState(false);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    editingTx?.categoryId ?? 'cat-makan'
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const selectedAccount = useMemo(
    () => accounts.find((a) => a.id === selectedAccountId) ?? accounts[0],
    [accounts, selectedAccountId]
  );

  const accountBalances = useMemo(() => {
    const map = new Map<string, number>();
    for (const acc of accounts) {
      map.set(acc.id, calculateAccountBalance(acc.initialBalance, acc.id, transactions));
    }
    return map;
  }, [accounts, transactions]);

  const txCategories = useMemo(() => {
    return categories.filter((c) => c.type !== 'bill');
  }, [categories]);

  const calendarDays = useMemo(() => {
    const start = startOfMonth(calendarMonth);
    const end = endOfMonth(calendarMonth);
    const days = eachDayOfInterval({ start, end });
    const leadingEmptyCount = (getDay(start) + 6) % 7;
    return {
      leadingEmpty: Array.from({ length: leadingEmptyCount }, (_, i) => i),
      days,
    };
  }, [calendarMonth]);

  const dateLabel = useMemo(() => {
    if (isToday(selectedDate)) return 'Today';
    if (isYesterday(selectedDate)) return 'Yesterday';
    return format(selectedDate, 'MMM d, yyyy');
  }, [selectedDate]);

  const handleConfirm = async () => {
    const parsedAmount = parseInt(amount.replace(/[^0-9]/g, ''), 10);
    if (!parsedAmount || parsedAmount <= 0) {
      Alert.alert('Invalid amount', 'Please enter an amount greater than 0.');
      return;
    }
    if (!selectedAccount) {
      Alert.alert('No account', 'Please add a card/account first.');
      return;
    }

    if (editingTx) {
      await updateTransaction(editingTx.id, {
        type: txType === 'Income' ? 'income' : 'expense',
        amount: parsedAmount,
        currency: selectedAccount.currency || 'IDR',
        title: note.trim() || null,
        accountId: selectedAccount.id,
        categoryId: selectedCategoryId || null,
        transactionDate: selectedDate.getTime(),
      });
    } else {
      await addTransaction({
        type: txType === 'Income' ? 'income' : 'expense',
        amount: parsedAmount,
        currency: selectedAccount.currency || 'IDR',
        title: note.trim() || null,
        accountId: selectedAccount.id,
        transferToAccountId: null,
        categoryId: selectedCategoryId || null,
        transactionDate: selectedDate.getTime(),
        repeatRule: null,
        isPending: 0,
        adminFee: 0,
        isReimbursed: 0,
        excludeFromReports: 0,
        notes: null,
      });
    }

    router.back();
  };

  const handleDelete = () => {
    if (!editingTx) return;
    setShowDeleteConfirm(true);
  };

  return (
    <FlexibleModalSheet
      onClose={() => router.back()}
      header={
        <View style={styles.headerWrapper}>
          <ModalHeader
            onClose={() => router.back()}
            onConfirm={handleConfirm}
            canConfirm={amount.trim().length > 0}
            centerContent={
              <Pressable
                onPress={() => setShowTypeDropdown((prev) => !prev)}
                style={styles.typeSwitcherPill}
              >
                {txType === 'Income' ? (
                  <ArrowDown size={15} color={Colors.status.income} strokeWidth={2.2} />
                ) : (
                  <ArrowUp size={15} color={Colors.text.primary} strokeWidth={2.2} />
                )}
                <Text style={styles.typeSwitcherText}>{txType}</Text>
                <ChevronsUpDown size={14} color={Colors.text.secondary} />
              </Pressable>
            }
          />
        </View>
      }
    >
      <View style={styles.sheetBody}>
        {/* In-sheet Type Dropdown Overlay (no Modal, zero page shift) */}
        {showTypeDropdown && (
          <>
            <Pressable
              style={styles.typeOverlayBackdrop}
              onPress={() => setShowTypeDropdown(false)}
            />
            <View style={styles.typeDropdownCard}>
              {(['Expense', 'Income'] as const).map((option, idx) => {
                const isSelected = txType === option;
                return (
                  <View key={option}>
                    {idx > 0 && <View style={styles.dropdownDivider} />}
                    <Pressable
                      onPress={() => {
                        setTxType(option);
                        setShowTypeDropdown(false);
                      }}
                      style={({ pressed }) => [
                        styles.dropdownRow,
                        pressed && styles.dropdownRowPressed,
                      ]}
                    >
                      <View style={styles.dropdownRowLeft}>
                        {option === 'Income' ? (
                          <ArrowDown size={16} color={Colors.status.income} />
                        ) : (
                          <ArrowUp size={16} color={Colors.text.primary} />
                        )}
                        <Text style={styles.dropdownRowText}>{option}</Text>
                      </View>
                      {isSelected && <Check size={16} color={Colors.text.primary} />}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </>
        )}

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Amount */}
          <View style={styles.amountBlock}>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor={Colors.text.muted}
              keyboardType="numeric"
              style={[styles.amountInput, TabularNums]}
              textAlign="center"
            />
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Weekly groceries"
              placeholderTextColor={Colors.text.muted}
              style={styles.noteInput}
              textAlign="center"
            />
          </View>

          {/* Account Selector + Inline Attached Card List */}
          <View style={styles.accountSection}>
            <Pressable
              onPress={() => setShowAccountDropdown((prev) => !prev)}
              style={styles.pillSelectorCenter}
            >
              <View
                style={[
                  styles.miniCardSwatch,
                  {
                    backgroundColor: getCardBackground(
                      selectedAccount?.colorTheme ?? 'graphite'
                    ),
                  },
                ]}
              />
              <Text style={styles.pillText}>
                {selectedAccount
                  ? `${selectedAccount.bankName} ${selectedAccount.productName}`
                  : 'Select account'}
              </Text>
              <ChevronDown
                size={16}
                color={Colors.text.secondary}
                style={
                  showAccountDropdown ? { transform: [{ rotate: '180deg' }] } : undefined
                }
              />
            </Pressable>

            {showAccountDropdown && (
              <View style={styles.accountDropdownCard}>
                {accounts.map((acc, idx) => {
                  const isSelected = acc.id === selectedAccount?.id;
                  const bal = accountBalances.get(acc.id) ?? 0;

                  return (
                    <View key={acc.id}>
                      {idx > 0 && <View style={styles.dropdownDivider} />}
                      <Pressable
                        onPress={() => {
                          setSelectedAccountId(acc.id);
                          setShowAccountDropdown(false);
                        }}
                        style={({ pressed }) => [
                          styles.accountRow,
                          pressed && styles.dropdownRowPressed,
                        ]}
                      >
                        <View style={styles.accountRowLeft}>
                          <View
                            style={[
                              styles.accountVisual,
                              { backgroundColor: getCardBackground(acc.colorTheme) },
                            ]}
                          >
                            <Text style={styles.accountVisualCode}>{acc.currency}</Text>
                          </View>
                          <View>
                            <Text style={styles.accountName}>
                              {acc.bankName} {acc.productName}
                            </Text>
                            <Text style={[styles.accountBalance, TabularNums]}>
                              {formatCurrency(bal, acc.currency)}
                            </Text>
                          </View>
                        </View>
                        {isSelected && <Check size={16} color={Colors.text.primary} />}
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* Date Pill */}
          <Pressable
            onPress={() => setShowCalendar((prev) => !prev)}
            style={styles.pillSelector}
          >
            <Calendar size={16} color={Colors.text.secondary} />
            <Text style={styles.pillText}>{dateLabel}</Text>
            <ChevronDown
              size={15}
              color={Colors.text.secondary}
              style={showCalendar ? { transform: [{ rotate: '180deg' }] } : undefined}
            />
          </Pressable>

          {/* Inline Calendar Picker */}
          {showCalendar && (
            <View style={styles.calendarCard}>
              <View style={styles.calendarHeader}>
                <Pressable
                  onPress={() => setCalendarMonth((m) => subMonths(m, 1))}
                  style={styles.calendarNavBtn}
                >
                  <ChevronLeft size={18} color={Colors.text.primary} />
                </Pressable>
                <Text style={styles.calendarMonthTitle}>
                  {format(calendarMonth, 'MMMM yyyy')}
                </Text>
                <Pressable
                  onPress={() => setCalendarMonth((m) => addMonths(m, 1))}
                  style={styles.calendarNavBtn}
                >
                  <ChevronRight size={18} color={Colors.text.primary} />
                </Pressable>
              </View>

              <View style={styles.weekdayRow}>
                {WEEKDAYS.map((day) => (
                  <Text key={day} style={styles.weekdayText}>
                    {day}
                  </Text>
                ))}
              </View>

              <View style={styles.daysGrid}>
                {calendarDays.leadingEmpty.map((emptyIdx) => (
                  <View key={`empty-${emptyIdx}`} style={styles.dayCell} />
                ))}

                {calendarDays.days.map((day) => {
                  const isSelected = isSameDay(day, selectedDate);
                  return (
                    <Pressable
                      key={day.toISOString()}
                      onPress={() => {
                        setSelectedDate(day);
                        setShowCalendar(false);
                      }}
                      style={styles.dayCell}
                    >
                      <View
                        style={[
                          styles.dayCircle,
                          isSelected && styles.dayCircleSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayText,
                            TabularNums,
                            isSelected && styles.dayTextSelected,
                          ]}
                        >
                          {format(day, 'd')}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {/* Plain Categories (no icon, no color) */}
          <View style={styles.categoryRow}>
            {txCategories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setSelectedCategoryId(cat.id)}
                  style={[
                    styles.categoryChip,
                    isSelected && styles.categoryChipActive,
                  ]}
                >
                  <Text style={styles.categoryLabel}>{cat.name}</Text>
                </Pressable>
              );
            })}
          </View>

          <DashedChip
            label="+ Add new category"
            onPress={() => router.push('/modals/add-category')}
          />

          {editingTx && (
            <Pressable
              onPress={handleDelete}
              style={({ pressed }) => [styles.deleteBtn, pressed && styles.deleteBtnPressed]}
            >
              <Trash2 size={18} color={Colors.status.expense} strokeWidth={2} />
              <Text style={styles.deleteBtnText}>Delete Transaction</Text>
            </Pressable>
          )}
        </ScrollView>
      </View>

      <AppDialog
        visible={showDeleteConfirm}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction?"
        onClose={() => setShowDeleteConfirm(false)}
        actions={[
          {
            label: 'Delete',
            variant: 'destructive',
            onPress: async () => {
              if (!editingTx) return;
              setShowDeleteConfirm(false);
              await deleteTransaction(editingTx.id);
              router.back();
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
  headerWrapper: {
    zIndex: 20,
  },
  sheetBody: {
    flex: 1,
    position: 'relative',
  },
  typeOverlayBackdrop: {
    ...StyleSheet.absoluteFill,
    zIndex: 40,
  },
  typeDropdownCard: {
    position: 'absolute',
    top: 2,
    alignSelf: 'center',
    width: 190,
    backgroundColor: '#1C1C1E',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2E2E32',
    overflow: 'hidden',
    zIndex: 50,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 10,
  },
  typeSwitcherPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minWidth: 136,
    backgroundColor: Colors.bg.surfaceElevated,
    borderRadius: Radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  typeSwitcherText: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.lg,
  },
  amountBlock: {
    alignItems: 'center',
    marginTop: Spacing.sm,
    width: '100%',
  },
  amountInput: {
    color: Colors.text.primary,
    fontSize: 54,
    fontWeight: '600',
    minWidth: 120,
    padding: 0,
  },
  noteInput: {
    color: Colors.text.primary,
    fontSize: 18,
    marginTop: Spacing.md,
    width: '85%',
    paddingVertical: 4,
  },
  accountSection: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  pillSelectorCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.bg.surfaceElevated,
    borderRadius: Radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  miniCardSwatch: {
    width: 24,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  accountDropdownCard: {
    width: '100%',
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    overflow: 'hidden',
  },
  pillSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.bg.surfaceElevated,
    borderRadius: Radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pillText: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  calendarCard: {
    width: '100%',
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  calendarNavBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarMonthTitle: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  weekdayRow: {
    flexDirection: 'row',
  },
  weekdayText: {
    width: '14.28%',
    textAlign: 'center',
    color: Colors.text.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleSelected: {
    backgroundColor: '#FFFFFF',
  },
  dayText: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  dayTextSelected: {
    color: '#000000',
    fontWeight: '700',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  categoryChip: {
    backgroundColor: Colors.bg.surfaceElevated,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    borderColor: 'transparent',
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  categoryChipActive: {
    borderColor: '#FFFFFF',
    backgroundColor: Colors.bg.surfacePressed,
  },
  categoryLabel: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  dropdownDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#2E2E32',
    marginHorizontal: 14,
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  dropdownRowPressed: {
    backgroundColor: '#2A2A2E',
  },
  dropdownRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dropdownRowText: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  accountRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  accountVisual: {
    width: 44,
    height: 30,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    padding: 4,
  },
  accountVisualCode: {
    color: Colors.text.primary,
    fontSize: 8,
    fontWeight: '700',
  },
  accountName: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  accountBalance: {
    color: Colors.text.secondary,
    fontSize: 13,
    marginTop: 2,
  },
  deleteBtn: {
    width: '100%',
    height: 50,
    borderRadius: Radius.pill,
    backgroundColor: '#231416',
    borderWidth: 1,
    borderColor: '#3F1D20',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.sm,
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
