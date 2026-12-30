'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import {
  Account,
  Category,
  Transaction,
  Budget,
  SavingsGoal,
  Investment,
  SIP,
  Liability,
  RecurringPayment,
  NotificationItem,
  UserProfile,
  SpendingLeak,
  FinancialHealthScore,
  SafeToSpendMetric,
} from '@/types';
import {
  calculateNetWorth,
  calculateMonthlyCashflow,
  calculateSafeToSpend,
  calculateFinancialHealthScore,
  detectSpendingLeaks,
} from '@/lib/utils/financial-math';
import { ParsedCSVRow } from '@/lib/utils/csv-parser';

interface FinanceContextType {
  // Entities
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  investments: Investment[];
  sips: SIP[];
  liabilities: Liability[];
  recurring: RecurringPayment[];
  notifications: NotificationItem[];
  userProfile: UserProfile;

  // Computed metrics
  netWorthSummary: ReturnType<typeof calculateNetWorth>;
  monthlyCashflow: ReturnType<typeof calculateMonthlyCashflow>;
  safeToSpend: SafeToSpendMetric;
  financialHealth: FinancialHealthScore;
  spendingLeaks: SpendingLeak[];

  // Mutators
  addTransaction: (tx: Omit<Transaction, 'id' | 'created_at'>) => void;
  deleteTransaction: (id: string) => void;
  importTransactions: (rows: ParsedCSVRow[], targetAccountId: string) => number;

  addAccount: (account: Omit<Account, 'id'>) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  deleteAccount: (id: string) => void;

  addBudget: (budget: Omit<Budget, 'id'>) => void;
  updateBudget: (id: string, updates: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;

  addGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  contributeToGoal: (goalId: string, amount: number) => void;
  deleteGoal: (id: string) => void;

  addInvestment: (inv: Omit<Investment, 'id'>) => void;
  updateInvestment: (id: string, updates: Partial<Investment>) => void;
  deleteInvestment: (id: string) => void;

  addSIP: (sip: Omit<SIP, 'id'>) => void;
  updateSIP: (id: string, updates: Partial<SIP>) => void;
  deleteSIP: (id: string) => void;

  addLiability: (liab: Omit<Liability, 'id'>) => void;
  updateLiability: (id: string, updates: Partial<Liability>) => void;
  deleteLiability: (id: string) => void;

  addRecurring: (rec: Omit<RecurringPayment, 'id'>) => void;
  updateRecurring: (id: string, updates: Partial<RecurringPayment>) => void;
  deleteRecurring: (id: string) => void;

  updateUserProfile: (updates: Partial<UserProfile>) => void;
  upgradeSubscription: (tier: 'free' | 'premium') => void;
  markNotificationRead: (id: string) => void;
  clearAllData: () => void;
}

const STORAGE_KEY = 'aurelia_financial_vault_v2';

// Initial Seed Data for Instant Demonstration
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-salary', name: 'Salary', type: 'income', icon: 'briefcase', color: '#10b981' },
  { id: 'cat-freelance', name: 'Freelance & Consulting', type: 'income', icon: 'laptop', color: '#3b82f6' },
  { id: 'cat-dividends', name: 'Dividends & Interest', type: 'income', icon: 'trending-up', color: '#8b5cf6' },
  { id: 'cat-groceries', name: 'Groceries & Provisions', type: 'expense', icon: 'shopping-cart', color: '#f97316' },
  { id: 'cat-dining', name: 'Dining & Swiggy/Zomato', type: 'expense', icon: 'utensils', color: '#ef4444' },
  { id: 'cat-housing', name: 'Housing & Rent', type: 'expense', icon: 'home', color: '#6366f1' },
  { id: 'cat-utilities', name: 'Utilities & Bills', type: 'expense', icon: 'zap', color: '#06b6d4' },
  { id: 'cat-fuel', name: 'Fuel & Commute', type: 'expense', icon: 'fuel', color: '#eab308' },
  { id: 'cat-shopping', name: 'Shopping & Electronics', type: 'expense', icon: 'shopping-bag', color: '#ec4899' },
  { id: 'cat-ott', name: 'Subscriptions & OTT', type: 'expense', icon: 'tv', color: '#8b5cf6' },
  { id: 'cat-health', name: 'Healthcare & Pharmacy', type: 'expense', icon: 'heart-pulse', color: '#14b8a6' },
  { id: 'cat-emi', name: 'Loan EMI & Debts', type: 'expense', icon: 'landmark', color: '#dc2626' },
  { id: 'cat-invest', name: 'SIP & Investments', type: 'expense', icon: 'chart-bar', color: '#10b981' },
  { id: 'cat-other', name: 'Miscellaneous', type: 'expense', icon: 'more-horizontal', color: '#94a3b8' },
];

