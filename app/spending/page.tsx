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

  // Daily spend mock rhythm for current month
  const dailySpendData = [
    { day: '01', spend: 2400 },
    { day: '02', spend: 1420 },
    { day: '03', spend: 860 },
    { day: '04', spend: 3200 },
    { day: '05', spend: 43800 }, // SIP + EMI day
    { day: '06', spend: 6409 },
    { day: '07', spend: 1200 },
  ];

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Spending Analytics & Leaks
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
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
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              Detected Spending Leaks & Micro-Drains
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {spendingLeaks.map((leak) => (
              <GlassCard key={leak.id} className="flex flex-col justify-between border-amber-500/20 bg-amber-500/[0.03]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      {leak.category}
                    </span>
                    <span className="text-xs font-extrabold text-rose-600 dark:text-rose-400">
                      ~{formatINR(leak.monthly_impact)}/mo
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white mt-2">
                    {leak.title}
                  </h4>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                    {leak.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-200/50 dark:border-white/5 text-[11px] text-zinc-700 dark:text-zinc-300">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">Fix: </span>
                  {leak.recommendation}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Daily Spending Velocity Chart */}
        <GlassCard className="!p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                Daily Outflow Rhythm (November 2026)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Notice spikes around the 5th due to scheduled SIPs and vehicle EMIs.
              </p>
            </div>
            <span className="text-xs font-semibold text-zinc-500">
              Avg Daily: {formatINR(totalExpense / 7)}
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySpendData}>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(v: any) => formatINR(Number(v))}
                />
                <Bar dataKey="spend" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Category Breakdown & Top Merchants */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Category-wise Breakdown */}
          <GlassCard className="lg:col-span-2 !p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Category Distribution
                </h3>
                <p className="text-xs text-zinc-400">Where every rupee went this month</p>
              </div>
              <span className="text-xs font-bold text-zinc-900 dark:text-white">
                Total: {formatINR(totalExpense)}
              </span>
            </div>

            <div className="space-y-4 divide-y divide-zinc-200/40 dark:divide-white/5">
              {sortedCategories.map((cat) => (
                <div key={cat.id} className="pt-3 first:pt-0 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200">{cat.name}</span>
                      <span className="text-zinc-400 text-[10px]">({cat.count} txns)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-400 text-[11px]">{cat.percentage.toFixed(1)}%</span>
                      <span className="font-bold text-zinc-900 dark:text-white">{formatINR(cat.total)}</span>
                    </div>
                  </div>
                  <ProgressBar value={cat.percentage} color="bg-indigo-500" height="h-1.5" />
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Top Vendors & Merchants */}
          <GlassCard className="!p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                Top Payees & Merchants
              </h3>
              <p className="text-xs text-zinc-400">Most frequent payment recipients</p>
            </div>

            <div className="space-y-3">
              {topMerchants.map(([name, amount], index) => (
                <div key={name} className="p-3 rounded-xl bg-zinc-100/50 dark:bg-white/5 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-500 font-bold text-[10px] flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate max-w-[130px]">
                      {name}
                    </span>
                  </div>
                  <span className="font-bold text-zinc-900 dark:text-white">
                    {formatINR(amount)}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </DashboardShell>
  );
}
