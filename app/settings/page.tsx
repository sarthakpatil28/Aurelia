'use client';

import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  Database,
  User,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { GlassInput } from '@/components/ui/glass-input';
import { useTheme } from '@/lib/context/ThemeContext';
import { useFinance } from '@/lib/context/FinanceContext';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { userProfile, updateUserProfile, clearAllData } = useFinance();

  const [name, setName] = useState(userProfile.full_name);
  const [income, setIncome] = useState(userProfile.monthly_income ? userProfile.monthly_income.toString() : '');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    setName(userProfile.full_name || '');
    setIncome(userProfile.monthly_income ? userProfile.monthly_income.toString() : '');
  }, [userProfile.full_name, userProfile.monthly_income]);

  const supabaseConfigured = isSupabaseConfigured();

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      full_name: name.trim(),
      monthly_income: parseFloat(income) || 0,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleReset = () => {
    if (confirm('Clear all your financial records and reset your workspace to a fresh state? This cannot be undone.')) {
      clearAllData();
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 2500);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Settings & System Preferences
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
            Customize profile, regional Indian financial year parameters, theme and cloud database.
          </p>
        </div>

        {/* Profile Card */}
        <GlassCard className="!p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
            <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Profile & Income Baseline
            </h3>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <GlassInput
                label="Full Name"
                placeholder="e.g. Aarav Mehta"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <GlassInput
                label="Primary Monthly Inflow (₹ INR)"
                type="number"
                placeholder="e.g. 120000"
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
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
            <Sun className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Liquid Glass Appearance
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Interface Color Scheme
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Switch between light and dark liquid glass mode.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 border-slate-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900'
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" /> Light
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                  theme === 'dark'
                    ? 'bg-slate-800 text-white border-slate-700 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-indigo-400" /> Dark
              </button>
            </div>
          </div>
        </GlassCard>

        {/* Supabase Cloud Database Status */}
        <GlassCard className="!p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
            <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Supabase PostgreSQL & Security Status
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <span className={`w-2.5 h-2.5 rounded-full ${supabaseConfigured ? 'bg-emerald-500' : 'bg-indigo-500'}`} />
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {supabaseConfigured ? 'Connected to Hosted Supabase' : 'Local Browser Storage (Active)'}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    {supabaseConfigured
                      ? 'Row Level Security (RLS) active on PostgreSQL cloud instance.'
                      : 'Your data is persisted privately in your browser until cloud sync is configured.'}
                  </div>
                </div>
              </div>

              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                {supabaseConfigured ? 'Cloud Sync Live' : 'Local Storage'}
              </span>
            </div>

            <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
              To link your Supabase project: add your Project URL &amp; Anon Key in <code className="bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-1 py-0.5 rounded">.env.local</code> and run <code className="bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-1 py-0.5 rounded">supabase_schema.sql</code>.
            </p>
          </div>
        </GlassCard>

        {/* Data Reset */}
        <GlassCard className="!p-6 space-y-4 border-red-500/20">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
            <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Data Management
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Clear All Local Data
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Permanently removes all accounts, transactions, budgets, goals, and investments from this browser.
              </p>
            </div>

            <GlassButton
              variant="danger"
              size="sm"
              onClick={handleReset}
              icon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Reset Workspace
            </GlassButton>
          </div>

          {resetSuccess && (
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              All local data cleared successfully. Your workspace is now fresh.
            </div>
          )}
        </GlassCard>
      </div>
    </DashboardShell>
  );
}
