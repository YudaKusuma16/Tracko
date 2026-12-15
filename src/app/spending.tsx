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
import React, { useMemo } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FloatingDock } from '@/components/FloatingDock';
import { WavyBackground } from '@/components/WavyBackground';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Colors, Radius, Spacing, TabularNums } from '@/theme/tokens';
import {
  calculateSpendingSummary,
  formatCurrency,
  getDayGroupLabel,
} from '@/utils/finance';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// 0 = empty, 1 = low, 2 = medium, 3 = high, 4 = today (dot)
const HEATMAP_MONTHS = [
  {
    label: 'OCT',
    cols: [
      [0, 0, 0, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 0],
    ],
  },
  {
    label: 'NOV',
    cols: [
      [0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 0],
    ],
  },
  {
    label: 'DEC',
    cols: [
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 3, 2, 4, 1, 1],
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
    ],
  },
];

export default function SpendingScreen() {
  const insets = useSafeAreaInsets();
  const transactions = useFinanceStore((s) => s.transactions);
  const accounts = useFinanceStore((s) => s.accounts);
  const categories = useFinanceStore((s) => s.categories);

  const accountMap = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const summary = useMemo(() => calculateSpendingSummary(transactions), [transactions]);

  const groupedTransactions = useMemo(() => {
    const groups = new Map<string, typeof transactions>();
    for (const tx of transactions) {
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
  }, [transactions]);

  const elapsedDays = Math.max(new Date().getDate(), 1);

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
              onPress={() => Alert.alert('Period', 'Month selector coming soon.')}
              style={styles.periodBtn}
            >
              <Text style={styles.periodTitle}>Dec 2026</Text>
              <View style={styles.periodSubRow}>
                <Text style={styles.periodSub}>All</Text>
                <ChevronDown size={12} color={Colors.text.secondary} />
              </View>
            </Pressable>

            <View style={styles.pillDivider} />

            <Pressable style={styles.pillIconBtn}>
              <ListFilter size={18} color={Colors.text.primary} strokeWidth={2} />
            </Pressable>

            <Pressable style={styles.pillIconBtn}>
              <PieChart size={18} color={Colors.text.primary} strokeWidth={2} />
            </Pressable>
          </View>
        </View>

        {/* Activity Heatmap */}
        <View style={styles.heatmapSection}>
          <View style={styles.heatmapMonthsRow}>
            {HEATMAP_MONTHS.map((month) => (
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
                            cell === 0 && styles.heatCellEmpty,
                            cell === 1 && styles.heatCellFilled,
                            cell === 2 && styles.heatCellMedium,
                            cell === 3 && styles.heatCellHigh,
                            cell === 4 && styles.heatCellToday,
                          ]}
                        >
                          {cell === 4 && <View style={styles.todayDot} />}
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

        {/* Grouped Transaction List */}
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
                      <Pressable style={styles.txRow}>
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
      </ScrollView>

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
    padding: 6,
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
  heatCellMedium: {
    backgroundColor: '#71717A',
  },
  heatCellHigh: {
    backgroundColor: '#D4D4D8',
  },
  heatCellToday: {
    backgroundColor: '#3F3F46',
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
