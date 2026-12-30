'use client';

import React from 'react';
import {
  PieChart as PieIcon,
  AlertTriangle,
  Flame,
  ShoppingBag,
  Utensils,
  Fuel,
  ArrowUpRight,
  TrendingDown,
  Sparkles,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR } from '@/lib/utils/formatters';
import Link from 'next/link';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function SpendingAnalyticsPage() {
  const { transactions, spendingLeaks, categories } = useFinance();

  const expenseTxns = transactions.filter((t) => t.type === 'expense');
  const totalExpense = expenseTxns.reduce((sum, t) => sum + t.amount, 0);

  // Group by category
  const categoryTotals: Record<string, { total: number; count: number; name: string; color: string }> = {};

  expenseTxns.forEach((tx) => {
    const catId = tx.category_id || 'cat-other';
    const catMeta = categories.find((c) => c.id === catId);
    if (!categoryTotals[catId]) {
      categoryTotals[catId] = {
        total: 0,
        count: 0,
        name: catMeta?.name || 'Other Expenses',
        color: catMeta?.color || '#94a3b8',
      };
    }
    categoryTotals[catId].total += tx.amount;
    categoryTotals[catId].count += 1;
  });

  const sortedCategories = Object.entries(categoryTotals)
    .map(([id, data]) => ({ id, ...data, percentage: (data.total / (totalExpense || 1)) * 100 }))
    .sort((a, b) => b.total - a.total);

  // Top Merchants
  const merchantTotals: Record<string, number> = {};
  expenseTxns.forEach((tx) => {
    const name = tx.description.split('-')[0].split('—')[0].trim();
    merchantTotals[name] = (merchantTotals[name] || 0) + tx.amount;
  });

  const topMerchants = Object.entries(merchantTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Daily spend computed from real expense transactions
  const dailySpendData = React.useMemo(() => {
    const byDay: Record<string, number> = {};
    expenseTxns.forEach((tx) => {
      const dayLabel = tx.date.slice(5); // MM-DD
      byDay[dayLabel] = (byDay[dayLabel] || 0) + tx.amount;
    });
    return Object.entries(byDay)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([day, spend]) => ({ day, spend }));
  }, [expenseTxns]);

  const activeDaysCount = dailySpendData.length || 1;
  const currentMonthLabel = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Spending Analytics &amp; Leaks
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Deep forensic breakdown of your lifestyle, discretionary vs essential expenses.
            </p>
          </div>

          <Link href="/assistant">
            <GlassButton variant="primary" size="sm" icon={<Sparkles className="w-3.5 h-3.5" />}>
              Get AI Spending Analysis
            </GlassButton>
          </Link>
        </div>

        {/* Leak Detection Spotlight Panel */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Detected Spending Leaks &amp; Micro-Drains
            </h3>
          </div>

          {spendingLeaks.length === 0 ? (
            <GlassCard className="!p-5 text-center">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                No spending leaks detected yet.
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                As you log transactions, AURELIA will automatically scan for micro-UPI drains, subscription bloat, and category spikes.
              </p>
            </GlassCard>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {spendingLeaks.map((leak) => (
              <GlassCard key={leak.id} className="flex flex-col justify-between border-amber-300 dark:border-amber-500/20 bg-amber-50/70 dark:bg-amber-500/[0.03]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-amber-800 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-300 dark:border-amber-500/20">
                      {leak.category}
                    </span>
                    <span className="text-xs font-extrabold text-rose-700 dark:text-rose-400">
                      ~{formatINR(leak.monthly_impact)}/mo
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                    {leak.title}
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                    {leak.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/10 text-[11px] text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">Fix: </span>
                  {leak.recommendation}
                </div>
              </GlassCard>
            ))}
          </div>
          )}
        </div>

        {/* Daily Spending Velocity Chart */}
        <GlassCard className="!p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Daily Outflow Rhythm ({currentMonthLabel})
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Daily expense velocity across your recorded transactions.
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Avg Active Day: {formatINR(totalExpense / activeDaysCount)}
            </span>
          </div>

          {dailySpendData.length === 0 ? (
            <div className="h-56 w-full flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-white/10 rounded-2xl text-center p-6">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No expense data to chart</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Log your expenses to see your daily spending rhythm.</p>
            </div>
          ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySpendData}>
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.92)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                  formatter={(v: any) => formatINR(Number(v))}
                />
                <Bar dataKey="spend" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          )}
        </GlassCard>

        {/* Category Breakdown & Top Merchants */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Category-wise Breakdown */}
          <GlassCard className="lg:col-span-2 !p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Category Distribution
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">Where every rupee went</p>
              </div>
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Total: {formatINR(totalExpense)}
              </span>
            </div>

            {sortedCategories.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">No categorized expenses recorded yet.</p>
            ) : (
            <div className="space-y-4 divide-y divide-slate-200 dark:divide-white/10">
              {sortedCategories.map((cat) => (
                <div key={cat.id} className="pt-3 first:pt-0 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span className="font-semibold text-slate-900 dark:text-slate-200">{cat.name}</span>
                      <span className="text-slate-600 dark:text-slate-400 text-[10px]">({cat.count} txns)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-600 dark:text-slate-400 text-[11px]">{cat.percentage.toFixed(1)}%</span>
                      <span className="font-bold text-slate-900 dark:text-white">{formatINR(cat.total)}</span>
                    </div>
                  </div>
                  <ProgressBar value={cat.percentage} color="bg-indigo-500" height="h-1.5" />
                </div>
              ))}
            </div>
            )}
          </GlassCard>

          {/* Top Vendors & Merchants */}
          <GlassCard className="!p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Top Payees &amp; Merchants
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">Most frequent payment recipients</p>
            </div>

            {topMerchants.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">No merchant data yet.</p>
            ) : (
            <div className="space-y-3">
              {topMerchants.map(([name, amount], index) => (
                <div key={name} className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 font-bold text-[10px] flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-slate-200 truncate max-w-[130px]">
                      {name}
                    </span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatINR(amount)}
                  </span>
                </div>
              ))}
            </div>
            )}
          </GlassCard>
        </div>
      </div>
    </DashboardShell>
  );
}
