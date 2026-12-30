'use client';

import React, { useState } from 'react';
import {
  TrendingUp,
  Plus,
  Trash2,
  PieChart as PieIcon,
  Shield,
  Coins,
  Building,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR, formatPercentage } from '@/lib/utils/formatters';
import { AddInvestmentModal } from '@/components/modals/add-investment-modal';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export default function InvestmentsPage() {
  const { investments, deleteInvestment } = useFinance();
  const [isAddInvestmentOpen, setIsAddInvestmentOpen] = useState(false);

  const totalInvested = investments.reduce((sum, i) => sum + i.invested_amount, 0);
  const totalCurrentValue = investments.reduce((sum, i) => sum + i.current_value, 0);
  const totalGain = totalCurrentValue - totalInvested;
  const overallReturnPercent = totalInvested > 0 ? (totalGain / totalInvested) * 100 : 0;

  // Asset class breakdown
  const typeMap: Record<string, number> = {};
  investments.forEach((inv) => {
    typeMap[inv.type] = (typeMap[inv.type] || 0) + inv.current_value;
  });

  const pieColors: Record<string, string> = {
    mutual_fund: '#6366f1',
    stock: '#3b82f6',
    gold: '#eab308',
    ppf: '#10b981',
    epf: '#06b6d4',
    nps: '#8b5cf6',
    fd: '#f97316',
    other: '#94a3b8',
  };

  const pieData = Object.entries(typeMap).map(([type, value]) => ({
    name: type.replace('_', ' ').toUpperCase(),
    value,
    color: pieColors[type] || '#94a3b8',
  }));

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'mutual_fund':
        return 'Mutual Fund (Equity)';
      case 'stock':
        return 'Direct Indian Stock';
      case 'gold':
        return 'Gold / SGB (Sovereign)';
      case 'ppf':
        return 'PPF (7.1% EEE Tax Free)';
      case 'epf':
        return 'EPFO (8.25% Retirement)';
      case 'nps':
        return 'NPS Tier-1 (80CCD)';
      case 'fd':
        return 'Fixed Deposit';
      default:
        return 'Other Asset';
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Investment Portfolio
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Indian mutual funds, direct equities, gold bonds, PPF, EPF and fixed income.
            </p>
          </div>

          <GlassButton
            variant="primary"
            size="sm"
            onClick={() => setIsAddInvestmentOpen(true)}
            icon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Investment Holding
          </GlassButton>
        </div>

        {/* Portfolio Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Total Capital Invested</span>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              {formatINR(totalInvested)}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Current Valuation</span>
            <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
              {formatINR(totalCurrentValue)}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Total Unrealized Gains</span>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1.5">
              <span>+{formatINR(totalGain)}</span>
              <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                +{overallReturnPercent.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Asset Class Allocation Pie Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="!p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Asset Class Allocation
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">Diversification breakdown</p>
            </div>

            <div className="h-52 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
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

            <div className="space-y-1 mt-2">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-700 dark:text-slate-300 text-[11px] truncate max-w-[120px]">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-white">{formatINR(item.value)}</span>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Holdings Detailed Table */}
          <GlassCard className="lg:col-span-2 !p-0 overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-white/5 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Investment Holdings ({investments.length} Assets)
              </h3>
              <span className="text-xs text-slate-600">Values updated manually</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-900/70 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-white/5">
                  <tr>
                    <th className="p-3.5 pl-5">Holding</th>
                    <th className="p-3.5">Asset Class</th>
                    <th className="p-3.5 text-right">Invested</th>
                    <th className="p-3.5 text-right">Current Value</th>
                    <th className="p-3.5 text-right">Returns</th>
                    <th className="p-3.5 pr-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                  {investments.map((inv) => {
                    const gain = inv.current_value - inv.invested_amount;
                    const gainPercent = inv.invested_amount > 0 ? (gain / inv.invested_amount) * 100 : 0;

                    return (
                      <tr key={inv.id} className="hover:bg-zinc-50/50 dark:hover:bg-white/[0.02] group">
                        <td className="p-3.5 pl-5">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {inv.name}
                          </div>
                          {inv.folio_or_symbol && (
                            <span className="text-[10px] text-slate-600">
                              {inv.folio_or_symbol}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/10">
                            {getTypeLabel(inv.type)}
                          </span>
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap font-medium text-slate-700 dark:text-slate-300">
                          {formatINR(inv.invested_amount)}
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap font-bold text-slate-900 dark:text-white">
                          {formatINR(inv.current_value)}
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap font-bold text-emerald-600 dark:text-emerald-400">
                          +{formatINR(gain)}
                          <div className="text-[10px]">({gainPercent.toFixed(1)}%)</div>
                        </td>
                        <td className="p-3.5 pr-5 text-right whitespace-nowrap">
                          <button
                            onClick={() => deleteInvestment(inv.id)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-600 hover:text-red-500 transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      </div>

      <AddInvestmentModal
        isOpen={isAddInvestmentOpen}
        onClose={() => setIsAddInvestmentOpen(false)}
      />
    </DashboardShell>
  );
}
