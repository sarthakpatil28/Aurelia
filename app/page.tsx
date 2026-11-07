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
import { formatINR } from '@/lib/utils/formatters';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-indigo-500/30">
      {/* Top Navbar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-blue-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 border border-white/20">
            <span className="text-white font-bold text-xl tracking-wider">A</span>
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
              AURELIA
            </span>
            <span className="text-[10px] ml-2 px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-500 font-semibold border border-indigo-500/20">
              India Edition
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/pricing" className="text-xs md:text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-indigo-500 transition-colors">
            Pricing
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
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-600 dark:text-indigo-400 mb-6 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Personal Finance for India</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight max-w-4xl text-zinc-900 dark:text-white leading-[1.1]">
          Wealth clarity,{' '}
          <span className="bg-gradient-to-r from-indigo-500 via-blue-500 to-teal-400 bg-clip-text text-transparent">
            liquid glass elegance.
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg md:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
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
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </GlassButton>
          </Link>
        </div>

        {/* Glass Mockup Preview Card */}
        <div className="mt-14 w-full max-w-4xl">
          <GlassCard className="!p-6 md:!p-8 text-left border border-white/20 dark:border-white/10 shadow-2xl relative">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-zinc-200/50 dark:border-zinc-800/80 gap-4">
              <div>
                <span className="text-xs uppercase tracking-wider font-semibold text-zinc-400">
                  Total Liquid & Invested Net Worth
                </span>
                <div className="text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white mt-1">
                  ₹28,52,500 <span className="text-sm font-semibold text-emerald-500">(+18.4% YoY)</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  Health Score: 88/100 (Strong)
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  FY 2026-27
                </span>
              </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="p-4 rounded-2xl bg-zinc-100/50 dark:bg-white/5 border border-zinc-200/30 dark:border-white/5">
                <span className="text-xs text-zinc-400">Monthly Inflow</span>
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  ₹2,25,000
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-100/50 dark:bg-white/5 border border-zinc-200/30 dark:border-white/5">
                <span className="text-xs text-zinc-400">Monthly Outflow</span>
                <div className="text-lg font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                  ₹78,420
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-100/50 dark:bg-white/5 border border-zinc-200/30 dark:border-white/5">
                <span className="text-xs text-zinc-400">Savings Rate</span>
                <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                  65.1%
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-100/50 dark:bg-white/5 border border-zinc-200/30 dark:border-white/5">
                <span className="text-xs text-zinc-400">Daily Safe-to-Spend</span>
                <div className="text-lg font-bold text-zinc-900 dark:text-white mt-0.5">
                  ₹4,850/day
                </div>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Feature Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 w-full text-left">
          <GlassCard interactive>
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-500 w-fit mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              AI Financial Advisor
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
              Synthesizes your real bank accounts, spending habits, and tax brackets under Section 80C & 80D with Google Gemini AI.
            </p>
          </GlassCard>

          <GlassCard interactive>
            <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500 w-fit mb-4">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              SIP & Wealth Modeling
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
              Compounding simulations with step-up growth schedules for Indian mutual funds, stocks, PPF, EPF, and Gold bonds.
            </p>
          </GlassCard>

          <GlassCard interactive>
            <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-500 w-fit mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Bank-Grade Privacy & RLS
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
              Supabase PostgreSQL with Row Level Security. Seamless dual-engine offline persistence and zero data monetization.
            </p>
          </GlassCard>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-zinc-200/50 dark:border-white/5 py-8 px-6 text-center text-xs text-zinc-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-zinc-700 dark:text-zinc-300">AURELIA</span>
            <span>• Crafted for Indian Wealth Builders</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="hover:text-indigo-500">Dashboard</Link>
            <Link href="/pricing" className="hover:text-indigo-500">Pricing</Link>
            <Link href="/settings" className="hover:text-indigo-500">Settings</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
