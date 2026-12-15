import { format, isSameMonth, startOfMonth } from 'date-fns';
import { useRouter } from 'expo-router';
import {
  ArrowUpDown,
  Calendar,
  ChevronDown,
  Eye,
  EyeOff,
  Layers,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppDialog } from '@/components/AppDialog';
import { FloatingDock } from '@/components/FloatingDock';
import { WavyBackground } from '@/components/WavyBackground';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Colors, Radius, Spacing, TabularNums } from '@/theme/tokens';
import {
  formatCurrency,
  getDaysLeftLabel,
  getNextBillDueDate,
  getUpcomingMonths,
} from '@/utils/finance';

export default function BillsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bills = useFinanceStore((s) => s.bills);
  const billPayments = useFinanceStore((s) => s.billPayments);
  const accounts = useFinanceStore((s) => s.accounts);
  const categories = useFinanceStore((s) => s.categories);
  const hideAmounts = useFinanceStore((s) => s.hideBillAmounts);
  const toggleHideAmounts = useFinanceStore((s) => s.toggleHideBillAmounts);
  const toggleBillPaid = useFinanceStore((s) => s.toggleBillPaid);

  const [selectedMonth, setSelectedMonth] = useState<Date>(() => startOfMonth(new Date()));
  const [sortBy, setSortBy] = useState<'dueDate' | 'amount'>('dueDate');
  const [showMonthPicker, setShowMonthPicker] = useState(false);

  const upcomingMonths = useMemo(() => getUpcomingMonths(6), []);
  const accountMap = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const currentPeriodKey = format(selectedMonth, 'yyyy-MM');

  const { totalAmount, paidAmount, leftToPay, billItems } = useMemo(() => {
    const mapped = bills.map((bill) => {
      const dueDate = getNextBillDueDate(bill, selectedMonth);
      const periodKey = format(dueDate, 'yyyy-MM');
      const payment = billPayments.find(
        (p) => p.billId === bill.id && p.periodKey === periodKey
      );
      const isPaid = payment?.status === 'paid';

      const acc = bill.paymentAccountId ? accountMap.get(bill.paymentAccountId) : undefined;
      const cat = bill.categoryId ? categoryMap.get(bill.categoryId) : undefined;
      const isTech = cat?.name === 'Tech' || cat?.name === 'Household';

      return {
        bill,
        dueDate,
        periodKey,
        isPaid,
        monthLabel: format(dueDate, 'MMM').toUpperCase(),
        dayLabel: format(dueDate, 'd'),
        subtitle: [cat?.name, acc ? `${acc.bankName} ${acc.productName}` : undefined]
          .filter(Boolean)
          .join(' · '),
        daysLeft: isPaid ? 'Paid' : getDaysLeftLabel(dueDate),
        badgeBg: isTech ? '#132033' : '#2B1B12',
        badgeAccent: isTech ? '#3B82F6' : '#EA580C',
      };
    });

    const items = [...mapped].sort((a, b) =>
      sortBy === 'amount'
        ? b.bill.amount - a.bill.amount
        : a.dueDate.getTime() - b.dueDate.getTime()
    );

    const total = items.reduce(
      (sum, item) => (item.periodKey === currentPeriodKey ? sum + item.bill.amount : sum),
      0
    );
    const paid = items.reduce(
      (sum, item) =>
        item.periodKey === currentPeriodKey && item.isPaid ? sum + item.bill.amount : sum,
      0
    );

    return {
      totalAmount: total,
      paidAmount: paid,
      leftToPay: Math.max(total - paid, 0),
      billItems: items,
    };
  }, [bills, billPayments, accountMap, categoryMap, currentPeriodKey, selectedMonth, sortBy]);

  return (
    <View style={styles.root}>
      <WavyBackground />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.md, paddingBottom: insets.bottom + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.pageTitle}>Bills</Text>

          <View style={styles.headerPill}>
            <Pressable
              onPress={() => setShowMonthPicker(true)}
              style={styles.periodBtn}
            >
              <Text style={styles.periodTitle}>{format(selectedMonth, 'MMM yyyy')}</Text>
              <View style={styles.periodSubRow}>
                <Text style={styles.periodSub}>
                  {sortBy === 'amount' ? 'By amount' : 'Monthly'}
                </Text>
                <ChevronDown size={11} color={Colors.text.secondary} />
              </View>
            </Pressable>

            <View style={styles.pillDivider} />

            <Pressable
              onPress={() =>
                setSortBy((prev) => (prev === 'dueDate' ? 'amount' : 'dueDate'))
              }
              style={[
                styles.pillIconBtn,
                sortBy === 'amount' && styles.pillIconActive,
              ]}
            >
              <ArrowUpDown size={17} color={Colors.text.primary} strokeWidth={2} />
            </Pressable>

            <Pressable style={[styles.pillIconBtn, styles.pillIconActive]}>
              <Layers size={17} color={Colors.text.primary} strokeWidth={2} />
            </Pressable>

            <Pressable style={styles.pillIconBtn}>
              <Calendar size={17} color={Colors.text.primary} strokeWidth={2} />
            </Pressable>
          </View>
        </View>

        {/* Left to pay Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTopRow}>
            <View>
              <Text style={styles.summaryLabel}>Left to pay</Text>
              <Text style={[styles.summaryHeroAmount, TabularNums]}>
                {hideAmounts ? '••••' : leftToPay === 0 ? '0' : formatCurrency(leftToPay, 'IDR')}
              </Text>
            </View>

            <Pressable
              onPress={toggleHideAmounts}
              style={({ pressed }) => [styles.eyeBtn, pressed && styles.eyeBtnPressed]}
            >
              {hideAmounts ? (
                <Eye size={18} color={Colors.text.secondary} />
              ) : (
                <EyeOff size={18} color={Colors.text.secondary} />
              )}
            </Pressable>
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.summaryStatRow}>
            <Text style={styles.summaryStatLabel}>Total</Text>
            <Text style={[styles.summaryStatValue, TabularNums]}>
              {hideAmounts ? '••••' : totalAmount === 0 ? '0' : formatCurrency(totalAmount, 'IDR')}
            </Text>
          </View>

          <View style={styles.summaryStatRow}>
            <Text style={styles.summaryStatLabel}>Paid</Text>
            <Text style={[styles.summaryStatValue, TabularNums]}>
              {hideAmounts ? '••••' : paidAmount === 0 ? '0' : formatCurrency(paidAmount, 'IDR')}
            </Text>
          </View>
        </View>

        {/* Due Other Months */}
        <Text style={styles.sectionTitle}>Due Other Months</Text>

        <View style={styles.billsGroupCard}>
          {billItems.map((item, idx) => (
            <View key={item.bill.id}>
              {idx > 0 && <View style={styles.rowDivider} />}
              <Pressable
                onPress={() => toggleBillPaid(item.bill.id, item.periodKey)}
                onLongPress={() =>
                  router.push({
                    pathname: '/modals/add-bill',
                    params: { id: item.bill.id },
                  })
                }
                style={styles.billRow}
              >
                <View style={[styles.dateBadge, { backgroundColor: item.badgeBg }]}>
                  <Text style={[styles.dateMonth, { color: item.badgeAccent }]}>
                    {item.monthLabel}
                  </Text>
                  <Text style={[styles.dateDay, TabularNums, { color: item.badgeAccent }]}>
                    {item.dayLabel}
                  </Text>
                </View>

                <View style={styles.billInfo}>
                  <Text style={styles.billTitle}>{item.bill.title}</Text>
                  <Text style={styles.billSubtitle} numberOfLines={1}>
                    {item.subtitle || 'Recurring bill'}
                  </Text>
                </View>

                <View style={styles.billRight}>
                  <Text style={[styles.billAmount, TabularNums]}>
                    {hideAmounts ? '••••' : formatCurrency(item.bill.amount, item.bill.currency)}
                  </Text>
                  <View style={[styles.daysLeftPill, item.isPaid && styles.paidPill]}>
                    <Text
                      style={[
                        styles.daysLeftText,
                        item.isPaid && styles.paidPillText,
                        TabularNums,
                      ]}
                    >
                      {item.daysLeft}
                    </Text>
                  </View>
                </View>
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>

      <AppDialog
        visible={showMonthPicker}
        title="Select Month"
        onClose={() => setShowMonthPicker(false)}
        actions={upcomingMonths.map((monthDate) => ({
          label: format(monthDate, 'MMMM yyyy'),
          variant: isSameMonth(monthDate, selectedMonth)
            ? ('default' as const)
            : ('cancel' as const),
          onPress: () => {
            setSelectedMonth(monthDate);
            setShowMonthPicker(false);
          },
        }))}
      />

      <FloatingDock activeTab="bills" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bg.canvas,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  pageTitle: {
    color: Colors.text.primary,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  headerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 6,
  },
  periodBtn: {
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  periodTitle: {
    color: Colors.text.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  periodSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  periodSub: {
    color: Colors.text.secondary,
    fontSize: 11,
  },
  pillDivider: {
    width: 1,
    height: 22,
    backgroundColor: Colors.border.subtle,
  },
  pillIconBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillIconActive: {
    backgroundColor: '#2A2A2E',
  },
  summaryCard: {
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: Spacing.xl,
    marginBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    color: Colors.text.secondary,
    fontSize: 14,
    marginBottom: 4,
  },
  summaryHeroAmount: {
    color: Colors.text.primary,
    fontSize: 36,
    fontWeight: '700',
  },
  eyeBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeBtnPressed: {
    backgroundColor: Colors.bg.surfacePressed,
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border.subtle,
  },
  summaryStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryStatLabel: {
    color: Colors.text.secondary,
    fontSize: 15,
  },
  summaryStatValue: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },
  billsGroupCard: {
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
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  dateBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateMonth: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  dateDay: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 18,
  },
  billInfo: {
    flex: 1,
    gap: 2,
  },
  billTitle: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  billSubtitle: {
    color: Colors.text.secondary,
    fontSize: 13,
  },
  billRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  billAmount: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  daysLeftPill: {
    backgroundColor: Colors.bg.surfaceElevated,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  paidPill: {
    backgroundColor: '#112A1C',
  },
  daysLeftText: {
    color: Colors.text.secondary,
    fontSize: 12,
  },
  paidPillText: {
    color: Colors.status.income,
    fontWeight: '600',
  },
});
