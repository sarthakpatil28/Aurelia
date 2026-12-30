'use client';

import React, { useState } from 'react';
import {
  Target,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR } from '@/lib/utils/formatters';
import { AddBudgetModal } from '@/components/modals/add-budget-modal';

export default function BudgetsPage() {
  const { budgets, transactions, categories, deleteBudget } = useFinance();
  const [isAddBudgetOpen, setIsAddBudgetOpen] = useState(false);

  // Compute spend per category for current month
  const categorySpendMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      if (t.category_id) {
        categorySpendMap[t.category_id] = (categorySpendMap[t.category_id] || 0) + t.amount;
      }
    });

  const totalBudgeted = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpentInBudgeted = budgets.reduce((sum, b) => sum + (categorySpendMap[b.category_id] || 0), 0);
  const overallUtilization = totalBudgeted > 0 ? (totalSpentInBudgeted / totalBudgeted) * 100 : 0;

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Budget Discipline
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Monthly expenditure envelopes, threshold alerts, and surplus rollover.
            </p>
          </div>

          <GlassButton
            variant="primary"
            size="sm"
            onClick={() => setIsAddBudgetOpen(true)}
            icon={<Plus className="w-3.5 h-3.5" />}
          >
            Create Category Budget
          </GlassButton>
        </div>

        {/* Aggregate Budget Health Card */}
        <GlassCard className="!p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-white/5 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase text-slate-600">Overall Monthly Envelope</span>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {formatINR(totalSpentInBudgeted)}{' '}
                <span className="text-sm font-medium text-slate-600">of {formatINR(totalBudgeted)} Limit</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-600">Total Available Cushion</span>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {formatINR(Math.max(0, totalBudgeted - totalSpentInBudgeted))}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 font-medium">Aggregated Utilization ({overallUtilization.toFixed(1)}%)</span>
              <span className="text-slate-800 dark:text-slate-200 font-bold">
                {overallUtilization <= 80 ? 'Within Safe Limits' : 'Approaching Threshold'}
              </span>
            </div>
            <ProgressBar
              value={overallUtilization}
              color={overallUtilization > 90 ? 'bg-rose-500' : overallUtilization > 75 ? 'bg-amber-500' : 'bg-emerald-500'}
              height="h-2.5"
            />
          </div>
        </GlassCard>

        {/* Individual Category Budgets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((budget) => {
            const spent = categorySpendMap[budget.category_id] || 0;
            const percentage = Math.min(100, (spent / budget.amount) * 100);
            const remaining = Math.max(0, budget.amount - spent);
            const isWarning = percentage >= budget.alert_threshold;
            const isExceeded = spent > budget.amount;
            const categoryMeta = categories.find((c) => c.id === budget.category_id);

            return (
              <GlassCard key={budget.id} className="relative group flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-600">
                        {categoryMeta?.name || 'Category'}
                      </span>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {budget.name}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1">
                      {isExceeded ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                          Exceeded
                        </span>
                      ) : isWarning ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                          {percentage.toFixed(0)}% Used
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          Healthy
                        </span>
                      )}

                      <button
                        onClick={() => deleteBudget(budget.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-600 hover:text-red-500 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Amounts */}
                  <div className="mt-4 flex items-baseline justify-between text-xs">
                    <span className="text-slate-600">
                      Spent: <b className="text-slate-900 dark:text-white font-bold">{formatINR(spent)}</b>
                    </span>
                    <span className="text-slate-600">
                      Remaining: <b className="text-emerald-600 dark:text-emerald-400 font-bold">{formatINR(remaining)}</b>
                    </span>
                  </div>

                  <div className="mt-2">
                    <ProgressBar
                      value={percentage}
                      color={isExceeded ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : 'bg-indigo-500'}
                    />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-600">
                  <span>Cap: {formatINR(budget.amount)}/month</span>
                  <span>Alert at {budget.alert_threshold}%</span>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>

      <AddBudgetModal
        isOpen={isAddBudgetOpen}
        onClose={() => setIsAddBudgetOpen(false)}
      />
    </DashboardShell>
  );
}
