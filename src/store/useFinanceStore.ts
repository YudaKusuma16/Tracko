import { asc, desc, eq } from 'drizzle-orm';
import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';

import { db, initializeDatabase } from '@/db/client';
import {
  accounts,
  billPayments,
  bills,
  categories,
  transactions,
  type AccountRow,
  type BillPaymentRow,
  type BillRow,
  type CategoryRow,
  type NewAccountRow,
  type NewBillRow,
  type NewTransactionRow,
  type TransactionRow,
} from '@/db/schema';
import { seedInitialData } from '@/db/seed';
import { generateId } from '@/utils/finance';

const HIDE_BILLS_KEY = 'prefs.hideBillAmounts';

export interface SelectedCardDesign {
  colorTheme: string;
  bankName: string;
  productName: string;
}

interface FinanceState {
  isReady: boolean;
  accounts: AccountRow[];
  categories: CategoryRow[];
  transactions: TransactionRow[];
  bills: BillRow[];
  billPayments: BillPaymentRow[];
  hideBillAmounts: boolean;
  pendingCardDesign: SelectedCardDesign | null;

  bootstrap: () => Promise<void>;
  refreshAll: () => Promise<void>;
  toggleHideBillAmounts: () => void;
  setPendingCardDesign: (design: SelectedCardDesign | null) => void;

  addAccount: (input: Omit<NewAccountRow, 'id' | 'createdAt' | 'sortOrder' | 'isArchived'>) => Promise<void>;
  updateAccount: (
    id: string,
    patch: Partial<
      Pick<
        AccountRow,
        'bankName' | 'productName' | 'colorTheme' | 'cardImageUri' | 'initialBalance' | 'isArchived'
      >
    >
  ) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  reorderAccounts: (orderedIds: string[]) => Promise<void>;
  addCategory: (name: string, type?: 'expense' | 'income' | 'all') => Promise<string>;
  deleteCategory: (id: string) => Promise<void>;
  addTransaction: (input: Omit<NewTransactionRow, 'id' | 'createdAt'>) => Promise<void>;
  updateTransaction: (
    id: string,
    patch: Partial<Pick<TransactionRow, 'type' | 'amount' | 'currency' | 'title' | 'accountId' | 'categoryId' | 'transactionDate'>>
  ) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addBill: (input: Omit<NewBillRow, 'id' | 'createdAt' | 'isActive'>) => Promise<void>;
  updateBill: (
    id: string,
    patch: Partial<Pick<BillRow, 'title' | 'amount' | 'frequency' | 'dueDay' | 'startDate' | 'isActive'>>
  ) => Promise<void>;
  deleteBill: (id: string) => Promise<void>;
  toggleBillPaid: (billId: string, periodKey: string) => Promise<void>;
  resetAllData: () => Promise<void>;
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  isReady: false,
  accounts: [],
  categories: [],
  transactions: [],
  bills: [],
  billPayments: [],
  hideBillAmounts: false,
  pendingCardDesign: null,

  bootstrap: async () => {
    if (get().isReady) return;
    initializeDatabase();
    await seedInitialData();

    const savedHide = Storage.getItemSync(HIDE_BILLS_KEY);
    await get().refreshAll();
    set({
      isReady: true,
      hideBillAmounts: savedHide === 'true',
    });
  },

  refreshAll: async () => {
    const [accRows, catRows, txRows, billRows, paymentRows] = await Promise.all([
      db.select().from(accounts).where(eq(accounts.isArchived, 0)).orderBy(asc(accounts.sortOrder)),
      db.select().from(categories).orderBy(asc(categories.name)),
      db.select().from(transactions).orderBy(desc(transactions.transactionDate), desc(transactions.createdAt)),
      db.select().from(bills).where(eq(bills.isActive, 1)).orderBy(asc(bills.dueDay)),
      db.select().from(billPayments),
    ]);

    set({
      accounts: accRows,
      categories: catRows,
      transactions: txRows,
      bills: billRows,
      billPayments: paymentRows,
    });
  },

