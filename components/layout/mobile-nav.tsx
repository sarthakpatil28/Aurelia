'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Receipt,
  Sparkles,
  PieChart,
  Menu,
  X,
  Landmark,
  Target,
  ShieldAlert,
  TrendingUp,
  Repeat,
  CreditCard,
  Calendar,
  FileSpreadsheet,
  Settings,
  Crown,
} from 'lucide-react';

export const MobileNav = () => {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const primaryItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', href: '/transactions', icon: Receipt },
    { name: 'AI Advisor', href: '/assistant', icon: Sparkles },
    { name: 'Spending', href: '/spending', icon: PieChart },
  ];

  const secondaryItems = [
    { name: 'Accounts', href: '/accounts', icon: Landmark },
    { name: 'Budgets', href: '/budgets', icon: Target },
    { name: 'Goals & Emergency', href: '/goals', icon: ShieldAlert },
    { name: 'Investments', href: '/investments', icon: TrendingUp },
    { name: 'SIP Manager', href: '/sip', icon: Repeat },
    { name: 'Loans & Liabilities', href: '/liabilities', icon: CreditCard },
    { name: 'Subscriptions', href: '/subscriptions', icon: Repeat },
    { name: 'Calendar', href: '/calendar', icon: Calendar },
    { name: 'Reports & Tax', href: '/reports', icon: FileSpreadsheet },
    { name: 'Pricing & Plans', href: '/pricing', icon: Crown },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Bottom Floating Glass Dock */}
      <div className="lg:hidden fixed bottom-3 left-4 right-4 z-40">
        <div className="glass-card !rounded-2xl px-3 py-2 flex items-center justify-around shadow-2xl border border-white/20 dark:border-white/10 bg-white/80 dark:bg-slate-950/85">
          {primaryItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400 font-semibold scale-105'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px]">{item.name}</span>
              </Link>
            );
          })}

          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="flex flex-col items-center gap-1 p-2 rounded-xl text-slate-600 dark:text-slate-300"
          >
            {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span className="text-[10px]">Menu</span>
          </button>
        </div>
      </div>

      {/* Drawer Overlay for all items */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative glass-card !rounded-t-3xl p-6 border-t border-white/20 dark:border-white/10 bg-white/95 dark:bg-slate-950/95 max-h-[75vh] overflow-y-auto animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
              <span className="font-bold text-base text-slate-900 dark:text-white">
                Aurelia Navigation
              </span>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1 rounded-lg text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-8">
              {secondaryItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-medium border ${
                      isActive
                        ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30'
                        : 'border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-indigo-500" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
