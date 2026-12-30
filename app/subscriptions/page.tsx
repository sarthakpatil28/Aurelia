'use client';

import React, { useState } from 'react';
import {
  Repeat,
  Plus,
  Trash2,
  Calendar,
  CreditCard,
  AlertCircle,
  Tv,
  CheckCircle2,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR, formatDateIN } from '@/lib/utils/formatters';
import { AddSubscriptionModal } from '@/components/modals/add-subscription-modal';

export default function SubscriptionsPage() {
  const { recurring, deleteRecurring, updateRecurring, accounts } = useFinance();
  const [isAddSubscriptionOpen, setIsAddSubscriptionOpen] = useState(false);

  const monthlyTotal = recurring.reduce((sum, r) => {
    if (!r.is_active) return sum;
    return sum + (r.frequency === 'yearly' ? r.amount / 12 : r.amount);
  }, 0);

  const annualTotal = monthlyTotal * 12;

  const getAccountName = (accId?: string) => {
    return accounts.find((a) => a.id === accId)?.name || 'Credit Card / Auto-Debit';
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Subscriptions & Recurring Payments
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Audit OTT platforms, software SaaS, utilities, and prevent unnoticed renewal charges.
            </p>
          </div>

          <GlassButton
            variant="primary"
            size="sm"
            onClick={() => setIsAddSubscriptionOpen(true)}
            icon={<Plus className="w-3.5 h-3.5" />}
          >
            Track New Subscription
          </GlassButton>
        </div>

        {/* Aggregated Cost Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Total Monthly Run-Rate</span>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              {formatINR(monthlyTotal)}/mo
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Annualized Outflow</span>
            <div className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">
              {formatINR(annualTotal)}/yr
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Active Services</span>
            <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
              {recurring.filter((r) => r.is_active).length} Subscriptions
            </div>
          </div>
        </div>

        {/* Subscriptions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recurring.map((sub) => {
            const annualCost = sub.frequency === 'yearly' ? sub.amount : sub.amount * 12;

            return (
              <GlassCard key={sub.id} className="relative group flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-500">
                        {sub.frequency} Billing
                      </span>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {sub.name}
                      </h4>
                      <span className="text-xs text-slate-600">
                        {getAccountName(sub.account_id)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateRecurring(sub.id, { is_active: !sub.is_active })}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${
                          sub.is_active
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                            : 'bg-zinc-200 dark:bg-slate-800 text-slate-600 border-transparent'
                        }`}
                      >
                        {sub.is_active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        onClick={() => deleteRecurring(sub.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-600 hover:text-red-500 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 flex items-baseline justify-between">
                    <span className="text-xs text-slate-600">Recurring Charge</span>
                    <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {formatINR(sub.amount)}
                      <span className="text-xs font-normal text-slate-600">/{sub.frequency === 'yearly' ? 'yr' : 'mo'}</span>
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-600">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-600" />
                    Due: {formatDateIN(sub.next_due_date)}
                  </span>
                  <span>Annual cost: {formatINR(annualCost)}</span>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>

      <AddSubscriptionModal
        isOpen={isAddSubscriptionOpen}
        onClose={() => setIsAddSubscriptionOpen(false)}
      />
    </DashboardShell>
  );
}
