import { differenceInCalendarDays, format, isToday, isYesterday, startOfDay } from 'date-fns';

import type { BillRow, TransactionRow } from '@/db/schema';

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
