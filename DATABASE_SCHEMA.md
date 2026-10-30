# AURELIA — Database Schema
## Supabase / PostgreSQL

All tables use `auth.uid()` in RLS policies. Service role key is never exposed to the client.

---

## Extensions Required

```sql
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- for text search on transactions
```

---

## Table: profiles

```sql
create table profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  full_name text,
  avatar_url text,
  phone text,
  date_of_birth date,
  monthly_income numeric(15,2) default 0,
  currency char(3) not null default 'INR',
  locale text not null default 'en-IN',
  financial_year_start smallint not null default 3, -- 3 = April (0-indexed month)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS
alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = user_id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = user_id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = user_id);
```

---

## Table: accounts

```sql
create table accounts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('bank', 'cash', 'credit_card', 'investment', 'wallet')),
  balance numeric(15,2) not null default 0,
  currency char(3) not null default 'INR',
  bank_name text,
  account_number_last4 char(4),
  color text default '#6366f1',
  icon text default 'wallet',
  is_active boolean not null default true,
  include_in_net_worth boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_accounts_user_id on accounts(user_id);

alter table accounts enable row level security;
create policy "Users manage own accounts" on accounts for all using (auth.uid() = user_id);
```

---

## Table: categories

```sql
create table categories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade, -- null = system category
  name text not null,
  type text not null check (type in ('income', 'expense', 'transfer')),
  icon text not null default 'circle',
  color text not null default '#6366f1',
  parent_id uuid references categories(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_categories_user_id on categories(user_id);
create index idx_categories_type on categories(type);

alter table categories enable row level security;
create policy "Users see own + system categories" on categories
  for select using (user_id is null or auth.uid() = user_id);
create policy "Users manage own categories" on categories
  for all using (auth.uid() = user_id);
```

---

## System Category Seed Data

```sql
-- Income categories
insert into categories (id, user_id, name, type, icon, color) values
  (uuid_generate_v4(), null, 'Salary', 'income', 'briefcase', '#10b981'),
  (uuid_generate_v4(), null, 'Freelance', 'income', 'laptop', '#3b82f6'),
  (uuid_generate_v4(), null, 'Business', 'income', 'store', '#8b5cf6'),
  (uuid_generate_v4(), null, 'Investment Returns', 'income', 'trending-up', '#6366f1'),
  (uuid_generate_v4(), null, 'Dividends', 'income', 'percent', '#06b6d4'),
  (uuid_generate_v4(), null, 'Interest', 'income', 'landmark', '#f59e0b'),
  (uuid_generate_v4(), null, 'Rental Income', 'income', 'home', '#84cc16'),
  (uuid_generate_v4(), null, 'Gift / Bonus', 'income', 'gift', '#ec4899'),
  (uuid_generate_v4(), null, 'Other Income', 'income', 'plus-circle', '#94a3b8');

-- Expense categories
insert into categories (id, user_id, name, type, icon, color) values
  (uuid_generate_v4(), null, 'Food & Dining', 'expense', 'utensils', '#ef4444'),
  (uuid_generate_v4(), null, 'Groceries', 'expense', 'shopping-cart', '#f97316'),
  (uuid_generate_v4(), null, 'Transportation', 'expense', 'car', '#eab308'),
  (uuid_generate_v4(), null, 'Fuel', 'expense', 'fuel', '#f59e0b'),
  (uuid_generate_v4(), null, 'Shopping', 'expense', 'shopping-bag', '#8b5cf6'),
  (uuid_generate_v4(), null, 'Entertainment', 'expense', 'tv', '#6366f1'),
  (uuid_generate_v4(), null, 'Healthcare', 'expense', 'heart-pulse', '#ec4899'),
  (uuid_generate_v4(), null, 'Education', 'expense', 'graduation-cap', '#3b82f6'),
  (uuid_generate_v4(), null, 'Utilities', 'expense', 'zap', '#10b981'),
  (uuid_generate_v4(), null, 'Rent / EMI', 'expense', 'home', '#14b8a6'),
  (uuid_generate_v4(), null, 'Insurance', 'expense', 'shield', '#64748b'),
  (uuid_generate_v4(), null, 'Travel', 'expense', 'plane', '#0ea5e9'),
  (uuid_generate_v4(), null, 'Personal Care', 'expense', 'sparkles', '#d946ef'),
  (uuid_generate_v4(), null, 'Subscriptions', 'expense', 'refresh-cw', '#f43f5e'),
  (uuid_generate_v4(), null, 'Investments', 'expense', 'trending-up', '#22c55e'),
  (uuid_generate_v4(), null, 'Taxes', 'expense', 'receipt', '#78716c'),
  (uuid_generate_v4(), null, 'Gifts & Donations', 'expense', 'gift', '#a855f7'),
  (uuid_generate_v4(), null, 'Other Expenses', 'expense', 'more-horizontal', '#94a3b8');
```

---

## Table: transactions

