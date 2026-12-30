'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Receipt,
  Landmark,
  PieChart,
  Target,
  TrendingUp,
  Repeat,
  CreditCard,
  Calendar,
  Sparkles,
  FileSpreadsheet,
  Settings,
  Crown,
  Sun,
  Moon,
  ShieldAlert,
} from 'lucide-react';
import { useTheme } from '@/lib/context/ThemeContext';
import { useFinance } from '@/lib/context/FinanceContext';
import { getFinancialYear } from '@/lib/utils/formatters';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Transactions', href: '/transactions', icon: Receipt },
  { name: 'Accounts', href: '/accounts', icon: Landmark },
  { name: 'Spending', href: '/spending', icon: PieChart },
  { name: 'Budgets', href: '/budgets', icon: Target },
  { name: 'Goals & Emergency', href: '/goals', icon: ShieldAlert },
  { name: 'Investments', href: '/investments', icon: TrendingUp },
  { name: 'SIP Manager', href: '/sip', icon: Repeat },
  { name: 'Loans & Liabilities', href: '/liabilities', icon: CreditCard },
  { name: 'Subscriptions', href: '/subscriptions', icon: Repeat },
  { name: 'Calendar', href: '/calendar', icon: Calendar },
  { name: 'AI Assistant', href: '/assistant', icon: Sparkles, badge: 'AI' },
  { name: 'Reports & Tax', href: '/reports', icon: FileSpreadsheet },
];

export const Sidebar = () => {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { userProfile } = useFinance();
  const { fyString } = getFinancialYear();

  return (
    <aside className="hidden lg:flex flex-col w-72 h-screen sticky top-0 border-r border-slate-200 dark:border-white/10 bg-white/95 dark:bg-slate-950/80 backdrop-blur-2xl z-30 select-none shadow-xs">
      {/* Brand Header */}
      <div className="p-6 pb-4 flex items-center justify-between border-b border-slate-200/80 dark:border-white/5">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-blue-500 flex items-center justify-center shadow-md shadow-indigo-500/25 border border-white/20 group-hover:scale-105 transition-transform">
            <span className="text-white font-extrabold text-xl tracking-wider">A</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
                AURELIA
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                {fyString}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-300 font-semibold">India</span>
            </div>
          </div>
        </Link>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          className="p-2 rounded-xl text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-white/5 transition-all hover:scale-105 cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider px-3 mb-2">
          Financial Hub
        </div>

        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all group ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/25 shadow-xs'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100/90 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-500 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-zinc-200'
                  }`}
                />
                <span>{item.name}</span>
              </div>

              {item.badge && (
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-indigo-600 text-white shadow-xs">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Premium Upgrade & Profile Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-white/5 space-y-3">
        {userProfile.subscription_tier === 'premium' ? (
          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <div>
                <div className="text-xs font-bold text-amber-900 dark:text-amber-400">
                  Aurelia Premium
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-300 font-medium">
                  AI & Simulation active
                </div>
              </div>
            </div>
            <Link
              href="/pricing"
              className="text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:underline"
            >
              Manage
            </Link>
          </div>
        ) : (
          <Link
            href="/pricing"
            className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white block shadow-md hover:opacity-95 transition-all text-center"
          >
            <div className="flex items-center justify-center gap-2 text-xs font-bold mb-0.5">
              <Crown className="w-4 h-4" /> Upgrade to Premium
            </div>
            <div className="text-[10px] text-indigo-100 font-medium">
              ₹199/mo • AI Advisor & Insights
            </div>
          </Link>
        )}

        <div className="flex items-center justify-between px-2 pt-1">
          <Link href="/settings" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-500/20 border border-indigo-300 dark:border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-700 dark:text-indigo-400">
              {userProfile.full_name?.charAt(0) || 'U'}
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 transition-colors">
                {userProfile.full_name}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-300 font-medium capitalize">
                {userProfile.subscription_tier} Plan
              </div>
            </div>
          </Link>

          <Link
            href="/settings"
            title="Settings"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </aside>
  );
};
