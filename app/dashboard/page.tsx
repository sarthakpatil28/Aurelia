'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  CreditCard,
  Landmark,
  Sparkles,
  ArrowRight,
  Plus,
  FileSpreadsheet,
  AlertTriangle,
  Receipt,
  Repeat,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { StatCard } from '@/components/ui/stat-card';
import { ProgressBar } from '@/components/ui/progress-bar';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR, formatCompactINR, formatDateIN, getFinancialYear } from '@/lib/utils/formatters';
import { CSVImportModal } from '@/components/modals/csv-import-modal';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function DashboardPage() {
  const {
    netWorthSummary,
    monthlyCashflow,
    safeToSpend,
    financialHealth,
    spendingLeaks,
    transactions,
    accounts,
    sips,
    liabilities,
    budgets,
    userProfile,
  } = useFinance();

  const [isCSVImportOpen, setIsCSVImportOpen] = useState(false);
  const { fyString } = getFinancialYear();

  // Prepare 6-month cash flow chart data
  const chartData = [
    { month: 'Jun', income: 210000, expense: 72000 },
    { month: 'Jul', income: 215000, expense: 84000 },
    { month: 'Aug', income: 220000, expense: 69000 },
    { month: 'Sep', income: 220000, expense: 75000 },
    { month: 'Oct', income: 225000, expense: 81000 },
    { month: 'Nov', income: monthlyCashflow.income || 225000, expense: monthlyCashflow.expenses || 78420 },
  ];

  // Prepare category allocation data
  const categorySpendMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      const cat = t.category_id || 'Other';
      categorySpendMap[cat] = (categorySpendMap[cat] || 0) + t.amount;
    });

  const pieColors = ['#6366f1', '#3b82f6', '#ec4899', '#f97316', '#10b981', '#eab308'];
  const pieData = Object.entries(categorySpendMap).slice(0, 5).map(([name, val], i) => ({
    name: name.replace('cat-', '').replace('-', ' ').toUpperCase(),
    value: val,
    color: pieColors[i % pieColors.length],
  }));

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Command Center
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                {fyString}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Welcome back, {userProfile.full_name}. Real-time liquidity, liabilities and wealth health.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={() => setIsCSVImportOpen(true)}
              icon={<FileSpreadsheet className="w-3.5 h-3.5 text-indigo-500" />}
            >
              Import CSV
            </GlassButton>
            <Link href="/assistant">
              <GlassButton
                variant="primary"
                size="sm"
                icon={<Sparkles className="w-3.5 h-3.5" />}
              >
                Ask AI Advisor
              </GlassButton>
            </Link>
          </div>
        </div>

        {/* Top 4 Financial KPI Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Net Worth"
            value={formatINR(netWorthSummary.netWorth)}
            subtitle={`Assets: ${formatCompactINR(netWorthSummary.totalAssets)} • Debt: ${formatCompactINR(netWorthSummary.totalLiabilities)}`}
            trend={{ value: '+14.8% YoY', isPositive: true }}
            icon={<TrendingUp className="w-5 h-5 text-indigo-500" />}
            iconBg="bg-indigo-500/10"
          />

          <StatCard
            title="Monthly Cash Flow"
            value={formatINR(monthlyCashflow.savings)}
            subtitle={`In: ${formatINR(monthlyCashflow.income)} • Out: ${formatINR(monthlyCashflow.expenses)}`}
            trend={{ value: `${monthlyCashflow.savingsRate.toFixed(1)}% Saved`, isPositive: monthlyCashflow.savingsRate > 20 }}
            icon={<Landmark className="w-5 h-5 text-emerald-500" />}
            iconBg="bg-emerald-500/10"
          />

          <StatCard
            title="Safe to Spend Daily"
            value={`${formatINR(safeToSpend.daily)}/day`}
            subtitle={`${safeToSpend.days_left_in_month} days left • ₹${formatINR(safeToSpend.monthly_remaining)} total`}
            icon={<ShieldCheck className="w-5 h-5 text-blue-500" />}
            iconBg="bg-blue-500/10"
          />

          <StatCard
            title="Financial Health Score"
            value={`${financialHealth.total}/100`}
            subtitle={`Status: ${financialHealth.rating} • 6.2 Mo Runway`}
            badge={
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                Tier-1
              </span>
            }
            icon={<ShieldAlert className="w-5 h-5 text-amber-500" />}
            iconBg="bg-amber-500/10"
          />
        </div>

        {/* Spending Leak Notification Alert (if any) */}
        {spendingLeaks.length > 0 && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-transparent border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">
                  {spendingLeaks[0].title} (~{formatINR(spendingLeaks[0].monthly_impact)}/mo impact)
                </h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                  {spendingLeaks[0].description}
                </p>
              </div>
            </div>
            <Link href="/spending">
              <GlassButton variant="secondary" size="sm" className="whitespace-nowrap">
                Inspect Leaks <ArrowRight className="w-3.5 h-3.5" />
              </GlassButton>
            </Link>
          </div>
        )}

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 6-Month Inflow vs Outflow Area Chart */}
          <GlassCard className="lg:col-span-2 !p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Cash Flow Trajectory (Last 6 Months)
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Monthly income credits vs total living expenditures
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Income
                </span>
                <span className="flex items-center gap-1.5 text-indigo-500 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Expenses
                </span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => formatINR(Number(val))}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#incomeGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#expenseGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Spending Allocation Pie Chart */}
          <GlassCard className="!p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Spending Breakdown
                </h3>
                <p className="text-xs text-zinc-400">Current Month</p>
              </div>
              <Link href="/spending" className="text-xs text-indigo-500 font-medium hover:underline">
                View All
              </Link>
            </div>

            <div className="h-48 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      borderRadius: '12px',
                      fontSize: '11px',
                    }}
                    formatter={(val: any) => formatINR(Number(val))}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-1.5 mt-2">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-zinc-600 dark:text-zinc-400 truncate max-w-[120px]">{item.name}</span>
                  </div>
                  <span className="font-semibold text-zinc-900 dark:text-white">{formatINR(item.value)}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Lower Two Column Section: Recent Ledger & Quick Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Transactions Ledger */}
          <GlassCard className="lg:col-span-2 !p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Recent Ledger Transactions
                </h3>
                <p className="text-xs text-zinc-400">Latest recorded income & expenses</p>
              </div>
              <Link
                href="/transactions"
                className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-1 hover:underline"
              >
                <span>Full Ledger</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-zinc-200/40 dark:divide-white/5">
              {transactions.slice(0, 6).map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        tx.type === 'income'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      <Receipt className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white truncate max-w-[200px] sm:max-w-xs">
                        {tx.description}
                      </div>
                      <div className="text-[11px] text-zinc-400 flex items-center gap-2 mt-0.5">
                        <span>{formatDateIN(tx.date)}</span>
                        <span>•</span>
                        <span className="uppercase text-[10px] font-medium">{tx.payment_method}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`text-xs sm:text-sm font-bold ${
                        tx.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-zinc-900 dark:text-white'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}{formatINR(tx.amount)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Quick Portfolio & Liabilities Snapshot */}
          <div className="space-y-4">
            {/* Active SIPs widget */}
            <GlassCard className="!p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Repeat className="w-4 h-4 text-indigo-500" /> Active Monthly SIPs
                </span>
                <Link href="/sip" className="text-[11px] text-indigo-500 hover:underline">
                  Manage
                </Link>
              </div>

              <div className="space-y-2.5">
                {sips.map((sip) => (
                  <div key={sip.id} className="p-2.5 rounded-xl bg-zinc-100/50 dark:bg-white/5 text-xs flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-zinc-800 dark:text-zinc-200 truncate max-w-[150px]">
                        {sip.fund_name}
                      </div>
                      <div className="text-[10px] text-zinc-400">Debit Day: {sip.day_of_month}th</div>
                    </div>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {formatINR(sip.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Loan EMIs widget */}
            <GlassCard className="!p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-rose-500" /> Active Loans & EMIs
                </span>
                <Link href="/liabilities" className="text-[11px] text-indigo-500 hover:underline">
                  Amortize
                </Link>
              </div>

              <div className="space-y-2.5">
                {liabilities.map((l) => (
                  <div key={l.id} className="p-2.5 rounded-xl bg-zinc-100/50 dark:bg-white/5 text-xs flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-zinc-800 dark:text-zinc-200 truncate max-w-[150px]">
                        {l.name}
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        Balance: {formatCompactINR(l.outstanding_amount)} @ {l.interest_rate}%
                      </div>
                    </div>
                    <span className="font-bold text-rose-600 dark:text-rose-400">
                      {formatINR(l.emi_amount)}/mo
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>

      {/* CSV Import Modal */}
      <CSVImportModal
        isOpen={isCSVImportOpen}
        onClose={() => setIsCSVImportOpen(false)}
      />
    </DashboardShell>
  );
}
