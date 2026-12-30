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

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDay = now.getDate();
  const monthShort = now.toLocaleDateString('en-IN', { month: 'short' });
  const monthYearLabel = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const makeDateStr = (day: number) => {
    const safeDay = Math.min(Math.max(day, 1), 28);
    return `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
  };

  // Dynamically construct events from user's real SIPs, liabilities, recurring payments, and income
  const events: CalendarEvent[] = React.useMemo(() => {
    const list: CalendarEvent[] = [];

    if (userProfile.monthly_income > 0) {
      list.push({
        id: 'evt-salary',
        day: 1,
        dateStr: makeDateStr(1),
        title: 'Monthly Income Credit',
        type: 'salary',
        amount: userProfile.monthly_income,
        isDebit: false,
        status: currentDay >= 1 ? 'paid' : 'scheduled',
      });
    }

    sips.filter((s) => s.status === 'active').forEach((sip) => {
      const day = sip.day_of_month || 5;
      list.push({
        id: `evt-sip-${sip.id}`,
        day,
        dateStr: makeDateStr(day),
        title: `${sip.fund_name} SIP`,
        type: 'sip',
        amount: sip.amount,
        isDebit: true,
        status: currentDay >= day ? 'paid' : 'scheduled',
      });
    });

    liabilities.filter((l) => l.is_active).forEach((l) => {
      const dueDay = l.next_due_date ? new Date(l.next_due_date).getDate() : 10;
      const day = Number.isNaN(dueDay) ? 10 : dueDay;
      const dueAmount = l.emi_amount ?? 0;
      if (dueAmount > 0) {
        const isCard = l.type === 'credit_card_outstanding';
        list.push({
          id: `evt-liab-${l.id}`,
          day,
          dateStr: l.next_due_date || makeDateStr(day),
          title: `${l.name} (${isCard ? 'Card Bill' : 'EMI'})`,
          type: isCard ? 'credit_card' : 'emi',
          amount: dueAmount,
          isDebit: true,
          status: currentDay >= day ? 'paid' : 'scheduled',
        });
      }
    });

    recurring.filter((r) => r.is_active).forEach((rec) => {
      const dueDate = rec.next_due_date ? new Date(rec.next_due_date) : now;
      const day = Number.isNaN(dueDate.getDate()) ? 15 : dueDate.getDate();
      list.push({
        id: `evt-rec-${rec.id}`,
        day,
        dateStr: rec.next_due_date || makeDateStr(day),
        title: rec.name,
        type: 'bill',
        amount: rec.amount,
        isDebit: true,
        status: currentDay >= day ? 'paid' : 'scheduled',
      });
    });

    return list.sort((a, b) => a.day - b.day);
  }, [sips, liabilities, recurring, userProfile.monthly_income, currentDay]);

  const upcomingDebits = events
    .filter((e) => e.isDebit && e.status === 'scheduled')
    .reduce((sum, e) => sum + e.amount, 0);

  const getEventBadge = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'salary':
        return 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 border-emerald-300 dark:border-emerald-500/20';
      case 'emi':
        return 'bg-rose-100 dark:bg-rose-500/10 text-rose-800 dark:text-rose-400 border-rose-300 dark:border-rose-500/20';
      case 'sip':
        return 'bg-indigo-100 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-400 border-indigo-300 dark:border-indigo-500/20';
      case 'credit_card':
        return 'bg-amber-100 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-300 dark:border-amber-500/20';
      default:
        return 'bg-blue-100 dark:bg-blue-500/10 text-blue-800 dark:text-blue-400 border-blue-300 dark:border-blue-500/20';
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Financial Calendar &amp; Timeline
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Synchronized view of upcoming SIP debits, loan EMIs, card bills, and salary credits.
            </p>
          </div>

          <div className="p-3 px-4 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-right shadow-sm">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Scheduled Outflows Remaining</span>
            <div className="text-lg font-bold text-rose-700 dark:text-rose-400 mt-0.5">
              {formatINR(upcomingDebits)}
            </div>
          </div>
        </div>

        {/* Timeline List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider px-2">
            <span>{monthYearLabel} Schedule</span>
            <span>{events.length} Obligations Tracked</span>
          </div>

          {events.length === 0 ? (
            <GlassCard className="!p-10 text-center">
              <p className="text-sm font-bold text-slate-900 dark:text-white">No scheduled obligations yet</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Add SIPs, loan EMIs, recurring subscriptions, or set your monthly income in Settings to populate your financial calendar.
              </p>
            </GlassCard>
          ) : (
          <div className="space-y-3">
            {events.map((evt) => (
              <GlassCard
                key={evt.id}
                interactive
                className="!p-4 flex items-center justify-between gap-4 hover:border-indigo-500/40"
              >
                <div className="flex items-center gap-4">
                  {/* Date badge */}
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10px] uppercase font-bold text-slate-600 dark:text-slate-400">{monthShort}</span>
                    <span className="text-base font-extrabold text-slate-900 dark:text-white leading-none">
                      {evt.day}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {evt.title}
                      </h4>
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${getEventBadge(evt.type)}`}>
                        {evt.type.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 flex items-center gap-2">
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
                        ? 'text-slate-900 dark:text-white'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {evt.isDebit ? '-' : '+'}{formatINR(evt.amount)}
                  </div>
                  <span
                    className={`text-[10px] font-semibold ${
                      evt.status === 'paid'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-indigo-700 dark:text-indigo-400'
                    }`}
                  >
                    {evt.status === 'paid' ? 'Completed ✓' : 'Auto-Scheduled'}
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
