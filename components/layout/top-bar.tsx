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
    <header className="sticky top-0 z-20 w-full h-14 border-b border-[#e6e5e1] dark:border-[#2f2f2f] bg-white/95 dark:bg-[#191919]/95 backdrop-blur-sm px-4 md:px-8 flex items-center justify-between">
      {/* Search Bar / Quick Finder */}
      <div className="flex items-center gap-3 w-72 md:w-96">
        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#787774] dark:text-[#8e8e8b]" />
          <input
            type="text"
            placeholder="Search transactions, accounts, budgets..."
            className="w-full pl-8 pr-4 py-1.5 text-xs md:text-sm rounded-md bg-[#f7f6f3] hover:bg-[#efefec] focus:bg-white dark:bg-[#252525] border border-[#e6e5e1] dark:border-[#373737] focus:outline-none focus:border-[#37352f] dark:focus:border-[#8e8e8b] text-[#191918] dark:text-[#ebebea] placeholder:text-[#9b9a97] transition-colors"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Safe-to-Spend Pill */}
        <div
          title="Safe to spend daily balance for the remainder of this month after all bills and emergency reserve"
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f7f6f3] dark:bg-[#252525] border border-[#e6e5e1] dark:border-[#2f2f2f] text-xs"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
          <span className="text-[#5c5b57] dark:text-[#b4b4b2]">Safe/Day:</span>
          <span className="font-semibold font-mono-num text-[#191918] dark:text-white">
            {formatINR(safeToSpend.daily)}
          </span>
        </div>

        {/* Quick Add Transaction Button */}
        <button
          onClick={onOpenAddTransaction}
          className="glass-btn-primary !px-3.5 !py-2 !text-xs md:!text-sm"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Transaction</span>
          <span className="sm:hidden">Add</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="relative p-2 rounded-xl text-slate-700 hover:text-slate-900 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200 dark:border-white/5 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 mt-2 w-80 md:w-96 glass-card p-4 shadow-xl z-50 border border-slate-200 dark:border-white/10 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-3">
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Notifications & Alerts
                </span>
                <span className="text-[11px] text-slate-500 font-semibold">
                  {unreadCount} unread
                </span>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-500">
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
                          : 'bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-slate-900 dark:text-zinc-100">
                          {notif.title}
                        </span>
                        {!notif.is_read && (
                          <span className="w-2 h-2 rounded-full bg-indigo-600 mt-1 shrink-0" />
                        )}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 mt-1 text-[11px] font-medium leading-relaxed">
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
          className="p-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 hover:scale-105 transition-all"
        >
          <Sparkles className="w-4 h-4" />
        </Link>
      </div>
    </header>
  );
};