```sql
create table transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references accounts(id) on delete restrict,
  category_id uuid references categories(id) on delete set null,
  type text not null check (type in ('income', 'expense', 'transfer')),
  amount numeric(15,2) not null check (amount > 0),
  description text not null,
  notes text,
  tags text[] default '{}',
  date date not null,
  payment_method text not null default 'other' check (
    payment_method in ('cash', 'upi', 'debit_card', 'credit_card', 'bank_transfer', 'other')
  ),
  reference_number text,
  to_account_id uuid references accounts(id) on delete set null,
  is_recurring boolean not null default false,
  recurring_payment_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_transactions_user_id on transactions(user_id);
create index idx_transactions_date on transactions(user_id, date desc);
create index idx_transactions_category on transactions(user_id, category_id);
create index idx_transactions_account on transactions(user_id, account_id);
create index idx_transactions_type on transactions(user_id, type);
create index idx_transactions_description_trgm on transactions using gin(description gin_trgm_ops);

alter table transactions enable row level security;
create policy "Users manage own transactions" on transactions for all using (auth.uid() = user_id);
```

---

## Table: budgets

```sql
create table budgets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references categories(id) on delete cascade,
  name text not null,
  amount numeric(15,2) not null check (amount > 0),
  period text not null default 'monthly' check (period in ('monthly', 'yearly', 'custom')),
  start_date date not null,
  end_date date,
  rollover boolean not null default false,
  alert_threshold numeric(5,2) not null default 80 check (alert_threshold between 0 and 100),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_budgets_user_id on budgets(user_id);

alter table budgets enable row level security;
create policy "Users manage own budgets" on budgets for all using (auth.uid() = user_id);
```

---

## Table: savings_goals

```sql
create table savings_goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  target_amount numeric(15,2) not null check (target_amount > 0),
  current_amount numeric(15,2) not null default 0,
  target_date date,
  icon text default 'target',
  color text default '#3b82f6',
  is_achieved boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_savings_goals_user_id on savings_goals(user_id);

alter table savings_goals enable row level security;
create policy "Users manage own goals" on savings_goals for all using (auth.uid() = user_id);
```

---

## Table: goal_contributions

```sql
create table goal_contributions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references savings_goals(id) on delete cascade,
  amount numeric(15,2) not null,
  date date not null,
  notes text,
  created_at timestamptz not null default now()
);

create index idx_goal_contributions_goal_id on goal_contributions(goal_id);

alter table goal_contributions enable row level security;
create policy "Users manage own goal contributions" on goal_contributions for all using (auth.uid() = user_id);
```

---

## Table: investments

```sql
create table investments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in (
    'mutual_fund', 'stock', 'etf', 'index_fund', 'fd', 'rd',
    'gold', 'bonds', 'ppf', 'epf', 'nps', 'other'
  )),
  purchase_date date not null,
  invested_amount numeric(15,2) not null check (invested_amount >= 0),
  units numeric(20,6),
  purchase_price numeric(15,4),
  current_value numeric(15,2) not null default 0,
  current_price numeric(15,4),
  notes text,
  is_manual_valuation boolean not null default true,
  last_updated timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_investments_user_id on investments(user_id);

alter table investments enable row level security;
create policy "Users manage own investments" on investments for all using (auth.uid() = user_id);
```

---

## Table: investment_transactions

```sql
create table investment_transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  investment_id uuid not null references investments(id) on delete cascade,
  type text not null check (type in ('buy', 'sell', 'dividend', 'sip')),
  date date not null,
  units numeric(20,6),
  price numeric(15,4),
  amount numeric(15,2) not null,
  notes text,
  created_at timestamptz not null default now()
);

create index idx_inv_txn_investment_id on investment_transactions(investment_id);
create index idx_inv_txn_user_id on investment_transactions(user_id);

alter table investment_transactions enable row level security;
create policy "Users manage own investment txns" on investment_transactions for all using (auth.uid() = user_id);
```

---

## Table: sips

```sql
create table sips (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fund_name text not null,
  amount numeric(15,2) not null check (amount > 0),
  frequency text not null default 'monthly' check (frequency in ('weekly', 'monthly', 'quarterly')),
  start_date date not null,
  end_date date,
  next_date date,
  status text not null default 'active' check (status in ('active', 'paused', 'completed', 'cancelled')),
  folio_number text,
  investment_id uuid references investments(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_sips_user_id on sips(user_id);

alter table sips enable row level security;
create policy "Users manage own SIPs" on sips for all using (auth.uid() = user_id);
```

---

## Table: sip_installments

```sql
create table sip_installments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sip_id uuid not null references sips(id) on delete cascade,
  due_date date not null,
  paid_date date,
  amount numeric(15,2) not null,
  units numeric(20,6),
  nav numeric(15,4),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'skipped')),
  created_at timestamptz not null default now()
);

create index idx_sip_installments_sip_id on sip_installments(sip_id);

alter table sip_installments enable row level security;
create policy "Users manage own SIP installments" on sip_installments for all using (auth.uid() = user_id);
```

---

## Table: liabilities

