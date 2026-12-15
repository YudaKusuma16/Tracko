import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const accounts = sqliteTable('accounts', {
  id: text('id').primaryKey(),
  bankName: text('bank_name').notNull(),
  productName: text('product_name').notNull(),
  type: text('type').$type<'debit' | 'credit' | 'paylater' | 'loan'>().notNull(),
  currency: text('currency').notNull().default('IDR'),
  initialBalance: integer('initial_balance').notNull().default(0),
  creditLimit: integer('credit_limit'),
  dueDay: integer('due_day'),
  statementDay: integer('statement_day'),
  colorTheme: text('color_theme').notNull().default('graphite'),
  cardImageUri: text('card_image_uri'),
  sortOrder: integer('sort_order').notNull().default(0),
  isArchived: integer('is_archived').notNull().default(0),
  createdAt: integer('created_at').notNull(),
});

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').$type<'expense' | 'income' | 'bill' | 'all'>().notNull(),
  iconName: text('icon_name').notNull(),
  colorHex: text('color_hex').notNull(),
  isDefault: integer('is_default').notNull().default(0),
  createdAt: integer('created_at').notNull(),
});

export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  type: text('type').$type<'expense' | 'income' | 'transfer'>().notNull(),
  amount: integer('amount').notNull(),
  currency: text('currency').notNull().default('IDR'),
  title: text('title'),
  accountId: text('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  transferToAccountId: text('transfer_to_account_id').references(() => accounts.id, {
    onDelete: 'set null',
  }),
  categoryId: text('category_id').references(() => categories.id, {
    onDelete: 'set null',
  }),
  transactionDate: integer('transaction_date').notNull(),
  repeatRule: text('repeat_rule').$type<'daily' | 'weekly' | 'monthly' | 'yearly' | null>(),
  isPending: integer('is_pending').notNull().default(0),
  adminFee: integer('admin_fee').notNull().default(0),
  isReimbursed: integer('is_reimbursed').notNull().default(0),
  excludeFromReports: integer('exclude_from_reports').notNull().default(0),
  notes: text('notes'),
  createdAt: integer('created_at').notNull(),
});

export const tags = sqliteTable('tags', {
  id: text('id').primaryKey(),
  name: text('name').notNull().unique(),
  colorHex: text('color_hex').notNull(),
});

export const transactionTags = sqliteTable(
  'transaction_tags',
  {
    transactionId: text('transaction_id')
      .notNull()
      .references(() => transactions.id, { onDelete: 'cascade' }),
    tagId: text('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.transactionId, table.tagId] })]
);

export const bills = sqliteTable('bills', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  amount: integer('amount').notNull(),
  currency: text('currency').notNull().default('IDR'),
  frequency: text('frequency').$type<'weekly' | 'monthly' | 'yearly' | 'one_time'>().notNull(),
  dueDay: integer('due_day'),
  startDate: integer('start_date').notNull(),
  categoryId: text('category_id').references(() => categories.id, {
    onDelete: 'set null',
  }),
  paymentAccountId: text('payment_account_id').references(() => accounts.id, {
    onDelete: 'set null',
  }),
  isAutoDebit: integer('is_auto_debit').notNull().default(0),
  platform: text('platform'),
  notes: text('notes'),
  isActive: integer('is_active').notNull().default(1),
  createdAt: integer('created_at').notNull(),
});

export const billPayments = sqliteTable('bill_payments', {
  id: text('id').primaryKey(),
  billId: text('bill_id')
    .notNull()
    .references(() => bills.id, { onDelete: 'cascade' }),
  transactionId: text('transaction_id').references(() => transactions.id, {
    onDelete: 'set null',
  }),
  periodKey: text('period_key').notNull(),
  status: text('status').$type<'unpaid' | 'paid' | 'skipped'>().notNull().default('unpaid'),
  paidAt: integer('paid_at'),
});

export type AccountRow = typeof accounts.$inferSelect;
export type NewAccountRow = typeof accounts.$inferInsert;
export type CategoryRow = typeof categories.$inferSelect;
export type TransactionRow = typeof transactions.$inferSelect;
export type NewTransactionRow = typeof transactions.$inferInsert;
export type BillRow = typeof bills.$inferSelect;
export type NewBillRow = typeof bills.$inferInsert;
export type BillPaymentRow = typeof billPayments.$inferSelect;
