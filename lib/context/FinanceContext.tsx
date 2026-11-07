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

  upgradeSubscription: (tier: 'free' | 'premium') => void;
  markNotificationRead: (id: string) => void;
  resetToDemoData: () => void;
}

const STORAGE_KEY = 'aurelia_financial_vault_v1';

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

const DEFAULT_ACCOUNTS: Account[] = [
  {
    id: 'acc-hdfc',
    name: 'HDFC Corporate Salary',
    type: 'bank',
    balance: 342500,
    currency: 'INR',
    bank_name: 'HDFC Bank',
    account_number_last4: '4192',
    color: '#004c8f',
    icon: 'landmark',
    is_active: true,
    include_in_net_worth: true,
  },
  {
    id: 'acc-icici',
    name: 'ICICI Wealth Savings',
    type: 'bank',
    balance: 118000,
    currency: 'INR',
    bank_name: 'ICICI Bank',
    account_number_last4: '8831',
    color: '#e05a26',
    icon: 'landmark',
    is_active: true,
    include_in_net_worth: true,
  },
  {
    id: 'acc-zerodha',
    name: 'Zerodha Demat Trading',
    type: 'investment',
    balance: 845000,
    currency: 'INR',
    bank_name: 'Zerodha Broking',
    account_number_last4: '9211',
    color: '#387ed1',
    icon: 'chart-line',
    is_active: true,
    include_in_net_worth: true,
  },
  {
    id: 'acc-sapphiro',
    name: 'ICICI Sapphiro Credit Card',
    type: 'credit_card',
    balance: -38200,
    credit_limit: 450000,
    billing_cycle_day: 15,
    currency: 'INR',
    bank_name: 'ICICI Bank',
    account_number_last4: '2049',
    color: '#475569',
    icon: 'credit-card',
    is_active: true,
    include_in_net_worth: true,
  },
  {
    id: 'acc-cash',
    name: 'Cash & UPI Wallet',
    type: 'wallet',
    balance: 8500,
    currency: 'INR',
    color: '#10b981',
    icon: 'wallet',
    is_active: true,
    include_in_net_worth: true,
  },
];

const DEFAULT_INVESTMENTS: Investment[] = [
  {
    id: 'inv-ppfc',
    name: 'Parag Parikh Flexi Cap Fund',
    type: 'mutual_fund',
    invested_amount: 350000,
    current_value: 482000,
    units: 6814.28,
    purchase_date: '2023-04-12',
    folio_or_symbol: '1410291/08',
    expected_return_rate: 14.5,
    notes: 'Core equity wealth builder (Tier-1 allocation)',
  },
  {
    id: 'inv-nifty50',
    name: 'UTI Nifty 50 Index Fund',
    type: 'mutual_fund',
    invested_amount: 200000,
    current_value: 258000,
    units: 1820.45,
    purchase_date: '2023-08-19',
    folio_or_symbol: '5581902/11',
    expected_return_rate: 12.0,
    notes: 'Passive broad market tracking',
  },
  {
    id: 'inv-reliance',
    name: 'Reliance Industries Ltd',
    type: 'stock',
    invested_amount: 120000,
    current_value: 142000,
    units: 50,
    purchase_date: '2024-01-15',
    folio_or_symbol: 'NSE:RELIANCE',
    expected_return_rate: 13.0,
  },
  {
    id: 'inv-sgb',
    name: 'Sovereign Gold Bond 2028 Series IV',
    type: 'gold',
    invested_amount: 100000,
    current_value: 138000,
    units: 20,
    purchase_date: '2022-09-10',
    folio_or_symbol: 'RBI:SGB2028',
    expected_return_rate: 10.5,
    notes: '2.5% semi-annual coupon + sovereign gold appreciation',
  },
  {
    id: 'inv-ppf',
    name: 'Public Provident Fund (PPF - SBI)',
    type: 'ppf',
    invested_amount: 450000,
    current_value: 525000,
    purchase_date: '2021-04-05',
    folio_or_symbol: 'PPF-00192837',
    expected_return_rate: 7.1,
    notes: 'Tax-free EEE status, 15-year statutory lock-in',
  },
  {
    id: 'inv-epf',
    name: 'Employee Provident Fund (EPFO)',
    type: 'epf',
    invested_amount: 380000,
    current_value: 430000,
    purchase_date: '2021-06-01',
    folio_or_symbol: 'UAN-100829182391',
    expected_return_rate: 8.25,
    notes: 'Company retirement corpus',
  },
];

