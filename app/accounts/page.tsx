'use client';

import React, { useState } from 'react';
import {
  Landmark,
  CreditCard,
  Wallet,
  TrendingUp,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR, formatCompactINR } from '@/lib/utils/formatters';
import { AddAccountModal } from '@/components/modals/add-account-modal';

export default function AccountsPage() {
  const { accounts, deleteAccount } = useFinance();
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);

  const bankAccounts = accounts.filter((a) => a.type === 'bank');
  const creditCards = accounts.filter((a) => a.type === 'credit_card');
  const investmentAccounts = accounts.filter((a) => a.type === 'investment');
  const wallets = accounts.filter((a) => a.type === 'wallet' || a.type === 'cash');

  const totalBankBalance = bankAccounts.reduce((sum, a) => sum + a.balance, 0);
  const totalCreditDebt = creditCards.reduce((sum, a) => sum + Math.abs(Math.min(0, a.balance)), 0);
  const totalInvestmentBalance = investmentAccounts.reduce((sum, a) => sum + a.balance, 0);

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Accounts & Wallets
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Manage Indian savings accounts, credit cards, demat portfolios, and liquid cash.
            </p>
          </div>

          <GlassButton
            variant="primary"
            size="sm"
            onClick={() => setIsAddAccountOpen(true)}
            icon={<Plus className="w-3.5 h-3.5" />}
          >
            Add New Account
          </GlassButton>
        </div>

        {/* Aggregate KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-blue-500" /> Total Liquid Bank Funds
            </span>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              {formatINR(totalBankBalance)}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-rose-500" /> Credit Card Dues
            </span>
            <div className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">
              {formatINR(totalCreditDebt)}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-indigo-500" /> Demat Brokerage Reserves
            </span>
            <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
              {formatINR(totalInvestmentBalance)}
            </div>
          </div>
        </div>

        {/* Section 1: Bank Accounts */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Landmark className="w-4 h-4 text-blue-500" /> Savings & Current Bank Accounts
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bankAccounts.map((acc) => (
              <GlassCard key={acc.id} className="relative group">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-600">
                      {acc.bank_name || 'Bank'}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {acc.name}
                    </h4>
                    {acc.account_number_last4 && (
                      <span className="text-xs text-slate-600">
                        •••• {acc.account_number_last4}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => deleteAccount(acc.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-600 hover:text-red-500 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/5 flex items-baseline justify-between">
                  <span className="text-xs text-slate-600">Balance</span>
                  <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {formatINR(acc.balance)}
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Section 2: Credit Cards */}
        <div className="space-y-3 pt-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-rose-500" /> Credit Cards & Utilization
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {creditCards.map((card) => {
              const outstanding = Math.abs(Math.min(0, card.balance));
              const limit = card.credit_limit || 100000;
              const utilization = (outstanding / limit) * 100;
              const isHighUtilization = utilization > 30;

              return (
                <GlassCard key={card.id} className="relative group">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-600">
                        {card.bank_name || 'Bank'}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {card.name}
                      </h4>
                      <span className="text-xs text-slate-600">
                        Cycle Day: {card.billing_cycle_day || 15}th • •••• {card.account_number_last4 || '0000'}
                      </span>
                    </div>
                    <button
                      onClick={() => deleteAccount(card.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-600 hover:text-red-500 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600">Credit Utilization ({utilization.toFixed(1)}%)</span>
                      <span className={isHighUtilization ? 'text-amber-500 font-semibold' : 'text-emerald-500 font-semibold'}>
                        {isHighUtilization ? 'High (>30%)' : 'Optimal'}
                      </span>
                    </div>
                    <ProgressBar
                      value={utilization}
                      color={isHighUtilization ? 'bg-amber-500' : 'bg-emerald-500'}
                    />
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 flex items-baseline justify-between text-xs">
                    <span className="text-slate-600">Outstanding: <b className="text-slate-900 dark:text-white">{formatINR(outstanding)}</b></span>
                    <span className="text-slate-600">Limit: <b className="text-slate-900 dark:text-white">{formatINR(limit)}</b></span>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>

        {/* Section 3: Demat and Wallets */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Demat accounts */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" /> Demat Brokerages
            </h3>
            {investmentAccounts.map((inv) => (
              <GlassCard key={inv.id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{inv.name}</div>
                  <div className="text-xs text-slate-600">{inv.bank_name || 'Broker'}</div>
                </div>
                <div className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
                  {formatINR(inv.balance)}
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Wallets */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-500" /> Cash & Wallets
            </h3>
            {wallets.map((w) => (
              <GlassCard key={w.id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{w.name}</div>
                  <div className="text-xs text-slate-600">Immediate Liquidity</div>
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {formatINR(w.balance)}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </div>

      <AddAccountModal
        isOpen={isAddAccountOpen}
        onClose={() => setIsAddAccountOpen(false)}
      />
    </DashboardShell>
  );
}
