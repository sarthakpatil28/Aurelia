'use client';

import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Plus,
  Trash2,
  Calendar,
  Building,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Layers,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR, formatCompactINR } from '@/lib/utils/formatters';
import { calculateLoanEMI } from '@/lib/utils/financial-math';
import { AddLiabilityModal } from '@/components/modals/add-liability-modal';

export default function LiabilitiesPage() {
  const { liabilities, deleteLiability } = useFinance();
  const [isAddLiabilityOpen, setIsAddLiabilityOpen] = useState(false);

  // Selected Loan for Prepayment Simulator
  const [selectedLoanId, setSelectedLoanId] = useState<string>(liabilities[0]?.id || '');
  const [extraPrepayment, setExtraPrepayment] = useState<number>(5000);

  const selectedLoan = liabilities.find((l) => l.id === selectedLoanId) || liabilities[0];

  const totalOutstanding = liabilities.reduce((sum, l) => sum + l.outstanding_amount, 0);
  const totalMonthlyEMI = liabilities.reduce((sum, l) => sum + (l.emi_amount || 0), 0);

  // Prepayment Simulation Calculations
  const simulation = useMemo(() => {
    if (!selectedLoan) return null;
    return calculateLoanEMI({
      principal: selectedLoan.outstanding_amount,
      annualInterestRate: selectedLoan.interest_rate,
      tenureMonths: selectedLoan.remaining_months || 120,
      extraPrepaymentPerMonth: extraPrepayment,
    });
  }, [selectedLoan, extraPrepayment]);

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Loans, EMIs & Liabilities
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Reducing-balance loan amortization schedules, interest breakdown, and prepayment optimizer.
            </p>
          </div>

          <GlassButton
            variant="primary"
            size="sm"
            onClick={() => setIsAddLiabilityOpen(true)}
            icon={<Plus className="w-3.5 h-3.5" />}
          >
            Add New Loan
          </GlassButton>
        </div>

        {/* Aggregate KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Total Outstanding Liabilities</span>
            <div className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">
              {formatINR(totalOutstanding)}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Monthly EMI Commitments</span>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              {formatINR(totalMonthlyEMI)}/mo
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Active Facilities</span>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              {liabilities.length} Accounts
            </div>
          </div>
        </div>

        {/* Active Loans Cards */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-rose-500" /> Active Debt Facilities
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {liabilities.map((loan) => (
              <GlassCard key={loan.id} className="relative group flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-600">
                        {loan.lender || 'Lender'} • {loan.type.replace('_', ' ').toUpperCase()}
                      </span>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {loan.name}
                      </h4>
                      {loan.account_number_last4 && (
                        <span className="text-xs text-slate-600">
                          Account •••• {loan.account_number_last4}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => deleteLiability(loan.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-600 hover:text-red-500 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-100/60 dark:bg-white/5">
                      <span className="text-slate-600">Current Outstanding</span>
                      <div className="text-sm font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                        {formatINR(loan.outstanding_amount)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-100/60 dark:bg-white/5">
                      <span className="text-slate-600">Monthly EMI</span>
                      <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {formatINR(loan.emi_amount)}/mo
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-600">
                  <span>Rate: {loan.interest_rate}% p.a.</span>
                  <span>{loan.remaining_months} months remaining</span>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Loan Prepayment Optimizer */}
        {selectedLoan && simulation && (
          <GlassCard className="!p-6 bg-gradient-to-br from-indigo-500/[0.04] via-blue-500/[0.02] to-transparent border-indigo-500/20">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 dark:border-white/10 gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-indigo-500/20 text-indigo-500">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Prepayment Foreclosure Engine
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  Simulate Prepayment on {selectedLoan.name}
                </h3>
              </div>

              {/* Loan Switcher Dropdown */}
              <select
                value={selectedLoanId}
                onChange={(e) => setSelectedLoanId(e.target.value)}
                className="glass-input text-xs"
              >
                {liabilities.map((l) => (
                  <option key={l.id} value={l.id} className="dark:bg-slate-900">
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
              {/* Prepayment Control */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                    <span>Extra Prepayment / Month</span>
                    <span className="text-indigo-600 dark:text-indigo-400">+{formatINR(extraPrepayment)}</span>
                  </div>
                  <input
                    type="range"
                    min="1000"
                    max="50000"
                    step="1000"
                    value={extraPrepayment}
                    onChange={(e) => setExtraPrepayment(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-700 dark:text-slate-300">Total Interest Saved:</span>
                    <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                      {formatINR(simulation.prepaymentSavings.interestSaved)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-700 dark:text-slate-300">Tenure Reduced:</span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {simulation.prepaymentSavings.monthsSaved} Months Earlier
                    </span>
                  </div>
                </div>
              </div>

              {/* Amortization Schedule Table Preview */}
              <div className="lg:col-span-2 space-y-2">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Reducing Amortization Schedule (Sample Months)
                </span>
                <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200 dark:border-white/10">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100/60 dark:bg-slate-900/60 text-slate-600 text-[10px] uppercase">
                      <tr>
                        <th className="p-2.5">Month</th>
                        <th className="p-2.5">Principal Paid</th>
                        <th className="p-2.5">Interest Paid</th>
                        <th className="p-2.5 text-right">Ending Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                      {simulation.amortizationSchedule.slice(0, 8).map((row) => (
                        <tr key={row.month} className="hover:bg-white/5">
                          <td className="p-2.5 text-slate-600 font-medium">Month {row.month}</td>
                          <td className="p-2.5 font-semibold text-emerald-600 dark:text-emerald-400">{formatINR(row.principalPaid)}</td>
                          <td className="p-2.5 text-slate-700 dark:text-slate-300">{formatINR(row.interestPaid)}</td>
                          <td className="p-2.5 text-right font-bold text-slate-900 dark:text-white">{formatINR(row.balance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </GlassCard>
        )}
      </div>

      <AddLiabilityModal
        isOpen={isAddLiabilityOpen}
        onClose={() => setIsAddLiabilityOpen(false)}
      />
    </DashboardShell>
  );
}
