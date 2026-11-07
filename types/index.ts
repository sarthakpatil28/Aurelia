export type AccountType = 'bank' | 'cash' | 'credit_card' | 'investment' | 'wallet';

export interface Account {
  id: string;
  user_id?: string;
  name: string;
  type: AccountType;
  balance: number;
  credit_limit?: number;
  billing_cycle_day?: number;
  currency: string;
  bank_name?: string;
  account_number_last4?: string;
  color?: string;
  icon?: string;
  is_active: boolean;
  include_in_net_worth: boolean;
  created_at?: string;
  updated_at?: string;
}

export type CategoryType = 'income' | 'expense' | 'transfer';

export interface Category {
  id: string;
  user_id?: string | null;
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
  is_active?: boolean;
}

export type PaymentMethod = 'cash' | 'upi' | 'debit_card' | 'credit_card' | 'bank_transfer' | 'other';

export interface Transaction {
  id: string;
  user_id?: string;
  account_id: string;
  category_id?: string;
  type: CategoryType;
  amount: number;
  description: string;
  notes?: string;
  tags?: string[];
  date: string; // YYYY-MM-DD
  payment_method: PaymentMethod;
  reference_number?: string;
  to_account_id?: string;
  is_recurring?: boolean;
  created_at?: string;
}

export interface Budget {
  id: string;
  user_id?: string;
  category_id: string;
  name: string;
  amount: number;
  period: 'monthly' | 'yearly';
  start_date: string;
  end_date?: string;
  rollover: boolean;
  alert_threshold: number; // e.g. 80 (%)
  is_active: boolean;
}

export interface SavingsGoal {
  id: string;
  user_id?: string;
  name: string;
  description?: string;
  target_amount: number;
  current_amount: number;
  target_date?: string;
  icon?: string;
  color?: string;
  is_achieved: boolean;
  is_emergency_fund: boolean;
}

export type InvestmentType =
  | 'mutual_fund'
  | 'stock'
  | 'etf'
  | 'gold'
  | 'ppf'
  | 'epf'
  | 'nps'
  | 'fd'
  | 'rd'
  | 'other';

export interface Investment {
  id: string;
  user_id?: string;
  name: string;
  type: InvestmentType;
  invested_amount: number;
  current_value: number;
  units?: number;
  purchase_date: string;
  folio_or_symbol?: string;
  expected_return_rate?: number;
  notes?: string;
  created_at?: string;
}

export interface SIP {
  id: string;
  user_id?: string;
  fund_name: string;
  amount: number;
  frequency: 'weekly' | 'monthly' | 'quarterly';
  day_of_month: number;
  start_date: string;
  end_date?: string;
  step_up_percent?: number;
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  account_id?: string;
}

export type LiabilityType =
  | 'home_loan'
  | 'personal_loan'
  | 'vehicle_loan'
  | 'education_loan'
  | 'credit_card_outstanding'
  | 'other';

export interface Liability {
  id: string;
  user_id?: string;
  name: string;
  type: LiabilityType;
  principal_amount: number;
  outstanding_amount: number;
  interest_rate: number; // in %
  emi_amount?: number;
  tenure_months?: number;
  remaining_months?: number;
  start_date: string;
  next_due_date: string;
  lender?: string;
  account_number_last4?: string;
  is_active: boolean;
}

export interface RecurringPayment {
  id: string;
  user_id?: string;
  name: string;
  amount: number;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  next_due_date: string;
  category_id?: string;
  account_id?: string;
  payment_method?: string;
  is_active: boolean;
}

export interface NotificationItem {
  id: string;
  user_id?: string;
  title: string;
  message: string;
  type:
    | 'budget_alert'
    | 'upcoming_bill'
    | 'sip_due'
    | 'goal_milestone'
    | 'spending_leak'
    | 'debt_reminder'
    | 'general';
  priority: 'low' | 'normal' | 'high';
  is_read: boolean;
  created_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url?: string;
  phone?: string;
  monthly_income: number;
  currency: string;
  locale: string;
  financial_year_start: number; // 3 = April (0-indexed)
  subscription_tier: 'free' | 'premium';
  subscription_expires_at?: string;
}

export interface SpendingLeak {
  id: string;
  title: string;
  description: string;
  monthly_impact: number;
  severity: 'high' | 'medium' | 'low';
  category: string;
  recommendation: string;
}

export interface FinancialHealthScore {
  total: number; // 0-100
  rating: 'Exceptional' | 'Strong' | 'Moderate' | 'At Risk' | 'Critical';
  savings_rate_score: number; // 0-25
  emergency_fund_score: number; // 0-25
  debt_to_income_score: number; // 0-20
  investment_ratio_score: number; // 0-20
  budget_discipline_score: number; // 0-10
  breakdown: {
    savings_rate_actual: number;
    emergency_months_actual: number;
    dti_percent_actual: number;
    investment_networth_actual: number;
    budget_adherence_actual: number;
  };
}

export interface SafeToSpendMetric {
  daily: number;
  weekly: number;
  monthly_remaining: number;
  days_left_in_month: number;
  buffer_deducted: number;
  upcoming_obligations: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  suggestions?: string[];
  data_snapshot?: {
    net_worth?: number;
    monthly_burn?: number;
    top_category?: string;
  };
}
