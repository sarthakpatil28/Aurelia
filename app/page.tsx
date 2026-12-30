'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Sun,
  Moon,
  Landmark,
  Calculator,
  Lock,
  TrendingUp,
  Sparkles,
  FileSpreadsheet,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { getFinancialYear } from '@/lib/utils/formatters';
import { useTheme } from '@/lib/context/ThemeContext';

export default function HomePage() {
  const { fyString } = getFinancialYear();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white dark:bg-[#191919] text-[#37352f] dark:text-[#ebebea]">
      {/* Minimalist Top Navbar */}
      <header className="w-full max-w-5xl mx-auto px-6 py-5 flex items-center justify-between border-b border-[#ededeb] dark:border-[#2a2a2a]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-[#191918] dark:bg-[#ebebea] flex items-center justify-center text-white dark:text-[#191918] font-bold text-sm">
            A
          </div>
          <span className="font-semibold text-base tracking-tight text-[#191918] dark:text-white">
            Aurelia
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded bg-[#f7f6f3] dark:bg-[#252525] text-[#5c5b57] dark:text-[#b4b4b2] border border-[#e6e5e1] dark:border-[#2f2f2f]">
            {fyString}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            className="p-1.5 rounded-md text-[#5c5b57] hover:text-[#191918] dark:text-[#b4b4b2] dark:hover:text-white hover:bg-[#f7f6f3] dark:hover:bg-[#252525] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <Link
            href="/pricing"
            className="hidden sm:inline-block text-sm font-medium text-[#5c5b57] dark:text-[#b4b4b2] hover:text-[#191918] dark:hover:text-white transition-colors px-2"
          >
            Pricing
          </Link>
          <Link
            href="/auth/login"
            className="hidden sm:inline-block text-sm font-medium text-[#5c5b57] dark:text-[#b4b4b2] hover:text-[#191918] dark:hover:text-white transition-colors px-2"
          >
            Sign in
          </Link>
          <Link href="/dashboard">
            <GlassButton variant="primary" size="sm">
              <span>Open workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </GlassButton>
          </Link>
        </div>
      </header>

      {/* Notion-Style Document Hero */}
      <main className="w-full max-w-4xl mx-auto px-6 py-14 md:py-20">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#f7f6f3] dark:bg-[#252525] border border-[#e6e5e1] dark:border-[#2f2f2f] text-xs font-medium text-[#5c5b57] dark:text-[#b4b4b2]">
            <span>Personal Finance Workspace • India</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#191918] dark:text-white leading-[1.1]">
            One calm workspace for your money.
          </h1>

          <p className="text-base sm:text-lg text-[#5c5b57] dark:text-[#b4b4b2] max-w-2xl leading-relaxed">
            Track Indian bank accounts, UPI expenses, SIPs, PPF, EPF, loans, and Section 80C/80D tax planning in a clean, distraction-free ledger.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link href="/dashboard">
              <GlassButton variant="primary" size="md">
                <span>Launch Aurelia</span>
                <ArrowRight className="w-4 h-4" />
              </GlassButton>
            </Link>
            <Link href="/pricing">
              <GlassButton variant="secondary" size="md">
                <span>View plans (₹199/mo)</span>
              </GlassButton>
            </Link>
          </div>
        </div>

        {/* Clean Notion-Style Page/Database Block */}
        <GlassCard className="mt-12 !p-6 md:!p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#ededeb] dark:border-[#2a2a2a]">
            <div>
              <div className="text-xs font-medium text-[#787774] dark:text-[#8e8e8b]">
                Workspace Architecture
              </div>
              <h2 className="text-xl font-semibold text-[#191918] dark:text-white mt-0.5">
                Everything connected in one place
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#f7f6f3] dark:bg-[#2a2a2a] text-[#37352f] dark:text-[#ebebea] border border-[#e6e5e1] dark:border-[#373737]">
                INR (₹)
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#f7f6f3] dark:bg-[#2a2a2a] text-[#37352f] dark:text-[#ebebea] border border-[#e6e5e1] dark:border-[#373737]">
                {fyString}
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#f7f6f3] dark:bg-[#2a2a2a] text-[#37352f] dark:text-[#ebebea] border border-[#e6e5e1] dark:border-[#373737]">
                Decimal.js
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-lg bg-[#f7f6f3] dark:bg-[#252525] border border-[#ededeb] dark:border-[#2f2f2f]">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#191918] dark:text-white">
                <Landmark className="w-4 h-4 text-[#5c5b57] dark:text-[#b4b4b2]" />
                <span>Accounts &amp; Ledger</span>
              </div>
              <p className="text-xs text-[#5c5b57] dark:text-[#b4b4b2] mt-1.5 leading-relaxed">
                Manage bank accounts, wallets, and credit cards. Import HDFC, ICICI, SBI, or Axis CSV statements in one click.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#f7f6f3] dark:bg-[#252525] border border-[#ededeb] dark:border-[#2f2f2f]">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#191918] dark:text-white">
                <TrendingUp className="w-4 h-4 text-[#5c5b57] dark:text-[#b4b4b2]" />
                <span>Investments &amp; SIPs</span>
              </div>
              <p className="text-xs text-[#5c5b57] dark:text-[#b4b4b2] mt-1.5 leading-relaxed">
                Track mutual funds, stocks, ETFs, Gold, PPF, and EPF with step-up SIP compounding projections.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#f7f6f3] dark:bg-[#252525] border border-[#ededeb] dark:border-[#2f2f2f]">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#191918] dark:text-white">
                <Calculator className="w-4 h-4 text-[#5c5b57] dark:text-[#b4b4b2]" />
                <span>Budgets, EMIs &amp; Safe-to-Spend</span>
              </div>
              <p className="text-xs text-[#5c5b57] dark:text-[#b4b4b2] mt-1.5 leading-relaxed">
                Know your exact daily safe-to-spend limit after accounting for EMIs, recurring bills, and savings goals.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#f7f6f3] dark:bg-[#252525] border border-[#ededeb] dark:border-[#2f2f2f]">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#191918] dark:text-white">
                <Sparkles className="w-4 h-4 text-[#5c5b57] dark:text-[#b4b4b2]" />
                <span>AI Financial Advisor</span>
              </div>
              <p className="text-xs text-[#5c5b57] dark:text-[#b4b4b2] mt-1.5 leading-relaxed">
                Ask questions about your real cash flow, spending leaks, debt prepayment, and Section 80C/80D optimization.
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Minimalist 3-Column Footer Callouts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 pt-8 border-t border-[#ededeb] dark:border-[#2a2a2a]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#191918] dark:text-white">
              <FileSpreadsheet className="w-4 h-4 text-[#787774]" />
              <span>CSV Import &amp; Export</span>
            </div>
            <p className="text-xs text-[#5c5b57] dark:text-[#b4b4b2] leading-relaxed">
              Your financial data stays portable. Import bank statements or export reports anytime.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#191918] dark:text-white">
              <Calculator className="w-4 h-4 text-[#787774]" />
              <span>Indian Numbering</span>
            </div>
            <p className="text-xs text-[#5c5b57] dark:text-[#b4b4b2] leading-relaxed">
              Built natively for Lakhs, Crores, and April–March Indian financial year cycles.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#191918] dark:text-white">
              <Lock className="w-4 h-4 text-[#787774]" />
              <span>Private by Default</span>
            </div>
            <p className="text-xs text-[#5c5b57] dark:text-[#b4b4b2] leading-relaxed">
              Works locally in your browser or with your own Supabase PostgreSQL Row-Level Security vault.
            </p>
          </div>
        </div>
      </main>

      {/* Minimalist Footer */}
      <footer className="w-full border-t border-[#ededeb] dark:border-[#2a2a2a] py-6 px-6 text-xs text-[#787774] dark:text-[#8e8e8b]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>Aurelia • Minimalist Personal Finance for India</span>
          <div className="flex items-center gap-5 font-medium">
            <Link href="/dashboard" className="hover:text-[#191918] dark:hover:text-white">Dashboard</Link>
            <Link href="/pricing" className="hover:text-[#191918] dark:hover:text-white">Pricing</Link>
            <Link href="/settings" className="hover:text-[#191918] dark:hover:text-white">Settings</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
