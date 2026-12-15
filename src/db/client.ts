import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import * as schema from './schema';

const expoDb = openDatabaseSync('tracko.db');

export const db = drizzle(expoDb, { schema });

export function initializeDatabase(): void {
  expoDb.execSync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY NOT NULL,
      bank_name TEXT NOT NULL,
      product_name TEXT NOT NULL,
      type TEXT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'IDR',
      initial_balance INTEGER NOT NULL DEFAULT 0,
      credit_limit INTEGER,
      due_day INTEGER,
      statement_day INTEGER,
      color_theme TEXT NOT NULL DEFAULT 'graphite',
      card_image_uri TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_archived INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      icon_name TEXT NOT NULL,
      color_hex TEXT NOT NULL,
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL,
      amount INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'IDR',
      title TEXT,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      transfer_to_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
      category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
      transaction_date INTEGER NOT NULL,
      repeat_rule TEXT,
      is_pending INTEGER NOT NULL DEFAULT 0,
      admin_fee INTEGER NOT NULL DEFAULT 0,
      is_reimbursed INTEGER NOT NULL DEFAULT 0,
      exclude_from_reports INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL UNIQUE,
      color_hex TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transaction_tags (
      transaction_id TEXT NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
      tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
      PRIMARY KEY (transaction_id, tag_id)
    );

    CREATE TABLE IF NOT EXISTS bills (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      amount INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'IDR',
      frequency TEXT NOT NULL,
      due_day INTEGER,
      start_date INTEGER NOT NULL,
      category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
      payment_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
      is_auto_debit INTEGER NOT NULL DEFAULT 0,
      platform TEXT,
      notes TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bill_payments (
      id TEXT PRIMARY KEY NOT NULL,
      bill_id TEXT NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
      transaction_id TEXT REFERENCES transactions(id) ON DELETE SET NULL,
      period_key TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unpaid',
      paid_at INTEGER
    );
  `);

  const columns = expoDb.getAllSync<{ name: string }>('PRAGMA table_info(accounts);');
  if (!columns.some((c) => c.name === 'card_image_uri')) {
    expoDb.execSync('ALTER TABLE accounts ADD COLUMN card_image_uri TEXT;');
  }
}
