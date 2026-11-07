'use client';

import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  AlertCircle,
  Repeat,
  CreditCard,
  Landmark,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR, formatDateIN } from '@/lib/utils/formatters';

interface CalendarEvent {
  id: string;
  day: number;
  dateStr: string;
  title: string;
  type: 'salary' | 'sip' | 'emi' | 'bill' | 'credit_card';
  amount: number;
  isDebit: boolean;
  status: 'paid' | 'scheduled' | 'pending';
}

export default function FinancialCalendarPage() {
  const { sips, liabilities, recurring, userProfile } = useFinance();

  // Construct events for November 2026
  const events: CalendarEvent[] = [
    {
      id: 'evt-salary',
      day: 1,
      dateStr: '2026-11-01',
      title: 'Corporate Salary Credit',
      type: 'salary',
      amount: userProfile.monthly_income || 225000,
      isDebit: false,
      status: 'paid',
    },
    {
      id: 'evt-car-emi',
      day: 5,
      dateStr: '2026-11-05',
      title: 'HDFC Vehicle Loan Auto-Debit',
      type: 'emi',
      amount: 17800,
      isDebit: true,
      status: 'paid',
    },
    {
      id: 'evt-sip-ppfc',
      day: 5,
      dateStr: '2026-11-05',
      title: 'Parag Parikh Flexi Cap SIP',
      type: 'sip',
      amount: 25000,
      isDebit: true,
      status: 'paid',
    },
    {
      id: 'evt-home-emi',
      day: 10,
      dateStr: '2026-11-10',
      title: 'SBI MaxGain Home Loan EMI',
      type: 'emi',
      amount: 42500,
      isDebit: true,
      status: 'scheduled',
    },
    {
      id: 'evt-sip-nifty',
      day: 10,
      dateStr: '2026-11-10',
      title: 'UTI Nifty 50 Index SIP',
      type: 'sip',
      amount: 15000,
      isDebit: true,
      status: 'scheduled',
    },
    {
      id: 'evt-airtel',
      day: 12,
      dateStr: '2026-11-12',
      title: 'Airtel Xstream Fiber Bill',
      type: 'bill',
      amount: 1179,
      isDebit: true,
      status: 'scheduled',
    },
    {
      id: 'evt-credit-card',
      day: 15,
      dateStr: '2026-11-15',
      title: 'ICICI Sapphiro Statement Bill Due',
      type: 'credit_card',
      amount: 38200,
      isDebit: true,
      status: 'scheduled',
    },
    {
      id: 'evt-netflix',
      day: 18,
      dateStr: '2026-11-18',
      title: 'Netflix 4K Subscription',
      type: 'bill',
      amount: 649,
      isDebit: true,
      status: 'scheduled',
    },
    {
      id: 'evt-spotify',
      day: 22,
      dateStr: '2026-11-22',
      title: 'Spotify Family Plan',
      type: 'bill',
      amount: 179,
      isDebit: true,
      status: 'scheduled',
    },
    {
      id: 'evt-cult',
      day: 28,
      dateStr: '2026-11-28',
      title: 'Cult.fit Gym Auto-Renew',
      type: 'bill',
      amount: 1499,
      isDebit: true,
      status: 'scheduled',
    },
  ];

  const upcomingDebits = events
    .filter((e) => e.isDebit && e.status === 'scheduled')
    .reduce((sum, e) => sum + e.amount, 0);

  const getEventBadge = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'salary':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'emi':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
      case 'sip':
        return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20';
      case 'credit_card':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      default:
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Financial Calendar & Timeline
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Synchronized view of upcoming SIP debits, loan EMIs, card bills, and salary credits.
            </p>
          </div>

          <div className="p-3 px-4 rounded-2xl bg-zinc-100/70 dark:bg-white/5 border border-zinc-200/50 dark:border-white/5 text-right">
            <span className="text-[11px] text-zinc-400">Scheduled Outflows Remaining</span>
            <div className="text-lg font-bold text-rose-600 dark:text-rose-400 mt-0.5">
              {formatINR(upcomingDebits)}
            </div>
          </div>
        </div>

        {/* Timeline List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-400 uppercase tracking-wider px-2">
            <span>November 2026 Schedule</span>
            <span>{events.length} Obligations Tracked</span>
          </div>

          <div className="space-y-3">
            {events.map((evt) => (
              <GlassCard
                key={evt.id}
                interactive
                className="!p-4 flex items-center justify-between gap-4 hover:border-indigo-500/40"
              >
                <div className="flex items-center gap-4">
                  {/* Date badge */}
                  <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-white/5 border border-zinc-200/50 dark:border-white/10 flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10px] uppercase font-bold text-zinc-400">Nov</span>
                    <span className="text-base font-extrabold text-zinc-900 dark:text-white leading-none">
                      {evt.day}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                        {evt.title}
                      </h4>
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${getEventBadge(evt.type)}`}>
                        {evt.type.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400 mt-0.5 flex items-center gap-2">
                      <span>{formatDateIN(evt.dateStr)}</span>
                      <span>•</span>
                      <span className="capitalize">{evt.status}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`text-sm sm:text-base font-bold ${
                      evt.isDebit
                        ? 'text-zinc-900 dark:text-white'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {evt.isDebit ? '-' : '+'}{formatINR(evt.amount)}
                  </div>
                  <span
                    className={`text-[10px] font-semibold ${
                      evt.status === 'paid'
                        ? 'text-emerald-500'
                        : 'text-indigo-500'
                    }`}
                  >
                    {evt.status === 'paid' ? 'Completed ✓' : 'Auto-Scheduled'}
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