const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'usr-local',
  user_id: 'usr-local',
  full_name: '',
  monthly_income: 0,
  currency: 'INR',
  locale: 'en-IN',
  financial_year_start: 3,
  subscription_tier: 'free',
};

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider = ({ children }: { children: React.ReactNode }) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [sips, setSips] = useState<SIP[]>([]);
  const [liabilities, setLiabilities] = useState<Liability[]>([]);
  const [recurring, setRecurring] = useState<RecurringPayment[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.accounts) setAccounts(parsed.accounts);
        if (parsed.transactions) setTransactions(parsed.transactions);
        if (parsed.budgets) setBudgets(parsed.budgets);
        if (parsed.goals) setGoals(parsed.goals);
        if (parsed.investments) setInvestments(parsed.investments);
        if (parsed.sips) setSips(parsed.sips);
        if (parsed.liabilities) setLiabilities(parsed.liabilities);
        if (parsed.recurring) setRecurring(parsed.recurring);
        if (parsed.notifications) setNotifications(parsed.notifications);
        if (parsed.userProfile) setUserProfile(parsed.userProfile);
      }
    } catch (e) {
      console.error('Could not load vault from localStorage', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save changes to local storage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      const dataToSave = {
        accounts,
        transactions,
        budgets,
        goals,
        investments,
        sips,
        liabilities,
        recurring,
        notifications,
        userProfile,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (e) {
      console.error('Could not persist to localStorage', e);
    }
  }, [accounts, transactions, budgets, goals, investments, sips, liabilities, recurring, notifications, userProfile, isLoaded]);

  // Computed Values
  const netWorthSummary = useMemo(
    () => calculateNetWorth(accounts, investments, liabilities),
    [accounts, investments, liabilities]
  );

  const monthlyCashflow = useMemo(
    () => calculateMonthlyCashflow(transactions),
    [transactions]
  );

  const safeToSpend = useMemo(
    () => calculateSafeToSpend(accounts, liabilities, recurring, budgets, userProfile.monthly_income),
    [accounts, liabilities, recurring, budgets, userProfile.monthly_income]
  );

  const financialHealth = useMemo(
    () =>
      calculateFinancialHealthScore({
        monthlyIncome: userProfile.monthly_income,
        monthlyExpenses: monthlyCashflow.expenses,
        liquidSavings: netWorthSummary.liquidCash,
        totalLiabilities: netWorthSummary.totalLiabilities,
        totalInvestments: netWorthSummary.investmentTotal,
        totalNetWorth: netWorthSummary.netWorth,
        budgets,
        transactions,
      }),
    [userProfile.monthly_income, monthlyCashflow.expenses, netWorthSummary, budgets, transactions]
  );

  const spendingLeaks = useMemo(
    () => detectSpendingLeaks(transactions, recurring),
    [transactions, recurring]
  );

  // Mutator Actions
  const addTransaction = (tx: Omit<Transaction, 'id' | 'created_at'>) => {
    const newTx: Transaction = {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      created_at: new Date().toISOString(),
    };

    setTransactions((prev) => [newTx, ...prev]);

    // Update account balance
    setAccounts((prevAccounts) =>
      prevAccounts.map((acc) => {
        if (acc.id === tx.account_id) {
          const delta = tx.type === 'income' ? tx.amount : -tx.amount;
          return { ...acc, balance: acc.balance + delta };
        }
        return acc;
      })
    );
  };

  const deleteTransaction = (id: string) => {
    const target = transactions.find((t) => t.id === id);
    if (!target) return;

    setTransactions((prev) => prev.filter((t) => t.id !== id));

    // Revert account balance
    setAccounts((prevAccounts) =>
      prevAccounts.map((acc) => {
        if (acc.id === target.account_id) {
          const revertDelta = target.type === 'income' ? -target.amount : target.amount;
          return { ...acc, balance: acc.balance + revertDelta };
        }
        return acc;
      })
    );
  };

  const importTransactions = (rows: ParsedCSVRow[], targetAccountId: string): number => {
    let importedCount = 0;
    const newTxns: Transaction[] = [];

    let balanceDelta = 0;

    rows.forEach((row) => {
      const newTx: Transaction = {
        id: `tx-imp-${Date.now()}-${importedCount}-${Math.random().toString(36).substring(2, 6)}`,
        account_id: targetAccountId,
        category_id: row.category_id || (row.type === 'income' ? 'cat-salary' : 'cat-other'),
        type: row.type,
        amount: row.amount,
        description: row.description,
        date: row.date,
        payment_method: row.payment_method,
        reference_number: row.reference_number,
        created_at: new Date().toISOString(),
      };
      newTxns.push(newTx);
      balanceDelta += row.type === 'income' ? row.amount : -row.amount;
      importedCount++;
    });

    if (newTxns.length > 0) {
      setTransactions((prev) => [...newTxns, ...prev]);
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === targetAccountId ? { ...acc, balance: acc.balance + balanceDelta } : acc
        )
      );
    }

    return importedCount;
  };

  const addAccount = (acc: Omit<Account, 'id'>) => {
    const newAcc: Account = {
      ...acc,
      id: `acc-${Date.now()}`,
    };
    setAccounts((prev) => [...prev, newAcc]);
  };

  const updateAccount = (id: string, updates: Partial<Account>) => {
    setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  };

  const deleteAccount = (id: string) => {
    setAccounts((prev) => prev.filter((a) => a.id !== id));
  };

  const addBudget = (b: Omit<Budget, 'id'>) => {
    const newBudget: Budget = { ...b, id: `bud-${Date.now()}` };
    setBudgets((prev) => [...prev, newBudget]);
  };

  const updateBudget = (id: string, updates: Partial<Budget>) => {
    setBudgets((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
  };

  const deleteBudget = (id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  };

  const addGoal = (g: Omit<SavingsGoal, 'id'>) => {
    const newGoal: SavingsGoal = { ...g, id: `goal-${Date.now()}` };
    setGoals((prev) => [...prev, newGoal]);
  };

  const contributeToGoal = (goalId: string, amount: number) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id === goalId) {
          const updated = g.current_amount + amount;
          return {
            ...g,
            current_amount: updated,
            is_achieved: updated >= g.target_amount,
          };
        }
        return g;
      })
    );
  };

  const deleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const addInvestment = (inv: Omit<Investment, 'id'>) => {
    const newInv: Investment = { ...inv, id: `inv-${Date.now()}` };
    setInvestments((prev) => [...prev, newInv]);
  };

  const updateInvestment = (id: string, updates: Partial<Investment>) => {
    setInvestments((prev) => prev.map((i) => (i.id === id ? { ...i, ...updates } : i)));
  };

  const deleteInvestment = (id: string) => {
    setInvestments((prev) => prev.filter((i) => i.id !== id));
  };

  const addSIP = (s: Omit<SIP, 'id'>) => {
    const newSIP: SIP = { ...s, id: `sip-${Date.now()}` };
    setSips((prev) => [...prev, newSIP]);
  };

  const updateSIP = (id: string, updates: Partial<SIP>) => {
    setSips((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const deleteSIP = (id: string) => {
    setSips((prev) => prev.filter((s) => s.id !== id));
  };

  const addLiability = (l: Omit<Liability, 'id'>) => {
    const newLiab: Liability = { ...l, id: `liab-${Date.now()}` };
    setLiabilities((prev) => [...prev, newLiab]);
  };

  const updateLiability = (id: string, updates: Partial<Liability>) => {
    setLiabilities((prev) => prev.map((l) => (l.id === id ? { ...l, ...updates } : l)));
  };

  const deleteLiability = (id: string) => {
    setLiabilities((prev) => prev.filter((l) => l.id !== id));
  };

  const addRecurring = (r: Omit<RecurringPayment, 'id'>) => {
    const newRec: RecurringPayment = { ...r, id: `rec-${Date.now()}` };
    setRecurring((prev) => [...prev, newRec]);
  };

  const updateRecurring = (id: string, updates: Partial<RecurringPayment>) => {
    setRecurring((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  };

  const deleteRecurring = (id: string) => {
    setRecurring((prev) => prev.filter((r) => r.id !== id));
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...updates }));
  };

  const upgradeSubscription = (tier: 'free' | 'premium') => {
    setUserProfile((prev) => ({
      ...prev,
      subscription_tier: tier,
      subscription_expires_at:
        tier === 'premium'
          ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
          : undefined,
    }));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  const clearAllData = () => {
    setAccounts([]);
    setTransactions([]);
    setBudgets([]);
    setGoals([]);
    setInvestments([]);
    setSips([]);
    setLiabilities([]);
    setRecurring([]);
    setNotifications([]);
    setUserProfile(DEFAULT_USER_PROFILE);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <FinanceContext.Provider
      value={{
        accounts,
        categories,
        transactions,
        budgets,
        goals,
        investments,
        sips,
        liabilities,
        recurring,
        notifications,
        userProfile,
        netWorthSummary,
        monthlyCashflow,
        safeToSpend,
        financialHealth,
        spendingLeaks,
        addTransaction,
        deleteTransaction,
        importTransactions,
        addAccount,
        updateAccount,
        deleteAccount,
        addBudget,
        updateBudget,
        deleteBudget,
        addGoal,
        contributeToGoal,
        deleteGoal,
        addInvestment,
        updateInvestment,
        deleteInvestment,
        addSIP,
        updateSIP,
        deleteSIP,
        addLiability,
        updateLiability,
        deleteLiability,
        addRecurring,
        updateRecurring,
        deleteRecurring,
        updateUserProfile,
        upgradeSubscription,
        markNotificationRead,
        clearAllData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