const DEFAULT_SIPS: SIP[] = [
  {
    id: 'sip-1',
    fund_name: 'Parag Parikh Flexi Cap Direct Growth',
    amount: 25000,
    frequency: 'monthly',
    day_of_month: 5,
    start_date: '2023-01-05',
    step_up_percent: 10,
    status: 'active',
    account_id: 'acc-hdfc',
  },
  {
    id: 'sip-2',
    fund_name: 'UTI Nifty 50 Index Direct Growth',
    amount: 15000,
    frequency: 'monthly',
    day_of_month: 10,
    start_date: '2023-06-10',
    step_up_percent: 10,
    status: 'active',
    account_id: 'acc-hdfc',
  },
  {
    id: 'sip-3',
    fund_name: 'Mirae Asset Large & Midcap Direct',
    amount: 10000,
    frequency: 'monthly',
    day_of_month: 15,
    start_date: '2024-02-15',
    step_up_percent: 10,
    status: 'active',
    account_id: 'acc-hdfc',
  },
];

const DEFAULT_LIABILITIES: Liability[] = [
  {
    id: 'liab-home',
    name: 'SBI MaxGain Home Loan (Whitefield Flat)',
    type: 'home_loan',
    principal_amount: 4500000,
    outstanding_amount: 3820000,
    interest_rate: 8.5,
    emi_amount: 42500,
    tenure_months: 240,
    remaining_months: 142,
    start_date: '2022-03-10',
    next_due_date: '2026-11-10',
    lender: 'State Bank of India',
    account_number_last4: '9901',
    is_active: true,
  },
  {
    id: 'liab-car',
    name: 'HDFC Vehicle Loan (Tata Safari)',
    type: 'vehicle_loan',
    principal_amount: 850000,
    outstanding_amount: 340000,
    interest_rate: 8.9,
    emi_amount: 17800,
    tenure_months: 60,
    remaining_months: 22,
    start_date: '2023-09-05',
    next_due_date: '2026-11-05',
    lender: 'HDFC Bank',
    account_number_last4: '4112',
    is_active: true,
  },
];

const DEFAULT_RECURRING: RecurringPayment[] = [
  {
    id: 'rec-netflix',
    name: 'Netflix Premium 4K UHD',
    amount: 649,
    frequency: 'monthly',
    next_due_date: '2026-11-18',
    category_id: 'cat-ott',
    account_id: 'acc-sapphiro',
    payment_method: 'credit_card',
    is_active: true,
  },
  {
    id: 'rec-spotify',
    name: 'Spotify Family Subscription',
    amount: 179,
    frequency: 'monthly',
    next_due_date: '2026-11-22',
    category_id: 'cat-ott',
    account_id: 'acc-sapphiro',
    payment_method: 'credit_card',
    is_active: true,
  },
  {
    id: 'rec-airtel',
    name: 'Airtel Xstream Fiber 300 Mbps',
    amount: 1179,
    frequency: 'monthly',
    next_due_date: '2026-11-12',
    category_id: 'cat-utilities',
    account_id: 'acc-hdfc',
    payment_method: 'upi',
    is_active: true,
  },
  {
    id: 'rec-cult',
    name: 'Cult.fit Elite Fitness Pass',
    amount: 1499,
    frequency: 'monthly',
    next_due_date: '2026-11-28',
    category_id: 'cat-health',
    account_id: 'acc-sapphiro',
    payment_method: 'credit_card',
    is_active: true,
  },
  {
    id: 'rec-hotstar',
    name: 'Disney+ Hotstar Super (Annual)',
    amount: 899,
    frequency: 'yearly',
    next_due_date: '2027-04-10',
    category_id: 'cat-ott',
    account_id: 'acc-sapphiro',
    payment_method: 'credit_card',
    is_active: true,
  },
];

const DEFAULT_BUDGETS: Budget[] = [
  {
    id: 'bud-groceries',
    category_id: 'cat-groceries',
    name: 'Groceries & Household',
    amount: 25000,
    period: 'monthly',
    start_date: '2026-11-01',
    rollover: false,
    alert_threshold: 80,
    is_active: true,
  },
  {
    id: 'bud-dining',
    category_id: 'cat-dining',
    name: 'Dining & Food Delivery',
    amount: 12000,
    period: 'monthly',
    start_date: '2026-11-01',
    rollover: false,
    alert_threshold: 80,
    is_active: true,
  },
  {
    id: 'bud-fuel',
    category_id: 'cat-fuel',
    name: 'Fuel & Commute',
    amount: 9000,
    period: 'monthly',
    start_date: '2026-11-01',
    rollover: false,
    alert_threshold: 80,
    is_active: true,
  },
  {
    id: 'bud-shopping',
    category_id: 'cat-shopping',
    name: 'Shopping & Discretionary',
    amount: 15000,
    period: 'monthly',
    start_date: '2026-11-01',
    rollover: false,
    alert_threshold: 85,
    is_active: true,
  },
];

