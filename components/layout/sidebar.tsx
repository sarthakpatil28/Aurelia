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
    <aside className="hidden lg:flex flex-col w-72 h-screen sticky top-0 border-r border-zinc-200/60 dark:border-white/10 bg-white/60 dark:bg-zinc-950/70 backdrop-blur-2xl z-30 select-none">
      {/* Brand Header */}
      <div className="p-6 pb-4 flex items-center justify-between border-b border-zinc-200/40 dark:border-white/5">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-blue-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 border border-white/20 group-hover:scale-105 transition-transform">
            <span className="text-white font-bold text-xl tracking-wider">A</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
                AURELIA
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                {fyString}
              </span>
              <span className="text-[10px] text-zinc-400 font-medium">India</span>
            </div>
          </div>
        </Link>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200/50 dark:border-white/5 transition-all hover:scale-105"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider px-3 mb-2">
          Financial Hub
        </div>

        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-500/15 to-blue-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/25 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100/70 dark:hover:bg-white/5 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300'
                  }`}
                />
                <span>{item.name}</span>
              </div>

              {item.badge && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-sm">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Premium Upgrade & Profile Footer */}
      <div className="p-4 border-t border-zinc-200/40 dark:border-white/5 space-y-3">
        {userProfile.subscription_tier === 'premium' ? (
          <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-transparent border border-amber-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-500" />
              <div>
                <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  Aurelia Premium
                </div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  AI & Simulation active
                </div>
              </div>
            </div>
            <Link
              href="/pricing"
              className="text-[11px] font-medium text-amber-600 dark:text-amber-300 hover:underline"
            >
              Manage
            </Link>
          </div>
        ) : (
          <Link
            href="/pricing"
            className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white block shadow-lg shadow-indigo-500/20 hover:opacity-95 transition-all text-center"
          >
            <div className="flex items-center justify-center gap-2 text-xs font-semibold mb-0.5">
              <Crown className="w-4 h-4" /> Upgrade to Premium
            </div>
            <div className="text-[10px] text-indigo-100">
              ₹199/mo • AI Advisor & Insights
            </div>
          </Link>
        )}

        <div className="flex items-center justify-between px-2 pt-1">
          <Link href="/settings" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {userProfile.full_name?.charAt(0) || 'U'}
            </div>
            <div className="text-left">
              <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-indigo-500 transition-colors">
                {userProfile.full_name}
              </div>
              <div className="text-[10px] text-zinc-400 capitalize">
                {userProfile.subscription_tier} Plan
              </div>
            </div>
          </Link>

          <Link
            href="/settings"
            title="Settings"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </aside>
  );
};
