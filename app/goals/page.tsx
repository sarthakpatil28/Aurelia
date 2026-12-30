'use client';

import React, { useState } from 'react';
import {
  ShieldAlert,
  Target,
  Plus,
  Plane,
  Car,
  Home,
  CheckCircle2,
  Trash2,
  DollarSign,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { GlassInput } from '@/components/ui/glass-input';
import { GlassModal } from '@/components/ui/glass-modal';
import { ProgressBar } from '@/components/ui/progress-bar';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR, formatDateIN } from '@/lib/utils/formatters';
import { AddGoalModal } from '@/components/modals/add-goal-modal';

export default function GoalsPage() {
  const { goals, netWorthSummary, monthlyCashflow, contributeToGoal, deleteGoal } = useFinance();
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);

  // Contribute Modal State
  const [contributeGoalId, setContributeGoalId] = useState<string | null>(null);
  const [contributeAmount, setContributeAmount] = useState('');

  const monthlyBurn = monthlyCashflow.expenses || 78420;
  const liquidCash = netWorthSummary.liquidCash;
  const runwayMonths = (liquidCash / (monthlyBurn || 1)).toFixed(1);

  const emergencyGoal = goals.find((g) => g.is_emergency_fund);
  const otherGoals = goals.filter((g) => !g.is_emergency_fund);

  const handleContributeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contributeGoalId) return;
    const amt = parseFloat(contributeAmount);
    if (!amt || amt <= 0) return;

    contributeToGoal(contributeGoalId, amt);
    setContributeAmount('');
    setContributeGoalId(null);
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Goals & Emergency Fund Planner
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Guaranteed liquidity runway and milestone-based wealth accumulation.
            </p>
          </div>

          <GlassButton
            variant="primary"
            size="sm"
            onClick={() => setIsAddGoalOpen(true)}
            icon={<Plus className="w-3.5 h-3.5" />}
          >
            Create Savings Goal
          </GlassButton>
        </div>

        {/* Emergency Fund Hero Banner */}
        <GlassCard className="!p-6 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent border-emerald-500/25">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-white/10">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                  <ShieldAlert className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Emergency Liquidity Fortress
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {runwayMonths} Months of Expenses Protected
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 max-w-xl">
                Based on your current burn of {formatINR(monthlyBurn)}/month, your liquid bank reserves ({formatINR(liquidCash)}) cover your household completely without needing debt.
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-600">Recommended 6-Mo Reserve</span>
              <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                {formatINR(monthlyBurn * 6)}
              </div>
            </div>
          </div>

          {emergencyGoal && (
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-600">Fund Progress: {formatINR(emergencyGoal.current_amount)} of {formatINR(emergencyGoal.target_amount)}</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  {((emergencyGoal.current_amount / emergencyGoal.target_amount) * 100).toFixed(0)}% Funded
                </span>
              </div>
              <ProgressBar
                value={(emergencyGoal.current_amount / emergencyGoal.target_amount) * 100}
                color="bg-emerald-500"
                height="h-2.5"
              />
            </div>
          )}
        </GlassCard>

        {/* Milestone Goals Grid */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-500" /> Milestone Wealth Targets
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {otherGoals.map((goal) => {
              const percentage = Math.min(100, (goal.current_amount / goal.target_amount) * 100);
              const remaining = Math.max(0, goal.target_amount - goal.current_amount);

              return (
                <GlassCard key={goal.id} className="relative group flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500">
                          <Target className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {goal.name}
                          </h4>
                          {goal.target_date && (
                            <span className="text-[11px] text-slate-600">
                              Target: {formatDateIN(goal.target_date)}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-600 hover:text-red-500 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {goal.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 line-clamp-2">
                        {goal.description}
                      </p>
                    )}

                    <div className="mt-4 space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {formatINR(goal.current_amount)}
                        </span>
                        <span className="text-slate-600">
                          Goal: {formatINR(goal.target_amount)}
                        </span>
                      </div>
                      <ProgressBar value={percentage} color="bg-indigo-500" />
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                    <span className="text-[11px] text-slate-600">
                      {remaining === 0 ? 'Goal Achieved! 🎉' : `Need ${formatINR(remaining)}`}
                    </span>
                    <button
                      onClick={() => setContributeGoalId(goal.id)}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Contribute
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      </div>

      {/* Contribute Funds Modal */}
      <GlassModal
        isOpen={Boolean(contributeGoalId)}
        onClose={() => setContributeGoalId(null)}
        title="Contribute to Goal"
        subtitle="Allocate savings directly toward this milestone"
      >
        <form onSubmit={handleContributeSubmit} className="space-y-4">
          <GlassInput
            label="Contribution Amount (₹)"
            type="number"
            required
            placeholder="e.g. 10000"
            value={contributeAmount}
            onChange={(e) => setContributeAmount(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" variant="ghost" onClick={() => setContributeGoalId(null)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="primary">
              Confirm Contribution
            </GlassButton>
          </div>
        </form>
      </GlassModal>

      <AddGoalModal
        isOpen={isAddGoalOpen}
        onClose={() => setIsAddGoalOpen(false)}
      />
    </DashboardShell>
  );
}
