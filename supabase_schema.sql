-- ==============================================================================
-- AURELIA — Master Database Schema for Supabase PostgreSQL
-- Includes: Extensions, Tables, Foreign Keys, RLS Policies, Triggers & Seed Data
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 2. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  monthly_income NUMERIC(15,2) DEFAULT 0,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  locale TEXT NOT NULL DEFAULT 'en-IN',
  financial_year_start SMALLINT NOT NULL DEFAULT 3, -- 3 = April (0-indexed month)
  subscription_tier TEXT NOT NULL DEFAULT 'free' CHECK (subscription_tier IN ('free', 'premium')),
  subscription_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- 3. Accounts Table (Bank, Cash, Credit Card, Investment, Wallet)
CREATE TABLE IF NOT EXISTS public.accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('bank', 'cash', 'credit_card', 'investment', 'wallet')),
  balance NUMERIC(15,2) NOT NULL DEFAULT 0,
  credit_limit NUMERIC(15,2) DEFAULT 0,
  billing_cycle_day SMALLINT DEFAULT 1,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  bank_name TEXT,
  account_number_last4 CHAR(4),
  color TEXT DEFAULT '#3b82f6',
  icon TEXT DEFAULT 'landmark',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  include_in_net_worth BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON public.accounts(user_id);
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own accounts" ON public.accounts FOR ALL USING (auth.uid() = user_id);

-- 4. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- NULL means default system category
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
  icon TEXT NOT NULL DEFAULT 'circle',
  color TEXT NOT NULL DEFAULT '#6366f1',
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_user_id ON public.categories(user_id);
CREATE INDEX IF NOT EXISTS idx_categories_type ON public.categories(type);
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own and system categories" ON public.categories FOR SELECT USING (user_id IS NULL OR auth.uid() = user_id);
CREATE POLICY "Users manage own categories" ON public.categories FOR ALL USING (auth.uid() = user_id);

-- 5. Transactions Table
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE RESTRICT,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  description TEXT NOT NULL,
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  date DATE NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'upi' CHECK (
    payment_method IN ('cash', 'upi', 'debit_card', 'credit_card', 'bank_transfer', 'other')
  ),
  reference_number TEXT,
  to_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  is_recurring BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON public.transactions(user_id, category_id);
CREATE INDEX IF NOT EXISTS idx_transactions_account ON public.transactions(user_id, account_id);
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own transactions" ON public.transactions FOR ALL USING (auth.uid() = user_id);

-- 6. Budgets Table
CREATE TABLE IF NOT EXISTS public.budgets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  period TEXT NOT NULL DEFAULT 'monthly' CHECK (period IN ('monthly', 'yearly')),
  start_date DATE NOT NULL,
  end_date DATE,
  rollover BOOLEAN NOT NULL DEFAULT FALSE,
  alert_threshold NUMERIC(5,2) NOT NULL DEFAULT 80 CHECK (alert_threshold BETWEEN 0 AND 100),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_budgets_user_id ON public.budgets(user_id);
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own budgets" ON public.budgets FOR ALL USING (auth.uid() = user_id);

-- 7. Savings Goals Table
CREATE TABLE IF NOT EXISTS public.savings_goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  target_amount NUMERIC(15,2) NOT NULL CHECK (target_amount > 0),
  current_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
  target_date DATE,
  icon TEXT DEFAULT 'target',
  color TEXT DEFAULT '#3b82f6',
  is_achieved BOOLEAN NOT NULL DEFAULT FALSE,
  is_emergency_fund BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_savings_goals_user_id ON public.savings_goals(user_id);
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own savings goals" ON public.savings_goals FOR ALL USING (auth.uid() = user_id);

-- 8. Investments Table
CREATE TABLE IF NOT EXISTS public.investments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN (
    'mutual_fund', 'stock', 'etf', 'gold', 'ppf', 'epf', 'nps', 'fd', 'rd', 'other'
  )),
  invested_amount NUMERIC(15,2) NOT NULL CHECK (invested_amount >= 0),
  current_value NUMERIC(15,2) NOT NULL DEFAULT 0,
  units NUMERIC(20,6),
  purchase_date DATE NOT NULL,
  folio_or_symbol TEXT,
  expected_return_rate NUMERIC(5,2) DEFAULT 12.0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_investments_user_id ON public.investments(user_id);
ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own investments" ON public.investments FOR ALL USING (auth.uid() = user_id);

-- 9. Systematic Investment Plans (SIPs) Table
CREATE TABLE IF NOT EXISTS public.sips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  fund_name TEXT NOT NULL,
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  frequency TEXT NOT NULL DEFAULT 'monthly' CHECK (frequency IN ('weekly', 'monthly', 'quarterly')),
  day_of_month SMALLINT NOT NULL DEFAULT 5 CHECK (day_of_month BETWEEN 1 AND 31),
  start_date DATE NOT NULL,
  end_date DATE,
  step_up_percent NUMERIC(5,2) DEFAULT 10,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'cancelled')),
  account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sips_user_id ON public.sips(user_id);
