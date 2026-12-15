import {
  buildHeatmapMonths,
  calculateAccountBalance,
  calculateCategoryBreakdown,
  calculateSpendingSummary,
  formatCurrency,
  getDaysLeftLabel,
} from '../finance';

describe('formatCurrency', () => {
  it('formats IDR without decimals', () => {
    expect(formatCurrency(20000, 'IDR')).toBe('Rp20,000');
    expect(formatCurrency(-20000, 'IDR')).toBe('-Rp20,000');
  });

  it('formats GBP and supports explicit negative sign', () => {
    expect(formatCurrency(0, 'GBP')).toBe('£0');
    expect(formatCurrency(25000, 'IDR', { sign: 'negative' })).toBe('-Rp25,000');
  });
});

describe('calculateAccountBalance', () => {
  it('ignores pending transactions and accounts for admin fees and transfers', () => {
    const balance = calculateAccountBalance(100000, 'acc-1', [
      {
        type: 'expense',
        amount: 20000,
        adminFee: 2500,
        accountId: 'acc-1',
        transferToAccountId: null,
        isPending: 0,
      },
      {
        type: 'expense',
        amount: 50000,
        adminFee: 0,
        accountId: 'acc-1',
        transferToAccountId: null,
        isPending: 1,
      },
      {
        type: 'income',
        amount: 10000,
        adminFee: 0,
        accountId: 'acc-1',
        transferToAccountId: null,
        isPending: 0,
      },
      {
        type: 'transfer',
        amount: 15000,
        adminFee: 0,
        accountId: 'acc-2',
        transferToAccountId: 'acc-1',
        isPending: 0,
      },
    ]);

    expect(balance).toBe(102500);
  });
});

describe('calculateSpendingSummary', () => {
  it('excludes pending and excludeFromReports transactions', () => {
    const now = new Date('2026-12-11T10:00:00Z');
    const summary = calculateSpendingSummary(
      [
        {
          type: 'expense',
          amount: 22000,
          transactionDate: now.getTime(),
          isPending: 0,
          excludeFromReports: 0,
        },
        {
          type: 'expense',
          amount: 99000,
          transactionDate: now.getTime(),
          isPending: 1,
          excludeFromReports: 0,
        },
        {
          type: 'expense',
          amount: 50000,
          transactionDate: now.getTime(),
          isPending: 0,
          excludeFromReports: 1,
        },
        {
          type: 'income',
          amount: 100000,
          transactionDate: now.getTime(),
          isPending: 0,
          excludeFromReports: 0,
        },
      ],
      now
    );

    expect(summary.totalExpenses).toBe(22000);
    expect(summary.totalIncome).toBe(100000);
    expect(summary.expenseCount).toBe(1);
    expect(summary.incomeCount).toBe(1);
    expect(summary.todayCount).toBe(2);
    expect(summary.dailyAverage).toBe(2000);
  });
});

describe('getDaysLeftLabel', () => {
  it('formats days left accurately', () => {
    const ref = new Date('2026-12-11T00:00:00');
    expect(getDaysLeftLabel(new Date('2027-01-01T00:00:00'), ref)).toBe('21 days left');
    expect(getDaysLeftLabel(new Date('2026-12-12T00:00:00'), ref)).toBe('1 day left');
    expect(getDaysLeftLabel(new Date('2026-12-11T00:00:00'), ref)).toBe('Due today');
  });
});

describe('buildHeatmapMonths', () => {
  it('builds 3 months of 7-day columns with intensity levels', () => {
    const ref = new Date('2026-12-15T12:00:00');
    const months = buildHeatmapMonths(
      [
        {
          type: 'expense',
          amount: 50000,
          transactionDate: new Date('2026-12-10T12:00:00').getTime(),
          isPending: 0,
          excludeFromReports: 0,
        },
      ],
      ref,
      3
    );

    expect(months).toHaveLength(3);
    expect(months.map((m) => m.label)).toEqual(['OCT', 'NOV', 'DEC']);
    expect(months[2].cols.every((col) => col.length === 7)).toBe(true);
  });
});

describe('calculateCategoryBreakdown', () => {
  it('aggregates expenses by category sorted descending', () => {
    const breakdown = calculateCategoryBreakdown(
      [
        { type: 'expense', amount: 75000, categoryId: 'c1', isPending: 0, excludeFromReports: 0 },
        { type: 'expense', amount: 25000, categoryId: 'c2', isPending: 0, excludeFromReports: 0 },
        { type: 'income', amount: 500000, categoryId: 'c3', isPending: 0, excludeFromReports: 0 },
      ],
      [
        { id: 'c1', name: 'Makan' },
        { id: 'c2', name: 'Bank' },
      ]
    );

    expect(breakdown).toEqual([
      { categoryId: 'c1', name: 'Makan', total: 75000, percentage: 75 },
      { categoryId: 'c2', name: 'Bank', total: 25000, percentage: 25 },
    ]);
  });
});
