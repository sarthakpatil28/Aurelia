'use client';

import React, { useState } from 'react';
import {
  Bell,
  Plus,
  ShieldCheck,
  Search,
  CheckCheck,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR } from '@/lib/utils/formatters';
import Link from 'next/link';

interface TopBarProps {
  onOpenAddTransaction: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenAddTransaction }) => {
  const { safeToSpend, notifications, markNotificationRead } = useFinance();
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <header className="sticky top-0 z-20 w-full h-16 border-b border-zinc-200/50 dark:border-white/10 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-2xl px-4 md:px-8 flex items-center justify-between">
      {/* Search Bar / Quick Finder */}
      <div className="flex items-center gap-3 w-72 md:w-96">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search transactions, accounts, budgets..."
            className="w-full pl-9 pr-4 py-1.5 text-xs md:text-sm rounded-xl bg-zinc-100/80 dark:bg-zinc-900/80 border border-zinc-200/50 dark:border-white/5 focus:outline-none focus:border-indigo-500/50 text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 transition-all"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 md:gap-4">
        {/* Safe-to-Spend Pill */}
        <div
          title="Safe to spend daily balance for the remainder of this month after all bills and emergency reserve"
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-zinc-500 dark:text-zinc-400">Safe/Day:</span>
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
            {formatINR(safeToSpend.daily)}
          </span>
        </div>

        {/* Quick Add Transaction Button */}
        <button
          onClick={onOpenAddTransaction}
          className="glass-btn-primary !px-3.5 !py-1.5 !text-xs md:!text-sm"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Transaction</span>
          <span className="sm:hidden">Add</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="relative p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900/80 border border-zinc-200/50 dark:border-white/5 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 mt-2 w-80 md:w-96 glass-card p-4 shadow-2xl z-50 border border-white/20 dark:border-white/10 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200/50 dark:border-zinc-800/80 mb-3">
                <span className="text-xs font-semibold text-zinc-900 dark:text-white uppercase tracking-wider">
                  Notifications & Alerts
                </span>
                <span className="text-[11px] text-zinc-400">
                  {unreadCount} unread
                </span>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-xs text-zinc-400">
                    No active notifications
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => markNotificationRead(notif.id)}
                      className={`p-2.5 rounded-xl text-xs transition-colors cursor-pointer border ${
                        notif.is_read
                          ? 'bg-transparent border-transparent opacity-60'
                          : 'bg-indigo-500/5 dark:bg-indigo-500/10 border-indigo-500/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                          {notif.title}
                        </span>
                        {!notif.is_read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1 shrink-0" />
                        )}
                      </div>
                      <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-[11px]">
                        {notif.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Quick AI link */}
        <Link
          href="/assistant"
          title="Ask Aurelia AI"
          className="p-2 rounded-xl bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 hover:scale-105 transition-all"
        >
          <Sparkles className="w-4 h-4" />
        </Link>
      </div>
    </header>
  );
};
