'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Receipt,
  Crown,
  ChevronRight,
  Lock,
  Layers,
  PieChart,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { getFinancialYear } from '@/lib/utils/formatters';

export default function HomePage() {
  const { fyString } = getFinancialYear();

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-indigo-500/30">
      {/* Top Navbar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-blue-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 border border-white/20">
            <span className="text-white font-bold text-xl tracking-wider">A</span>
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
              AURELIA
            </span>
            <span className="text-[10px] ml-2 px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-300 font-semibold border border-indigo-200 dark:border-indigo-500/20">
              India Edition
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/pricing" className="text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 transition-colors">
            Pricing
          </Link>
          <Link href="/auth/login" className="text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 transition-colors">
            Sign In
          </Link>
          <Link href="/dashboard">
            <GlassButton variant="primary" size="sm">
              <span>Launch App</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </GlassButton>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 py-12 md:py-20 text-center flex flex-col items-center">
        {/* Subtle Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-xs font-semibold text-indigo-800 dark:text-indigo-300 mb-6 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Personal Finance for India</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight max-w-4xl text-slate-900 dark:text-white leading-[1.1]">
          Wealth clarity,{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 bg-clip-text text-transparent">
            liquid glass elegance.
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg md:text-xl text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed">
          The all-in-one financial operating system built for Indian investors. Track net worth, mutual funds, SIPs, EMIs, and unlock intelligent AI insights tailored to Indian financial rules.
        </p>

        {/* Call to Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
          <Link href="/dashboard">
            <GlassButton variant="primary" size="lg" className="w-full sm:w-auto shadow-xl shadow-indigo-500/25">
              <span>Open Command Center</span>
              <ArrowRight className="w-4 h-4" />
            </GlassButton>
          </Link>
          <Link href="/pricing">
            <GlassButton variant="secondary" size="lg" className="w-full sm:w-auto">
              <span>Explore Freemium Plans</span>
              <ChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            </GlassButton>
          </Link>
        </div>

        {/* Command Center Capabilities Preview Card */}
        <div className="mt-14 w-full max-w-4xl">
          <GlassCard className="!p-6 md:!p-8 text-left border border-slate-200 dark:border-white/10 shadow-2xl relative">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800 gap-4">
              <div>
                <span className="text-xs uppercase tracking-wider font-bold text-slate-600 dark:text-slate-400">
                  Unified Indian Wealth &amp; Cash Flow OS
                </span>
                <div className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                  Real-Time INR Net Worth &amp; Liquidity
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/20">
                  Decimal.js Precision
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-500/20">
                  {fyString}
                </span>
              </div>
            </div>

            {/* Quick Capabilities Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Accounts &amp; CSV</span>
                <div className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  Multi-Bank Sync
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Investments</span>
                <div className="text-base font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                  MF, SIP, PPF &amp; Gold
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Debt &amp; EMIs</span>
                <div className="text-base font-bold text-indigo-700 dark:text-indigo-400 mt-1">
                  Amortization Engine
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Intelligence</span>
                <div className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  Safe-to-Spend &amp; AI
                </div>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Feature Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 w-full text-left">
          <GlassCard interactive>
            <div className="p-3 rounded-2xl bg-indigo-100 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 w-fit mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              AI Financial Advisor
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              Synthesizes your real bank accounts, spending habits, and tax brackets under Section 80C &amp; 80D with Google Gemini AI.
            </p>
          </GlassCard>

          <GlassCard interactive>
            <div className="p-3 rounded-2xl bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 w-fit mb-4">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              SIP &amp; Wealth Modeling
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              Compounding simulations with step-up growth schedules for Indian mutual funds, stocks, PPF, EPF, and Gold bonds.
            </p>
          </GlassCard>

          <GlassCard interactive>
            <div className="p-3 rounded-2xl bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 w-fit mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Bank-Grade Privacy &amp; RLS
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              Supabase PostgreSQL with Row Level Security. Seamless local-first persistence and zero data monetization.
            </p>
          </GlassCard>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 dark:border-white/10 py-8 px-6 text-center text-xs text-slate-600 dark:text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 dark:text-white">AURELIA</span>
            <span>• Crafted for Indian Wealth Builders</span>
          </div>
          <div className="flex items-center gap-4 font-medium">
            <Link href="/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-400">Dashboard</Link>
            <Link href="/pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400">Pricing</Link>
            <Link href="/settings" className="hover:text-indigo-600 dark:hover:text-indigo-400">Settings</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
