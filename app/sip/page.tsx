'use client';

import React, { useState, useMemo } from 'react';
import {
  Repeat,
  Plus,
  Trash2,
  TrendingUp,
  Sparkles,
  Calendar,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { GlassInput } from '@/components/ui/glass-input';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR, formatCompactINR } from '@/lib/utils/formatters';
import { calculateSIP } from '@/lib/utils/financial-math';
import { AddSIPModal } from '@/components/modals/add-sip-modal';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function SIPPage() {
  const { sips, deleteSIP } = useFinance();
  const [isAddSIPOpen, setIsAddSIPOpen] = useState(false);

  // Calculator State
  const [monthlyInvest, setMonthlyInvest] = useState(25000);
  const [returnRate, setReturnRate] = useState(13);
  const [tenureYears, setTenureYears] = useState(15);
  const [stepUpPercent, setStepUpPercent] = useState(10);

  const sipCalculation = useMemo(() => {
    return calculateSIP({
      monthlyInvestment: monthlyInvest,
      annualRate: returnRate,
      tenureYears,
      annualStepUpPercent: stepUpPercent,
    });
  }, [monthlyInvest, returnRate, tenureYears, stepUpPercent]);

  const totalActiveSIPMonthly = sips.reduce((sum, s) => (s.status === 'active' ? sum + s.amount : sum), 0);

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              SIP Manager & Wealth Projections
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Active mutual fund SIP execution dates, step-up compounding & return projections.
            </p>
          </div>

          <GlassButton
            variant="primary"
            size="sm"
            onClick={() => setIsAddSIPOpen(true)}
            icon={<Plus className="w-3.5 h-3.5" />}
          >
            Create New SIP
          </GlassButton>
        </div>

        {/* Active SIPs Overview Card */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Repeat className="w-4 h-4 text-indigo-500" /> Active Systematic Mandates
            </h3>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Total Monthly Commitment: {formatINR(totalActiveSIPMonthly)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sips.map((sip) => (
              <GlassCard key={sip.id} className="relative group flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-500">
                        {sip.frequency} Mandate
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {sip.fund_name}
                      </h4>
                    </div>
                    <button
                      onClick={() => deleteSIP(sip.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-600 hover:text-red-500 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between">
                    <span className="text-xs text-slate-600">Installment</span>
                    <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {formatINR(sip.amount)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-600">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-600" /> Auto-debit: {sip.day_of_month}th
                  </span>
                  <span>Step-Up: +{sip.step_up_percent || 0}%/yr</span>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Step-Up SIP Simulator */}
        <GlassCard className="!p-6 bg-gradient-to-br from-indigo-500/[0.04] via-blue-500/[0.02] to-transparent border-indigo-500/20">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between pb-6 border-b border-slate-200 dark:border-white/10 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-indigo-500/20 text-indigo-500">
                  <Sparkles className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Indian Compounding Simulator
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                SIP & Annual Step-Up Return Projection
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Calculates monthly compound growth with optional annual percentage step-ups.
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-600">Projected Maturity Corpus</span>
              <div className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {formatINR(sipCalculation.maturityValue)}
              </div>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                ({formatCompactINR(sipCalculation.maturityValue)})
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
            {/* Interactive Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  <span>Monthly Investment</span>
                  <span className="text-indigo-600 dark:text-indigo-400">{formatINR(monthlyInvest)}</span>
                </div>
                <input
                  type="range"
                  min="2000"
                  max="150000"
                  step="1000"
                  value={monthlyInvest}
                  onChange={(e) => setMonthlyInvest(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  <span>Expected Annual Return (% p.a.)</span>
                  <span className="text-indigo-600 dark:text-indigo-400">{returnRate}%</span>
                </div>
                <input
                  type="range"
                  min="6"
                  max="20"
                  step="0.5"
                  value={returnRate}
                  onChange={(e) => setReturnRate(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  <span>Time Horizon</span>
                  <span className="text-indigo-600 dark:text-indigo-400">{tenureYears} Years</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="1"
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  <span>Annual Step-Up (%)</span>
                  <span className="text-indigo-600 dark:text-indigo-400">+{stepUpPercent}% / year</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={stepUpPercent}
                  onChange={(e) => setStepUpPercent(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              {/* Snapshot pills */}
              <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Invested:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formatINR(sipCalculation.totalInvested)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Estimated Gains:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">+{formatINR(sipCalculation.estimatedReturns)}</span>
                </div>
              </div>
            </div>

            {/* Projection Area Chart */}
            <div className="lg:col-span-2 h-72 flex flex-col justify-between">
              <div className="flex justify-between items-center text-xs text-slate-600 mb-2">
                <span>Wealth Compounding Timeline (Year 1 to {tenureYears})</span>
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Corpus Value
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sipCalculation.yearlyBreakdown}>
                    <defs>
                      <linearGradient id="sipGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(y) => `Yr ${y}`} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => formatCompactINR(v)} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        borderRadius: '12px',
                        fontSize: '11px',
                      }}
                      formatter={(v: any) => formatINR(Number(v))}
                    />
                    <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#sipGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      <AddSIPModal
        isOpen={isAddSIPOpen}
        onClose={() => setIsAddSIPOpen(false)}
      />
    </DashboardShell>
  );
}