const DEFAULT_GOALS: SavingsGoal[] = [
  {
    id: 'goal-emergency',
    name: '6-Month Emergency Cushion',
    description: 'Liquid contingency buffer for 6 months living expenses',
    target_amount: 400000,
    current_amount: 342500,
    target_date: '2027-01-31',
    icon: 'shield-alert',
    color: '#10b981',
    is_achieved: false,
    is_emergency_fund: true,
  },
  {
    id: 'goal-vacation',
    name: 'European Alps Tour 2027',
    description: '14-day Switzerland & Italy vacation fund',
    target_amount: 350000,
    current_amount: 195000,
    target_date: '2027-06-15',
    icon: 'plane',
    color: '#3b82f6',
    is_achieved: false,
    is_emergency_fund: false,
  },
  {
    id: 'goal-car-prepay',
    name: 'Car Loan Foreclosure Reserve',
    description: 'Lumpsum prepayment to wipe out car loan before next year',
    target_amount: 340000,
    current_amount: 150000,
    target_date: '2027-03-31',
    icon: 'car',
    color: '#8b5cf6',
    is_achieved: false,
    is_emergency_fund: false,
  },
];

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'SIP Execution Scheduled',
    message: '₹25,000 for Parag Parikh Flexi Cap Fund will be debited on Nov 10th.',
    type: 'sip_due',
    priority: 'normal',
    is_read: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 'notif-2',
    title: 'Dining Budget Alert (84% Utilized)',
    message: 'You have spent ₹10,120 of your ₹12,000 dining budget for November.',
    type: 'budget_alert',
    priority: 'high',
    is_read: false,
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 'notif-3',
    title: 'Spending Leak Detected',
    message: '14 micro UPI payments totaling ₹2,840 detected in the past 7 days.',
    type: 'spending_leak',
    priority: 'normal',
    is_read: false,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
];

const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'usr-sarthak',
  user_id: 'usr-sarthak-01',
  full_name: 'Sarthak Sharma',
  monthly_income: 225000,
  currency: 'INR',
  locale: 'en-IN',
  financial_year_start: 3, // April
  subscription_tier: 'premium',
};