```sql
create table liabilities (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in (
    'personal_loan', 'home_loan', 'vehicle_loan', 'education_loan', 'credit_card', 'other'
  )),
  principal_amount numeric(15,2) not null check (principal_amount > 0),
  outstanding_amount numeric(15,2) not null check (outstanding_amount >= 0),
  interest_rate numeric(6,3) not null check (interest_rate >= 0),
  emi_amount numeric(15,2) check (emi_amount > 0),
  tenure_months integer check (tenure_months > 0),
  remaining_months integer check (remaining_months >= 0),
  start_date date not null,
  next_due_date date not null,
  lender text,
  account_number_last4 char(4),
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_liabilities_user_id on liabilities(user_id);

alter table liabilities enable row level security;
create policy "Users manage own liabilities" on liabilities for all using (auth.uid() = user_id);
```

---

## Table: liability_payments

```sql
create table liability_payments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  liability_id uuid not null references liabilities(id) on delete cascade,
  payment_date date not null,
  amount numeric(15,2) not null,
  principal_component numeric(15,2),
  interest_component numeric(15,2),
  notes text,
  created_at timestamptz not null default now()
);

create index idx_liability_payments_liability_id on liability_payments(liability_id);

alter table liability_payments enable row level security;
create policy "Users manage own liability payments" on liability_payments for all using (auth.uid() = user_id);
```

---

## Table: recurring_payments

```sql
create table recurring_payments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  amount numeric(15,2) not null check (amount > 0),
  frequency text not null check (frequency in ('daily', 'weekly', 'monthly', 'quarterly', 'yearly')),
  next_due_date date not null,
  category_id uuid references categories(id) on delete set null,
  account_id uuid references accounts(id) on delete set null,
  payment_method text,
  url text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_recurring_payments_user_id on recurring_payments(user_id);

alter table recurring_payments enable row level security;
create policy "Users manage own recurring payments" on recurring_payments for all using (auth.uid() = user_id);
```

---

## Table: notifications

```sql
create table notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null check (type in (
    'budget_alert', 'upcoming_bill', 'sip_due', 'goal_milestone',
    'spending_anomaly', 'savings_milestone', 'debt_reminder', 'general'
  )),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  is_read boolean not null default false,
  action_url text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index idx_notifications_user_id on notifications(user_id, is_read, created_at desc);

alter table notifications enable row level security;
create policy "Users manage own notifications" on notifications for all using (auth.uid() = user_id);
```

---

## Table: financial_snapshots

```sql
create table financial_snapshots (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_month smallint not null check (period_month between 1 and 12),
  period_year smallint not null,
  total_income numeric(15,2) not null default 0,
  total_expenses numeric(15,2) not null default 0,
  total_savings numeric(15,2) not null default 0,
  savings_rate numeric(6,3),
  net_worth numeric(15,2),
  total_assets numeric(15,2),
  total_liabilities numeric(15,2),
  investment_value numeric(15,2),
  health_score numeric(5,2),
  category_breakdown jsonb,
  insights jsonb,
  created_at timestamptz not null default now(),
  unique(user_id, period_year, period_month)
);

create index idx_snapshots_user_id on financial_snapshots(user_id, period_year desc, period_month desc);

alter table financial_snapshots enable row level security;
create policy "Users manage own snapshots" on financial_snapshots for all using (auth.uid() = user_id);
```

---

## Table: user_preferences

```sql
create table user_preferences (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  theme text not null default 'light' check (theme in ('light', 'dark', 'system')),
  dashboard_widgets jsonb default '["net_worth","income_expense","budget","goals","recent_transactions"]',
  notification_budget_alerts boolean not null default true,
  notification_bill_reminders boolean not null default true,
  notification_sip_reminders boolean not null default true,
  notification_goal_milestones boolean not null default true,
  default_account_id uuid references accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table user_preferences enable row level security;
create policy "Users manage own preferences" on user_preferences for all using (auth.uid() = user_id);
```

---

## Triggers

```sql
-- Auto-update updated_at timestamp
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Apply to all relevant tables
create trigger trg_profiles_updated_at before update on profiles
  for each row execute function update_updated_at();
create trigger trg_accounts_updated_at before update on accounts
  for each row execute function update_updated_at();
create trigger trg_budgets_updated_at before update on budgets
  for each row execute function update_updated_at();
create trigger trg_savings_goals_updated_at before update on savings_goals
  for each row execute function update_updated_at();
create trigger trg_investments_updated_at before update on investments
  for each row execute function update_updated_at();
create trigger trg_sips_updated_at before update on sips
  for each row execute function update_updated_at();
create trigger trg_liabilities_updated_at before update on liabilities
  for each row execute function update_updated_at();
create trigger trg_recurring_payments_updated_at before update on recurring_payments
  for each row execute function update_updated_at();
create trigger trg_user_preferences_updated_at before update on user_preferences
  for each row execute function update_updated_at();

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (user_id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  
  insert into public.user_preferences (user_id)
  values (new.id);
  
  return new;
end;
$$ language plpgsql security definer;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
```
