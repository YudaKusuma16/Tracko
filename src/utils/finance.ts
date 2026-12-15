import {
  addMonths,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  isToday,
  isYesterday,
  startOfDay,
  startOfMonth,
  subMonths,
} from 'date-fns';

import type { BillRow, CategoryRow, TransactionRow } from '@/db/schema';

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}-${Date.now()}-${rand}`;
}

export function getCurrencySymbol(currency: string): string {
  switch (currency.toUpperCase()) {
    case 'IDR':
      return 'Rp';
    case 'GBP':
      return '£';
    case 'USD':
      return '$';
    case 'EUR':
      return '€';
    default:
      return currency;
  }
}

export function formatCurrency(
  amount: number,
  currency: string = 'IDR',
  options?: { sign?: 'auto' | 'negative' | 'positive' | 'none' }
): string {
  const abs = Math.abs(amount);
  const symbol = getCurrencySymbol(currency);
  const formattedNumber = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: currency === 'IDR' ? 0 : 2,
  }).format(abs);

  const signMode = options?.sign ?? 'auto';
  let prefix = '';
  if (signMode === 'negative' || (signMode === 'auto' && amount < 0)) {
    prefix = '-';
  } else if (signMode === 'positive' || (signMode === 'auto' && amount > 0 && options?.sign === 'positive')) {
    prefix = '+';
  }

  return `${prefix}${symbol}${formattedNumber}`;
}

export function calculateAccountBalance(
  initialBalance: number,
  accountId: string,
  transactions: Pick<
    TransactionRow,
    'type' | 'amount' | 'adminFee' | 'accountId' | 'transferToAccountId' | 'isPending'
  >[]
): number {
  return transactions.reduce((balance, tx) => {
    if (tx.isPending === 1) {
      return balance;
    }

    if (tx.type === 'income' && tx.accountId === accountId) {
      return balance + tx.amount;
    }

    if (tx.type === 'expense' && tx.accountId === accountId) {
      return balance - tx.amount - (tx.adminFee ?? 0);
    }

    if (tx.type === 'transfer') {
      let next = balance;
      if (tx.accountId === accountId) {
        next -= tx.amount + (tx.adminFee ?? 0);
      }
      if (tx.transferToAccountId === accountId) {
        next += tx.amount;
      }
      return next;
    }

    return balance;
  }, initialBalance);
}

export interface SpendingSummary {
  totalExpenses: number;
  totalIncome: number;
  expenseCount: number;
  incomeCount: number;
  todayCount: number;
  dailyAverage: number;
}

export function calculateSpendingSummary(
  transactions: Pick<
    TransactionRow,
    'type' | 'amount' | 'transactionDate' | 'isPending' | 'excludeFromReports'
  >[],
  referenceDate: Date = new Date()
): SpendingSummary {
  const refStart = startOfDay(referenceDate).getTime();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const elapsedDays = Math.max(referenceDate.getDate(), 1);

  let totalExpenses = 0;
  let totalIncome = 0;
  let expenseCount = 0;
  let incomeCount = 0;
  let todayCount = 0;

  for (const tx of transactions) {
    if (tx.isPending === 1 || tx.excludeFromReports === 1) {
      continue;
    }

    if (tx.type === 'expense') {
      totalExpenses += tx.amount;
      expenseCount += 1;
    } else if (tx.type === 'income') {
      totalIncome += tx.amount;
      incomeCount += 1;
    }

    if (tx.transactionDate >= refStart && tx.transactionDate < refStart + oneDayMs) {
      todayCount += 1;
    }
  }

  return {
    totalExpenses,
    totalIncome,
    expenseCount,
    incomeCount,
    todayCount,
    dailyAverage: Math.round(totalExpenses / elapsedDays),
  };
}

export function getDayGroupLabel(timestampMs: number): string {
  const date = new Date(timestampMs);
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'EEE, MMM d');
}

export function getNextBillDueDate(
  bill: Pick<BillRow, 'dueDay' | 'startDate'>,
  referenceDate: Date = new Date()
): Date {
  const today = startOfDay(referenceDate);
  const start = startOfDay(new Date(bill.startDate));
  const baseDate = start > today ? start : today;
  const dueDay = bill.dueDay ?? baseDate.getDate();

  const candidate = new Date(baseDate.getFullYear(), baseDate.getMonth(), dueDay);
  if (candidate < baseDate) {
    candidate.setMonth(candidate.getMonth() + 1);
  }
  return candidate;
}

export function getDaysLeftLabel(dueDate: Date, referenceDate: Date = new Date()): string {
  const diff = differenceInCalendarDays(startOfDay(dueDate), startOfDay(referenceDate));
  if (diff <= 0) return 'Due today';
  if (diff === 1) return '1 day left';
  return `${diff} days left`;
}

export interface HeatmapCell {
  level: 0 | 1 | 2 | 3 | 4; // 0 = out-of-month, 1 = no spend, 2 = low, 3 = med, 4 = high
  isToday: boolean;
}

export interface HeatmapMonth {
  label: string;
  cols: HeatmapCell[][];
}

export function buildHeatmapMonths(
  transactions: Pick<
    TransactionRow,
    'type' | 'amount' | 'transactionDate' | 'isPending' | 'excludeFromReports'
  >[],
  referenceDate: Date = new Date(),
  monthCount: number = 3
): HeatmapMonth[] {
  const dailyTotals = new Map<string, number>();
  let maxDaily = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense' || tx.isPending === 1 || tx.excludeFromReports === 1) {
      continue;
    }
    const key = format(new Date(tx.transactionDate), 'yyyy-MM-dd');
    const next = (dailyTotals.get(key) ?? 0) + tx.amount;
    dailyTotals.set(key, next);
    if (next > maxDaily) maxDaily = next;
  }

  const today = new Date();
  const months: HeatmapMonth[] = [];

  for (let i = monthCount - 1; i >= 0; i--) {
    const monthDate = subMonths(startOfMonth(referenceDate), i);
    const start = startOfMonth(monthDate);
    const end = endOfMonth(monthDate);
    const days = eachDayOfInterval({ start, end });
    const leadingEmpty = (getDay(start) + 6) % 7;

    const flatCells: HeatmapCell[] = [];
    for (let e = 0; e < leadingEmpty; e++) {
      flatCells.push({ level: 0, isToday: false });
    }

    for (const day of days) {
      const key = format(day, 'yyyy-MM-dd');
      const total = dailyTotals.get(key) ?? 0;
      let level: 1 | 2 | 3 | 4 = 1;
      if (total > 0 && maxDaily > 0) {
        const ratio = total / maxDaily;
        level = ratio >= 0.66 ? 4 : ratio >= 0.33 ? 3 : 2;
      }
      flatCells.push({
        level,
        isToday: isSameDay(day, today),
      });
    }

    while (flatCells.length % 7 !== 0) {
      flatCells.push({ level: 0, isToday: false });
    }

    const cols: HeatmapCell[][] = [];
    for (let c = 0; c < flatCells.length; c += 7) {
      cols.push(flatCells.slice(c, c + 7));
    }

    months.push({
      label: format(monthDate, 'MMM').toUpperCase(),
      cols,
    });
  }

  return months;
}

export interface CategoryBreakdownItem {
  categoryId: string;
  name: string;
  total: number;
  percentage: number;
}

export function calculateCategoryBreakdown(
  transactions: Pick<
    TransactionRow,
    'type' | 'amount' | 'categoryId' | 'isPending' | 'excludeFromReports'
  >[],
  categories: Pick<CategoryRow, 'id' | 'name'>[]
): CategoryBreakdownItem[] {
  const catNames = new Map(categories.map((c) => [c.id, c.name]));
  const totals = new Map<string, number>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense' || tx.isPending === 1 || tx.excludeFromReports === 1) {
      continue;
    }
    const catId = tx.categoryId ?? 'uncategorized';
    totals.set(catId, (totals.get(catId) ?? 0) + tx.amount);
    grandTotal += tx.amount;
  }

  if (grandTotal === 0) return [];

  return Array.from(totals.entries())
    .map(([categoryId, total]) => ({
      categoryId,
      name: catNames.get(categoryId) ?? 'Other',
      total,
      percentage: Math.round((total / grandTotal) * 100),
    }))
    .sort((a, b) => b.total - a.total);
}

export function getRecentMonths(count: number = 6, baseDate: Date = new Date()): Date[] {
  return Array.from({ length: count }, (_, i) =>
    subMonths(startOfMonth(baseDate), i)
  );
}

export function getUpcomingMonths(count: number = 6, baseDate: Date = new Date()): Date[] {
  return Array.from({ length: count }, (_, i) =>
    addMonths(startOfMonth(baseDate), i)
  );
}