ALTER TABLE public.sips ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own sips" ON public.sips FOR ALL USING (auth.uid() = user_id);

-- 10. Liabilities & Loans Table
CREATE TABLE IF NOT EXISTS public.liabilities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN (
    'home_loan', 'personal_loan', 'vehicle_loan', 'education_loan', 'credit_card_outstanding', 'other'
  )),
  principal_amount NUMERIC(15,2) NOT NULL CHECK (principal_amount > 0),
  outstanding_amount NUMERIC(15,2) NOT NULL CHECK (outstanding_amount >= 0),
  interest_rate NUMERIC(6,3) NOT NULL CHECK (interest_rate >= 0),
  emi_amount NUMERIC(15,2) CHECK (emi_amount > 0),
  tenure_months INTEGER CHECK (tenure_months > 0),
  remaining_months INTEGER CHECK (remaining_months >= 0),
  start_date DATE NOT NULL,
  next_due_date DATE NOT NULL,
  lender TEXT,
  account_number_last4 CHAR(4),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_liabilities_user_id ON public.liabilities(user_id);
ALTER TABLE public.liabilities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own liabilities" ON public.liabilities FOR ALL USING (auth.uid() = user_id);

-- 11. Subscriptions & Recurring Payments Table
CREATE TABLE IF NOT EXISTS public.recurring_payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'quarterly', 'yearly')),
  next_due_date DATE NOT NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  payment_method TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recurring_user_id ON public.recurring_payments(user_id);
ALTER TABLE public.recurring_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own recurring payments" ON public.recurring_payments FOR ALL USING (auth.uid() = user_id);

-- 12. Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN (
    'budget_alert', 'upcoming_bill', 'sip_due', 'goal_milestone', 'spending_leak', 'debt_reminder', 'general'
  )),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id, is_read, created_at DESC);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id);

-- Trigger to update updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_current_timestamp_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER trg_accounts_updated_at BEFORE UPDATE ON public.accounts FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER trg_transactions_updated_at BEFORE UPDATE ON public.transactions FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER trg_budgets_updated_at BEFORE UPDATE ON public.budgets FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER trg_savings_goals_updated_at BEFORE UPDATE ON public.savings_goals FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER trg_investments_updated_at BEFORE UPDATE ON public.investments FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER trg_sips_updated_at BEFORE UPDATE ON public.sips FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER trg_liabilities_updated_at BEFORE UPDATE ON public.liabilities FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER trg_recurring_payments_updated_at BEFORE UPDATE ON public.recurring_payments FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

-- Seed Default Categories
INSERT INTO public.categories (id, user_id, name, type, icon, color) VALUES
  (uuid_generate_v4(), NULL, 'Salary', 'income', 'briefcase', '#10b981'),
  (uuid_generate_v4(), NULL, 'Freelance & Consulting', 'income', 'laptop', '#3b82f6'),
  (uuid_generate_v4(), NULL, 'Dividends & Interest', 'income', 'trending-up', '#8b5cf6'),
  (uuid_generate_v4(), NULL, 'Rental Income', 'income', 'home', '#f59e0b'),
  (uuid_generate_v4(), NULL, 'Groceries & Daily Needs', 'expense', 'shopping-cart', '#f97316'),
  (uuid_generate_v4(), NULL, 'Dining & Food Delivery', 'expense', 'utensils', '#ef4444'),
  (uuid_generate_v4(), NULL, 'Housing & Rent', 'expense', 'home', '#6366f1'),
  (uuid_generate_v4(), NULL, 'Utilities & Electricity', 'expense', 'zap', '#06b6d4'),
  (uuid_generate_v4(), NULL, 'Fuel & Commute', 'expense', 'fuel', '#eab308'),
  (uuid_generate_v4(), NULL, 'Shopping & Electronics', 'expense', 'shopping-bag', '#ec4899'),
  (uuid_generate_v4(), NULL, 'Entertainment & OTT', 'expense', 'tv', '#8b5cf6'),
  (uuid_generate_v4(), NULL, 'Healthcare & Pharmacy', 'expense', 'heart-pulse', '#14b8a6'),
  (uuid_generate_v4(), NULL, 'Insurance Premiums', 'expense', 'shield', '#64748b'),
  (uuid_generate_v4(), NULL, 'EMI & Loan Repayments', 'expense', 'landmark', '#dc2626'),
  (uuid_generate_v4(), NULL, 'Investments & SIPs', 'expense', 'chart-bar', '#10b981'),
  (uuid_generate_v4(), NULL, 'Other Expenses', 'expense', 'more-horizontal', '#94a3b8')
ON CONFLICT DO NOTHING;
