'use client';

import React from 'react';
import {
  FileSpreadsheet,
  Printer,
  Download,
  Shield,
  TrendingUp,
  Receipt,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR, formatCompactINR, getFinancialYear } from '@/lib/utils/formatters';
import { exportTransactionsToCSV } from '@/lib/utils/csv-parser';

export default function ReportsPage() {
  const { netWorthSummary, monthlyCashflow, financialHealth, investments, transactions, userProfile } = useFinance();
  const { fyString } = getFinancialYear();

  // Calculate Section 80C contributions
  const ppfHolding = investments.find((i) => i.type === 'ppf')?.invested_amount || 0;
  const epfHolding = investments.find((i) => i.type === 'epf')?.invested_amount || 0;
  const total80C = Math.min(150000, ppfHolding + epfHolding);
  const remaining80C = Math.max(0, 150000 - total80C);

  // NPS Section 80CCD(1B)
  const npsHolding = investments.find((i) => i.type === 'nps')?.invested_amount || 0;
  const totalNPS = Math.min(50000, npsHolding);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const csvData = exportTransactionsToCSV(transactions);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `aurelia_financial_statement_${fyString.replace(' ', '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <DashboardShell>
      <div className="space-y-6 print:space-y-4">
        {/* Header (hidden or simplified on print) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Reports & Tax Statements
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                {fyString}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Indian Financial Year audit reports, Section 80C/80D summaries, and downloadable statements.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={handleExportCSV}
              icon={<Download className="w-3.5 h-3.5" />}
            >
              Export CSV
            </GlassButton>
            <GlassButton
              variant="primary"
              size="sm"
              onClick={handlePrint}
              icon={<Printer className="w-3.5 h-3.5" />}
            >
              Print / Save PDF
            </GlassButton>
          </div>
        </div>

        {/* Printable Executive Statement Header */}
        <GlassCard className="!p-6 md:!p-8 space-y-6">
          <div className="flex items-start justify-between pb-6 border-b border-zinc-200/50 dark:border-white/10">
            <div>
              <div className="text-xl font-extrabold text-zinc-900 dark:text-white">
                AURELIA FINANCIAL AUDIT STATEMENT
              </div>
              <div className="text-xs text-zinc-500 mt-0.5">
                Prepared for: <b>{userProfile.full_name}</b> • Tax Period: <b>{fyString} (India)</b>
              </div>
              <div className="text-[11px] text-zinc-400 mt-1">
                Generated: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-zinc-400">Financial Health Rating</span>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {financialHealth.rating} ({financialHealth.total}/100)
              </div>
            </div>
          </div>

          {/* Core Balance Sheet Numbers */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-zinc-100/50 dark:bg-white/5 border border-zinc-200/40 dark:border-white/5">
              <span className="text-xs text-zinc-400">Total Liquid Reserves</span>
              <div className="text-lg font-bold text-zinc-900 dark:text-white mt-1">
                {formatINR(netWorthSummary.liquidCash)}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-zinc-100/50 dark:bg-white/5 border border-zinc-200/40 dark:border-white/5">
              <span className="text-xs text-zinc-400">Total Invested Assets</span>
              <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                {formatINR(netWorthSummary.investmentTotal)}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-zinc-100/50 dark:bg-white/5 border border-zinc-200/40 dark:border-white/5">
              <span className="text-xs text-zinc-400">Total Debt & Loans</span>
              <div className="text-lg font-bold text-rose-600 dark:text-rose-400 mt-1">
                {formatINR(netWorthSummary.totalLiabilities)}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-zinc-100/50 dark:bg-white/5 border border-zinc-200/40 dark:border-white/5">
              <span className="text-xs text-zinc-400">Net Worth</span>
              <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {formatINR(netWorthSummary.netWorth)}
              </div>
            </div>
          </div>

          {/* Section 80C & Tax Deduction Summary */}
          <div className="pt-4 border-t border-zinc-200/50 dark:border-white/10 space-y-3">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-500" /> Income Tax Deduction Status (Old Tax Regime)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* 80C */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-white/5 border border-zinc-200/50 dark:border-white/5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-zinc-900 dark:text-white">Section 80C (Limit: ₹1,50,000)</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {total80C >= 150000 ? 'Fully Utilized ✓' : `${formatINR(total80C)} Used`}
                  </span>
                </div>
                <div className="space-y-1 text-zinc-500">
                  <div className="flex justify-between">
                    <span>Public Provident Fund (PPF):</span>
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">{formatINR(ppfHolding)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Employee Provident Fund (EPF):</span>
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">{formatINR(epfHolding)}</span>
                  </div>
                </div>
                {remaining80C > 0 && (
                  <div className="pt-2 text-[11px] text-amber-600 dark:text-amber-400">
                    💡 Tip: You can invest {formatINR(remaining80C)} more before March 31 in ELSS or PPF to maximize tax savings.
                  </div>
                )}
              </div>

              {/* NPS 80CCD */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-white/5 border border-zinc-200/50 dark:border-white/5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-zinc-900 dark:text-white">Section 80CCD(1B) — NPS Exclusive</span>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    Limit: ₹50,000
                  </span>
                </div>
                <div className="space-y-1 text-zinc-500">
                  <div className="flex justify-between">
                    <span>NPS Tier-1 Allocation:</span>
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">{formatINR(totalNPS)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Additional Tax Savings:</span>
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">~{formatINR(totalNPS * 0.3)} (30% bracket)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Statement Disclaimer */}
          <div className="pt-4 border-t border-zinc-200/50 dark:border-white/10 text-[10px] text-zinc-400 leading-relaxed">
            * This statement is generated autonomously by Aurelia based on user-entered records, verified bank statement CSV imports, and statutory Indian financial regulations. It is intended for personal wealth planning and audit tracking.
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  );
}
