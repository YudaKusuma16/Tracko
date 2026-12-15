import { endOfMonth, format, isSameMonth, startOfMonth } from 'date-fns';
import { useRouter } from 'expo-router';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Landmark,
  ListFilter,
  PieChart,
  Utensils,
  Wallet,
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
  buildHeatmapMonths,
  calculateCategoryBreakdown,
  calculateSpendingSummary,
  formatCurrency,
  getDayGroupLabel,
  getRecentMonths,
} from '@/utils/finance';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

type SpendingFilter = 'All' | 'Expense' | 'Income';

export default function SpendingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const transactions = useFinanceStore((s) => s.transactions);
  const accounts = useFinanceStore((s) => s.accounts);
  const categories = useFinanceStore((s) => s.categories);

  const [selectedMonth, setSelectedMonth] = useState<Date>(() => startOfMonth(new Date()));
  const [filterMode, setFilterMode] = useState<SpendingFilter>('All');
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [pickerMode, setPickerMode] = useState<'none' | 'month' | 'filter'>('none');

  const recentMonths = useMemo(() => getRecentMonths(6), []);
  const accountMap = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const monthTransactions = useMemo(() => {
    const startMs = startOfMonth(selectedMonth).getTime();
    const endMs = endOfMonth(selectedMonth).getTime();
    return transactions.filter((tx) => {
      if (tx.transactionDate < startMs || tx.transactionDate > endMs) return false;
      if (filterMode === 'Expense' && tx.type !== 'expense') return false;
      if (filterMode === 'Income' && tx.type !== 'income') return false;
      return true;
    });
  }, [transactions, selectedMonth, filterMode]);

  const heatmapMonths = useMemo(
    () => buildHeatmapMonths(transactions, selectedMonth, 3),
    [transactions, selectedMonth]
  );

  const summary = useMemo(() => {
    const refDate = isSameMonth(selectedMonth, new Date())
      ? new Date()
      : endOfMonth(selectedMonth);
    return calculateSpendingSummary(monthTransactions, refDate);
  }, [monthTransactions, selectedMonth]);

  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(monthTransactions, categories),
    [monthTransactions, categories]
  );

  const groupedTransactions = useMemo(() => {
    const groups = new Map<string, typeof monthTransactions>();
    for (const tx of monthTransactions) {
      const label = getDayGroupLabel(tx.transactionDate);
      const list = groups.get(label) ?? [];
      list.push(tx);
      groups.set(label, list);
    }
    return Array.from(groups.entries()).map(([dateLabel, items]) => ({
      dateLabel,
      countLabel: `-${items.length}`,
      items,
    }));
  }, [monthTransactions]);

  const elapsedDays = isSameMonth(selectedMonth, new Date())
    ? Math.max(new Date().getDate(), 1)
    : endOfMonth(selectedMonth).getDate();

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
          <Text style={styles.pageTitle}>Spending</Text>

          <View style={styles.headerPill}>
            <Pressable
              onPress={() => setPickerMode('month')}
              style={styles.periodBtn}
            >
              <Text style={styles.periodTitle}>{format(selectedMonth, 'MMM yyyy')}</Text>
              <View style={styles.periodSubRow}>
                <Text style={styles.periodSub}>{filterMode}</Text>
                <ChevronDown size={12} color={Colors.text.secondary} />
              </View>
            </Pressable>

            <View style={styles.pillDivider} />

            <Pressable
              onPress={() => setPickerMode('filter')}
              style={[
                styles.pillIconBtn,
                filterMode !== 'All' && styles.pillIconActive,
              ]}
            >
              <ListFilter size={18} color={Colors.text.primary} strokeWidth={2} />
            </Pressable>

            <Pressable
              onPress={() => setShowBreakdown((prev) => !prev)}
              style={[
                styles.pillIconBtn,
                showBreakdown && styles.pillIconActive,
              ]}
            >
              <PieChart size={18} color={Colors.text.primary} strokeWidth={2} />
            </Pressable>
          </View>
        </View>

        {/* Dynamic Activity Heatmap */}
        <View style={styles.heatmapSection}>
          <View style={styles.heatmapMonthsRow}>
            {heatmapMonths.map((month) => (
              <View key={month.label} style={styles.monthBlock}>
                <Text style={styles.monthLabel}>{month.label}</Text>
                <View style={styles.monthCols}>
                  {month.cols.map((col, colIdx) => (
                    <View key={colIdx} style={styles.dayCol}>
                      {col.map((cell, rowIdx) => (
                        <View
                          key={rowIdx}
                          style={[
                            styles.heatCell,
                            cell.level === 0 && styles.heatCellEmpty,
                            cell.level === 1 && styles.heatCellFilled,
                            cell.level === 2 && styles.heatCellLow,
                            cell.level === 3 && styles.heatCellMedium,
                            cell.level === 4 && styles.heatCellHigh,
                          ]}
                        >
                          {cell.isToday && <View style={styles.todayDot} />}
                        </View>
                      ))}
                    </View>
                  ))}
                </View>
              </View>
            ))}

            <View style={styles.dayLabelsCol}>
              <Text style={styles.monthLabel}> </Text>
              <View style={styles.dayLabelsStack}>
                {DAY_LABELS.map((d) => (
                  <Text key={d} style={styles.dayLabelText}>
                    {d}
                  </Text>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHalf}>
            <View style={styles.summaryLabelRow}>
              <ArrowUp size={14} color={Colors.text.secondary} />
              <Text style={styles.summaryLabel}>Total expenses</Text>
            </View>
            <Text style={[styles.summaryValue, TabularNums]}>{summary.expenseCount}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryHalf}>
            <View style={styles.summaryLabelRow}>
              <ArrowDown size={14} color={Colors.text.secondary} />
              <Text style={styles.summaryLabel}>Total income</Text>
            </View>
            <Text style={[styles.summaryValue, TabularNums]}>{summary.incomeCount}</Text>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryHalf}>
            <Text style={styles.summaryLabel}>Today</Text>
            <Text style={[styles.summaryValue, TabularNums]}>{summary.todayCount}</Text>
            <Text style={styles.summarySub}>
              {summary.todayCount === 1 ? '1 transaction' : `${summary.todayCount} transactions`}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryHalf}>
            <Text style={styles.summaryLabel}>Daily average</Text>
            <Text style={[styles.summaryValue, TabularNums]}>
              {formatCurrency(summary.dailyAverage, 'IDR')}
            </Text>
            <Text style={styles.summarySub}>over {elapsedDays} days</Text>
          </View>
        </View>

        {/* Category Breakdown Card (toggled by PieChart icon) */}
        {showBreakdown && (
          <View style={styles.breakdownCard}>
            <Text style={styles.breakdownTitle}>Category Breakdown</Text>
            {categoryBreakdown.length === 0 ? (
              <Text style={styles.emptyText}>No expenses recorded for this period.</Text>
            ) : (
              categoryBreakdown.map((item) => (
                <View key={item.categoryId} style={styles.breakdownRow}>
                  <View style={styles.breakdownTop}>
                    <Text style={styles.breakdownName}>{item.name}</Text>
                    <Text style={[styles.breakdownAmount, TabularNums]}>
                      {formatCurrency(item.total, 'IDR')} ({item.percentage}%)
                    </Text>
                  </View>
                  <View style={styles.breakdownTrack}>
                    <View
                      style={[
                        styles.breakdownFill,
                        { width: `${Math.max(item.percentage, 4)}%` },
                      ]}
                    />
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* Grouped Transaction List */}
        {groupedTransactions.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No transactions in {format(selectedMonth, 'MMMM yyyy')}.</Text>
          </View>
        ) : (
          <View style={styles.groupsStack}>
            {groupedTransactions.map((group) => (
              <View key={group.dateLabel} style={styles.groupBlock}>
                <View style={styles.groupHeader}>
                  <Text style={styles.groupDate}>{group.dateLabel}</Text>
                  <Text style={[styles.groupCount, TabularNums]}>{group.countLabel}</Text>
                </View>

                <View style={styles.groupCard}>
                  {group.items.map((item, idx) => {
                    const acc = accountMap.get(item.accountId);
                    const cat = item.categoryId ? categoryMap.get(item.categoryId) : undefined;
                    const accountLabel = acc ? `${acc.bankName} ${acc.productName}` : 'Account';
                    const isBank = cat?.iconName === 'Landmark';
                    const isIncome = item.type === 'income';
                    const displayTitle = item.title?.trim() || cat?.name || 'Transaction';

                    return (
                      <View key={item.id}>
                        {idx > 0 && <View style={styles.rowDivider} />}
                        <Pressable
                          onPress={() =>
                            router.push({
                              pathname: '/modals/add-transaction',
                              params: { id: item.id },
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
                            <Text style={styles.txAccount}>
                              {accountLabel}
                              {item.isPending === 1 ? ' · Pending' : ''}
                            </Text>
                          </View>

                          <View style={styles.txRight}>
                            <Text
                              style={[
                                styles.txAmount,
                                isIncome && styles.txAmountIncome,
                                TabularNums,
                              ]}
                            >
                              {formatCurrency(item.amount, item.currency, {
                                sign: isIncome ? 'positive' : 'negative',
                              })}
                            </Text>
                            <Text style={[styles.txCount, TabularNums]}>1</Text>
                          </View>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <AppDialog
        visible={pickerMode === 'month'}
        title="Select Month"
        onClose={() => setPickerMode('none')}
        actions={[
          ...recentMonths.map((monthDate) => ({
            label: format(monthDate, 'MMMM yyyy'),
            variant: isSameMonth(monthDate, selectedMonth)
              ? ('default' as const)
              : ('cancel' as const),
            onPress: () => {
              setSelectedMonth(monthDate);
              setPickerMode('none');
            },
          })),
        ]}
      />

      <AppDialog
        visible={pickerMode === 'filter'}
        title="Filter Transactions"
        onClose={() => setPickerMode('none')}
        actions={(['All', 'Expense', 'Income'] as const).map((mode) => ({
          label: mode === 'All' ? 'All Transactions' : `${mode} Only`,
          variant: filterMode === mode ? ('default' as const) : ('cancel' as const),
          onPress: () => {
            setFilterMode(mode);
            setPickerMode('none');
          },
        }))}
      />

      <FloatingDock activeTab="spending" />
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
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
  },
  periodBtn: {
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  periodTitle: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  periodSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  periodSub: {
    color: Colors.text.secondary,
    fontSize: 12,
  },
  pillDivider: {
    width: 1,
    height: 22,
    backgroundColor: Colors.border.subtle,
  },
  pillIconBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillIconActive: {
    backgroundColor: '#2A2A2E',
  },
  heatmapSection: {
    marginBottom: Spacing.xl,
  },
  heatmapMonthsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  monthBlock: {
    gap: 6,
  },
  monthLabel: {
    color: Colors.text.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  monthCols: {
    flexDirection: 'row',
    gap: 4,
  },
  dayCol: {
    gap: 4,
  },
  heatCell: {
    width: 14,
    height: 14,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heatCellEmpty: {
    borderWidth: 1,
    borderColor: '#262629',
    backgroundColor: 'transparent',
  },
  heatCellFilled: {
    backgroundColor: '#202024',
  },
  heatCellLow: {
    backgroundColor: '#3F3F46',
  },
  heatCellMedium: {
    backgroundColor: '#71717A',
  },
  heatCellHigh: {
    backgroundColor: '#D4D4D8',
  },
  todayDot: {
    width: 5,
    height: 5,
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
  },
  dayLabelsCol: {
    gap: 6,
    paddingLeft: 4,
  },
  dayLabelsStack: {
    gap: 4,
  },
  dayLabelText: {
    color: Colors.text.secondary,
    fontSize: 11,
    height: 14,
    lineHeight: 14,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.md,
  },
  summaryHalf: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  summaryDivider: {
    width: 1,
    height: 44,
    backgroundColor: Colors.border.subtle,
  },
  summaryLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  summaryLabel: {
    color: Colors.text.secondary,
    fontSize: 13,
  },
  summaryValue: {
    color: Colors.text.primary,
    fontSize: 22,
    fontWeight: '700',
  },
  summarySub: {
    color: Colors.text.muted,
    fontSize: 12,
  },
  breakdownCard: {
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  breakdownTitle: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  breakdownRow: {
    gap: 6,
  },
  breakdownTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownName: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  breakdownAmount: {
    color: Colors.text.secondary,
    fontSize: 13,
  },
  breakdownTrack: {
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: '#242428',
    overflow: 'hidden',
  },
  breakdownFill: {
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: '#D4D4D8',
  },
  emptyCard: {
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    color: Colors.text.secondary,
    fontSize: 14,
  },
  groupsStack: {
    marginTop: Spacing.sm,
    gap: Spacing.lg,
  },
  groupBlock: {
    gap: Spacing.sm,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  groupDate: {
    color: Colors.text.secondary,
    fontSize: 15,
    fontWeight: '500',
  },
  groupCount: {
    color: Colors.text.secondary,
    fontSize: 15,
    fontWeight: '500',
  },
  groupCard: {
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
  txAccount: {
    color: Colors.text.secondary,
    fontSize: 13,
  },
  txRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  txAmount: {
    color: Colors.status.expense,
    fontSize: 16,
    fontWeight: '600',
  },
  txAmountIncome: {
    color: Colors.status.income,
  },
  txCount: {
    color: Colors.text.secondary,
    fontSize: 13,
  },
});