  toggleHideBillAmounts: () => {
    const next = !get().hideBillAmounts;
    Storage.setItemSync(HIDE_BILLS_KEY, String(next));
    set({ hideBillAmounts: next });
  },

  setPendingCardDesign: (design) => {
    set({ pendingCardDesign: design });
  },

  addAccount: async (input) => {
    const nextSort = get().accounts.length;
    await db.insert(accounts).values({
      ...input,
      id: generateId('acc'),
      sortOrder: nextSort,
      isArchived: 0,
      createdAt: Date.now(),
    });
    await get().refreshAll();
  },

  updateAccount: async (id, patch) => {
    await db.update(accounts).set(patch).where(eq(accounts.id, id));
    await get().refreshAll();
  },

  deleteAccount: async (id) => {
    await db.delete(accounts).where(eq(accounts.id, id));
    await get().refreshAll();
  },

  reorderAccounts: async (orderedIds) => {
    const current = get().accounts;
    const byId = new Map(current.map((acc) => [acc.id, acc]));
    const reordered = orderedIds
      .map((id, idx) => {
        const acc = byId.get(id);
        return acc ? { ...acc, sortOrder: idx } : null;
      })
      .filter((acc): acc is AccountRow => acc !== null);

    set({ accounts: reordered });

    await Promise.all(
      orderedIds.map((id, idx) =>
        db.update(accounts).set({ sortOrder: idx }).where(eq(accounts.id, id))
      )
    );
  },

  addCategory: async (name, type = 'all') => {
    const id = generateId('cat');
    await db.insert(categories).values({
      id,
      name: name.trim(),
      type,
      iconName: 'Tag',
      colorHex: '#9E9EA6',
      isDefault: 0,
      createdAt: Date.now(),
    });
    await get().refreshAll();
    return id;
  },

  deleteCategory: async (id) => {
    await db.delete(categories).where(eq(categories.id, id));
    await get().refreshAll();
  },

  addTransaction: async (input) => {
    await db.insert(transactions).values({
      ...input,
      id: generateId('tx'),
      createdAt: Date.now(),
    });
    await get().refreshAll();
  },

  updateTransaction: async (id, patch) => {
    await db.update(transactions).set(patch).where(eq(transactions.id, id));
    await get().refreshAll();
  },

  deleteTransaction: async (id) => {
    await db.delete(transactions).where(eq(transactions.id, id));
    await get().refreshAll();
  },

  addBill: async (input) => {
    await db.insert(bills).values({
      ...input,
      id: generateId('bill'),
      isActive: 1,
      createdAt: Date.now(),
    });
    await get().refreshAll();
  },

  updateBill: async (id, patch) => {
    await db.update(bills).set(patch).where(eq(bills.id, id));
    await get().refreshAll();
  },

  deleteBill: async (id) => {
    await db.delete(bills).where(eq(bills.id, id));
    await get().refreshAll();
  },

  toggleBillPaid: async (billId, periodKey) => {
    const existing = get().billPayments.find(
      (p) => p.billId === billId && p.periodKey === periodKey
    );

    if (existing) {
      const nextStatus = existing.status === 'paid' ? 'unpaid' : 'paid';
      await db
        .update(billPayments)
        .set({
          status: nextStatus,
          paidAt: nextStatus === 'paid' ? Date.now() : null,
        })
        .where(eq(billPayments.id, existing.id));
    } else {
      await db.insert(billPayments).values({
        id: generateId('bp'),
        billId,
        periodKey,
        status: 'paid',
        paidAt: Date.now(),
      });
    }

    await get().refreshAll();
  },

  resetAllData: async () => {
    await db.delete(billPayments);
    await db.delete(transactions);
    await db.delete(bills);
    await db.delete(accounts);
    await db.delete(categories);
    await seedInitialData();
    await get().refreshAll();
  },
}));