// Generate realistic transactions for this month and last month
const generateSeedTransactions = (): Transaction[] => {
  const txns: Transaction[] = [
    {
      id: 'tx-salary-1',
      account_id: 'acc-hdfc',
      category_id: 'cat-salary',
      type: 'income',
      amount: 225000,
      description: 'Monthly Salary Credit - Tech Corp India',
      date: '2026-11-01',
      payment_method: 'bank_transfer',
      reference_number: 'NEFT/SAL/982181',
      created_at: '2026-11-01T09:30:00Z',
    },
    {
      id: 'tx-sip-1',
      account_id: 'acc-hdfc',
      category_id: 'cat-invest',
      type: 'expense',
      amount: 25000,
      description: 'Zerodha Coin - Parag Parikh Flexi Cap SIP',
      date: '2026-11-05',
      payment_method: 'bank_transfer',
      reference_number: 'NACH/ZERODHA/2819',
      created_at: '2026-11-05T06:00:00Z',
    },
    {
      id: 'tx-emi-car',
      account_id: 'acc-hdfc',
      category_id: 'cat-emi',
      type: 'expense',
      amount: 17800,
      description: 'HDFC Vehicle Loan Auto-Debit',
      date: '2026-11-05',
      payment_method: 'bank_transfer',
      reference_number: 'ACH/HDFC/0012',
      created_at: '2026-11-05T07:15:00Z',
    },
    {
      id: 'tx-blinkit-1',
      account_id: 'acc-hdfc',
      category_id: 'cat-groceries',
      type: 'expense',
      amount: 1420,
      description: 'Blinkit Instant Groceries - Fresh Produce & Milk',
      date: '2026-11-02',
      payment_method: 'upi',
      reference_number: 'UPI/631892819/blinkit',
      created_at: '2026-11-02T11:20:00Z',
    },
    {
      id: 'tx-swiggy-1',
      account_id: 'acc-sapphiro',
      category_id: 'cat-dining',
      type: 'expense',
      amount: 860,
      description: 'Swiggy Gourmet - Truffles Burger Dinner',
      date: '2026-11-03',
      payment_method: 'credit_card',
      created_at: '2026-11-03T20:45:00Z',
    },
    {
      id: 'tx-shell-fuel',
      account_id: 'acc-sapphiro',
      category_id: 'cat-fuel',
      type: 'expense',
      amount: 3200,
      description: 'Shell V-Power Petrol - Whitefield Station',
      date: '2026-11-04',
      payment_method: 'credit_card',
      created_at: '2026-11-04T18:10:00Z',
    },
    {
      id: 'tx-zomato-1',
      account_id: 'acc-sapphiro',
      category_id: 'cat-dining',
      type: 'expense',
      amount: 1140,
      description: 'Zomato - Meghana Foods Biryani Order',
      date: '2026-11-05',
      payment_method: 'credit_card',
      created_at: '2026-11-05T13:20:00Z',
    },
    {
      id: 'tx-starbucks',
      account_id: 'acc-sapphiro',
      category_id: 'cat-dining',
      type: 'expense',
      amount: 450,
      description: 'Starbucks Coffee - Indiranagar',
      date: '2026-11-06',
      payment_method: 'credit_card',
      created_at: '2026-11-06T16:00:00Z',
    },
    {
      id: 'tx-upi-tea',
      account_id: 'acc-hdfc',
      category_id: 'cat-dining',
      type: 'expense',
      amount: 60,
      description: 'Chai Point Corner - Morning Tea',
      date: '2026-11-06',
      payment_method: 'upi',
      created_at: '2026-11-06T10:15:00Z',
    },
    {
      id: 'tx-netflix-sub',
      account_id: 'acc-sapphiro',
      category_id: 'cat-ott',
      type: 'expense',
      amount: 649,
      description: 'Netflix Entertainment Monthly Recurring',
      date: '2026-11-06',
      payment_method: 'credit_card',
      is_recurring: true,
      created_at: '2026-11-06T03:00:00Z',
    },
    {
      id: 'tx-natures-basket',
      account_id: 'acc-hdfc',
      category_id: 'cat-groceries',
      type: 'expense',
      amount: 4250,
      description: "Nature's Basket Organic Weekly Stockup",
      date: '2026-11-06',
      payment_method: 'debit_card',
      created_at: '2026-11-06T19:30:00Z',
    },
    {
      id: 'tx-freelance-bonus',
      account_id: 'acc-icici',
      category_id: 'cat-freelance',
      type: 'income',
      amount: 45000,
      description: 'Architecture Advisory Consultation Fee',
      date: '2026-11-04',
      payment_method: 'bank_transfer',
      reference_number: 'IMPS/61928019/CONSULT',
      created_at: '2026-11-04T14:00:00Z',
    },
  ];

  return txns;
};

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider = ({ children }: { children: React.ReactNode }) => {
  const [accounts, setAccounts] = useState<Account[]>(DEFAULT_ACCOUNTS);
  const [categories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [transactions, setTransactions] = useState<Transaction[]>(generateSeedTransactions());
  const [budgets, setBudgets] = useState<Budget[]>(DEFAULT_BUDGETS);
  const [goals, setGoals] = useState<SavingsGoal[]>(DEFAULT_GOALS);
  const [investments, setInvestments] = useState<Investment[]>(DEFAULT_INVESTMENTS);
  const [sips, setSips] = useState<SIP[]>(DEFAULT_SIPS);
  const [liabilities, setLiabilities] = useState<Liability[]>(DEFAULT_LIABILITIES);
  const [recurring, setRecurring] = useState<RecurringPayment[]>(DEFAULT_RECURRING);
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEFAULT_NOTIFICATIONS);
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

  const resetToDemoData = () => {
    setAccounts(DEFAULT_ACCOUNTS);
    setTransactions(generateSeedTransactions());
    setBudgets(DEFAULT_BUDGETS);
    setGoals(DEFAULT_GOALS);
    setInvestments(DEFAULT_INVESTMENTS);
    setSips(DEFAULT_SIPS);
    setLiabilities(DEFAULT_LIABILITIES);
    setRecurring(DEFAULT_RECURRING);
    setNotifications(DEFAULT_NOTIFICATIONS);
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
        upgradeSubscription,
        markNotificationRead,
        resetToDemoData,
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
