'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  ChevronRight,
  Sun,
  Moon,
  Landmark,
  Calculator,
  Lock,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { getFinancialYear } from '@/lib/utils/formatters';
import { useTheme } from '@/lib/context/ThemeContext';

export default function HomePage() {
  const { fyString } = getFinancialYear();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-amber-500/20">
      {/* Top Navbar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-amber-700 flex items-center justify-center shadow-lg shadow-slate-900/20 border border-amber-400/30">
            <span className="text-amber-300 font-serif-display italic font-bold text-2xl leading-none">
              A
            </span>
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-[0.14em] text-slate-950 dark:text-white">
              AURELIA
            </span>
            <span className="text-[10px] ml-2 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 font-bold border border-amber-300 dark:border-amber-500/25">
              {fyString} • India
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            className="p-2 rounded-xl text-slate-800 dark:text-slate-200 bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-white/10 hover:scale-105 transition-all cursor-pointer shadow-xs"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-800" />
            )}
          </button>
          <Link
            href="/pricing"
            className="hidden sm:inline-block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors px-2"
          >
            Pricing
          </Link>
          <Link
            href="/auth/login"
            className="hidden sm:inline-block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors px-2"
          >
            Sign In
          </Link>
          <Link href="/dashboard">
            <GlassButton variant="primary" size="sm">
              <span>Open Vault</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </GlassButton>
          </Link>
        </div>
      </header>

      {/* Editorial Hero Section */}
      <main className="max-w-6xl mx-auto px-6 py-10 md:py-16 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 dark:bg-white/5 border border-slate-300/80 dark:border-white/10 text-xs font-semibold text-slate-800 dark:text-amber-300 mb-6 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Sovereign Personal Wealth OS • Built for Indian Rupee &amp; Tax Rules</span>
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight max-w-4xl text-slate-950 dark:text-white leading-[1.06]">
          Private wealth clarity,{' '}
          <span className="font-serif-display italic font-normal text-amber-700 dark:text-amber-400">
            crafted in liquid glass.
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed font-medium">
          Unify bank accounts, mutual fund SIPs, PPF, EPF, Gold, EMIs, and Section 80C/80D tax intelligence inside a calm, precision-engineered command center.
        </p>

        {/* Call to Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-3.5">
          <Link href="/dashboard">
            <GlassButton variant="primary" size="lg" className="w-full sm:w-auto">
              <span>Launch Command Center</span>
              <ArrowRight className="w-4 h-4" />
            </GlassButton>
          </Link>
          <Link href="/pricing">
            <GlassButton variant="secondary" size="lg" className="w-full sm:w-auto">
              <span>View Plans (₹199/mo)</span>
              <ChevronRight className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            </GlassButton>
          </Link>
        </div>

        {/* Asymmetric Editorial Bento Showcase */}
        <div className="mt-14 w-full grid grid-cols-1 md:grid-cols-12 gap-5 text-left">
          {/* Primary Wide Card */}
          <GlassCard className="md:col-span-7 !p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-5">
                <span className="text-[11px] uppercase tracking-[0.12em] font-bold text-amber-800 dark:text-amber-300 bg-amber-100/90 dark:bg-amber-500/15 px-3 py-1 rounded-full border border-amber-300/80 dark:border-amber-500/25">
                  01 • Liquidity &amp; Net Worth Engine
                </span>
                <span className="text-xs font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
                  Decimal.js Precision
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                Every rupee accounted for — without spreadsheets.
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 mt-2.5 leading-relaxed">
                Import HDFC, ICICI, SBI, or Axis CSV bank statements in seconds. Track daily Safe-to-Spend limits, credit card utilization, and automated spending leak alerts.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-200 dark:border-white/10">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Safe-to-Spend
                </div>
                <div className="text-sm font-bold text-slate-950 dark:text-white mt-0.5">
                  Daily Guardrail
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Leak Radar
                </div>
                <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  Micro-UPI Audit
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  FY Standard
                </div>
                <div className="text-sm font-bold text-slate-950 dark:text-white mt-0.5">
                  {fyString}
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Right Stacked Column */}
          <div className="md:col-span-5 flex flex-col gap-5">
            <GlassCard interactive className="!p-6 flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/25">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest font-bold text-slate-600 dark:text-slate-400">
                    02 • Compounding Lab
                  </div>
                  <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                    SIP, Step-Up &amp; Debt Amortization
                  </h3>
                </div>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Model 10% annual SIP step-ups across Mutual Funds, Stocks, Gold, PPF &amp; EPF alongside reducing-balance loan prepayment simulations.
              </p>
            </GlassCard>

            <GlassCard interactive className="!p-6 flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-500/25">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest font-bold text-slate-600 dark:text-slate-400">
                    03 • Private Advisor
                  </div>
                  <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                    AI Tax &amp; Cash-Flow Intelligence
                  </h3>
                </div>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Analyzes your real balances and transactions under Section 80C, 80D, and NPS rules with Row-Level Security on PostgreSQL.
              </p>
            </GlassCard>
          </div>
        </div>

        {/* Three Compact Trust Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6 w-full text-left">
          <GlassCard subtle className="!p-5 flex items-start gap-3.5">
            <Landmark className="w-5 h-5 text-slate-900 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-slate-950 dark:text-white">Multi-Account Vault</h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                Track savings, salary, demat, wallets, and credit cards in one ledger.
              </p>
            </div>
          </GlassCard>

          <GlassCard subtle className="!p-5 flex items-start gap-3.5">
            <Calculator className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-slate-950 dark:text-white">Indian Numbering</h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                Native Lakhs, Crores, and April–March Financial Year reporting.
              </p>
            </div>
          </GlassCard>

          <GlassCard subtle className="!p-5 flex items-start gap-3.5">
            <Lock className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-slate-950 dark:text-white">Zero Data Selling</h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                Local-first privacy with optional Supabase PostgreSQL RLS cloud sync.
              </p>
            </div>
          </GlassCard>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-300/70 dark:border-white/10 py-7 px-6 text-xs text-slate-700 dark:text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold tracking-[0.12em] text-slate-950 dark:text-white">AURELIA</span>
            <span>• Sovereign Personal Finance for India</span>
          </div>
          <div className="flex items-center gap-5 font-semibold">
            <Link href="/dashboard" className="hover:text-slate-950 dark:hover:text-white">Dashboard</Link>
            <Link href="/pricing" className="hover:text-slate-950 dark:hover:text-white">Pricing</Link>
            <Link href="/settings" className="hover:text-slate-950 dark:hover:text-white">Settings</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
