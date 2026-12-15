import { count } from 'drizzle-orm';

import { db } from './client';
import { accounts, bills, categories, transactions } from './schema';

export async function seedInitialData(): Promise<void> {
  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;

  const [{ value: categoryCount }] = await db.select({ value: count() }).from(categories);
  if (categoryCount === 0) {
    await db.insert(categories).values([
      {
        id: 'cat-makan',
        name: 'Makan',
        type: 'expense',
        iconName: 'Utensils',
        colorHex: '#C2591A',
        isDefault: 1,
        createdAt: now,
      },
      {
        id: 'cat-bank',
        name: 'Bank',
        type: 'expense',
        iconName: 'Landmark',
        colorHex: '#3B82F6',
        isDefault: 1,
        createdAt: now,
      },
      {
        id: 'cat-salary',
        name: 'Salary',
        type: 'income',
        iconName: 'Wallet',
        colorHex: '#4ADE80',
        isDefault: 1,
        createdAt: now,
      },
      {
        id: 'cat-household',
        name: 'Household',
        type: 'bill',
        iconName: 'Home',
        colorHex: '#2563EB',
        isDefault: 1,
        createdAt: now,
      },
      {
        id: 'cat-internet',
        name: 'Internet',
        type: 'bill',
        iconName: 'Wifi',
        colorHex: '#6366F1',
        isDefault: 1,
        createdAt: now,
      },
      {
        id: 'cat-subscriptions',
        name: 'Subscriptions',
        type: 'bill',
        iconName: 'Repeat',
        colorHex: '#EA580C',
        isDefault: 1,
        createdAt: now,
      },
      {
        id: 'cat-health',
        name: 'Health',
        type: 'bill',
        iconName: 'HeartPulse',
        colorHex: '#10B981',
        isDefault: 1,
        createdAt: now,
      },
      {
        id: 'cat-tech',
        name: 'Tech',
        type: 'bill',
        iconName: 'Cpu',
        colorHex: '#3B82F6',
        isDefault: 1,
        createdAt: now,
      },
    ]);
  }

  const [{ value: accountCount }] = await db.select({ value: count() }).from(accounts);
  if (accountCount === 0) {
    await db.insert(accounts).values([
      {
        id: 'acc-mandiri',
        bankName: 'Mandiri',
        productName: 'Gold',
        type: 'debit',
        currency: 'IDR',
        initialBalance: 2531000,
        colorTheme: 'mandiriGold',
        sortOrder: 0,
        isArchived: 0,
        createdAt: now,
      },
      {
        id: 'acc-shopeepay',
        bankName: 'ShopeePay',
        productName: 'E-wallet',
        type: 'debit',
        currency: 'IDR',
        initialBalance: 380000,
        colorTheme: 'shopeePay',
        sortOrder: 1,
        isArchived: 0,
        createdAt: now,
      },
      {
        id: 'acc-bca',
        bankName: 'BCA',
        productName: 'GPN',
        type: 'debit',
        currency: 'IDR',
        initialBalance: 8120000,
        colorTheme: 'bcaNavy',
        sortOrder: 2,
        isArchived: 0,
        createdAt: now,
      },
    ]);

    await db.insert(transactions).values([
      {
        id: 'tx-1',
        type: 'expense',
        amount: 20000,
        currency: 'IDR',
        title: 'Biaya ganti kartu',
        accountId: 'acc-mandiri',
        categoryId: 'cat-bank',
        transactionDate: now,
        isPending: 0,
        adminFee: 0,
        isReimbursed: 0,
        excludeFromReports: 0,
        createdAt: now,
      },
      {
        id: 'tx-2',
        type: 'expense',
        amount: 25000,
        currency: 'IDR',
        title: 'Makan',
        accountId: 'acc-mandiri',
        categoryId: 'cat-makan',
        transactionDate: now - oneDayMs,
        isPending: 0,
        adminFee: 0,
        isReimbursed: 0,
        excludeFromReports: 0,
        createdAt: now - oneDayMs,
      },
      {
        id: 'tx-3',
        type: 'expense',
        amount: 36000,
        currency: 'IDR',
        title: 'Makan',
        accountId: 'acc-mandiri',
        categoryId: 'cat-makan',
        transactionDate: now - 2 * oneDayMs,
        isPending: 0,
        adminFee: 0,
        isReimbursed: 0,
        excludeFromReports: 0,
        createdAt: now - 2 * oneDayMs,
      },
    ]);
  }

  const [{ value: billCount }] = await db.select({ value: count() }).from(bills);
  if (billCount === 0) {
    const nextMonthStart = new Date();
    nextMonthStart.setMonth(nextMonthStart.getMonth() + 1, 1);

    await db.insert(bills).values([
      {
        id: 'bill-spotify',
        title: 'Spotify',
        amount: 29900,
        currency: 'IDR',
        frequency: 'monthly',
        dueDay: 1,
        startDate: nextMonthStart.getTime(),
        categoryId: 'cat-subscriptions',
        paymentAccountId: 'acc-mandiri',
        isAutoDebit: 0,
        isActive: 1,
        createdAt: now,
      },
      {
        id: 'bill-admin',
        title: 'Admin',
        amount: 6000,
        currency: 'IDR',
        frequency: 'monthly',
        dueDay: 5,
        startDate: nextMonthStart.getTime(),
        categoryId: 'cat-tech',
        paymentAccountId: 'acc-mandiri',
        isAutoDebit: 0,
        isActive: 1,
        createdAt: now,
      },
    ]);
  }
}
