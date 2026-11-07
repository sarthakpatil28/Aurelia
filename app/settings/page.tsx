'use client';

import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  Database,
  User,
  Shield,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { GlassInput } from '@/components/ui/glass-input';
import { useTheme } from '@/lib/context/ThemeContext';
import { useFinance } from '@/lib/context/FinanceContext';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export default function SettingsPage() {
  const { theme, toggleTheme, setTheme } = useTheme();
  const { userProfile, resetToDemoData } = useFinance();

  const [name, setName] = useState(userProfile.full_name);
  const [income, setIncome] = useState(userProfile.monthly_income.toString());
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const supabaseConfigured = isSupabaseConfigured();

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    userProfile.full_name = name;
    userProfile.monthly_income = parseFloat(income) || userProfile.monthly_income;
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleReset = () => {
    if (confirm('Reset your financial records to the default demo state?')) {
      resetToDemoData();
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 2000);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Settings & System Preferences
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Customize profile, regional Indian financial year parameters, theme and cloud database.
          </p>
        </div>

        {/* Profile Card */}
        <GlassCard className="!p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-200/50 dark:border-white/10 pb-3">
            <User className="w-4 h-4 text-indigo-500" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              Profile & Income Baseline
            </h3>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <GlassInput
                label="Full Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <GlassInput
                label="Primary Monthly Inflow (₹ INR)"
                type="number"
                required
                value={income}
                onChange={(e) => setIncome(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              {savedSuccess ? (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Preferences saved!
                </span>
              ) : <div />}

              <GlassButton type="submit" variant="primary" size="sm">
                Save Changes
              </GlassButton>
            </div>
          </form>
        </GlassCard>

        {/* Theme & Aesthetics */}
        <GlassCard className="!p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-200/50 dark:border-white/10 pb-3">
            <Sun className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              Liquid Glass Appearance
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-zinc-900 dark:text-white">
                Interface Color Scheme
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Switch between Apple-inspired dark liquid glass and light mode.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                  theme === 'light'
                    ? 'bg-white text-zinc-900 border-zinc-300 shadow-sm'
                    : 'text-zinc-500 border-transparent hover:text-zinc-900'
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" /> Light
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                  theme === 'dark'
                    ? 'bg-zinc-800 text-white border-zinc-700 shadow-sm'
                    : 'text-zinc-500 border-transparent hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-indigo-400" /> Dark
              </button>
            </div>
          </div>
        </GlassCard>

        {/* Supabase Cloud Database Status */}
        <GlassCard className="!p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-200/50 dark:border-white/10 pb-3">
            <Database className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              Supabase PostgreSQL & Security Status
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-100/50 dark:bg-white/5 border border-zinc-200/50 dark:border-white/5">
              <div className="flex items-center gap-2.5">
                <span className={`w-2.5 h-2.5 rounded-full ${supabaseConfigured ? 'bg-emerald-500' : 'bg-indigo-500 animate-pulse'}`} />
                <div>
                  <div className="font-bold text-zinc-900 dark:text-white">
                    {supabaseConfigured ? 'Connected to Hosted Supabase' : 'Offline Hydrated Local Vault (Active)'}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    {supabaseConfigured
                      ? 'Row Level Security (RLS) active on PostgreSQL cloud instance.'
                      : 'Running in zero-latency offline demo storage. Real data stays completely private.'}
                  </div>
                </div>
              </div>

              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                {supabaseConfigured ? 'Production Live' : 'Demo Mode'}
              </span>
            </div>

            <p className="text-zinc-500 text-[11px] leading-relaxed">
              To link your own Supabase project: copy your Project URL & Anon Key from your Supabase dashboard into <code className="bg-zinc-200 dark:bg-zinc-800 px-1 py-0.5 rounded">.env.local</code>. Run the migration script in <code className="bg-zinc-200 dark:bg-zinc-800 px-1 py-0.5 rounded">supabase_schema.sql</code>.
            </p>
          </div>
        </GlassCard>

        {/* Data Reset */}
        <GlassCard className="!p-6 space-y-4 border-red-500/20">
          <div className="flex items-center gap-2 border-b border-zinc-200/50 dark:border-white/10 pb-3">
            <RotateCcw className="w-4 h-4 text-red-500" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              Data Management & Demo Sandbox
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-zinc-900 dark:text-white">
                Restore Pre-Seeded Indian Financial Vault
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Replaces local modifications with realistic HDFC/ICICI accounts, Zerodha MF holdings, and loans.
              </p>
            </div>

            <GlassButton
              variant="danger"
              size="sm"
              onClick={handleReset}
              icon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Reset to Demo Vault
            </GlassButton>
          </div>

          {resetSuccess && (
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Vault data restored successfully!
            </div>
          )}
        </GlassCard>
      </div>
    </DashboardShell>
  );
}
