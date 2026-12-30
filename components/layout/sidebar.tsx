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
    <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 border-r border-[#e6e5e1] dark:border-[#2f2f2f] bg-[#f7f6f3] dark:bg-[#202020] z-30 select-none">
      {/* Workspace Header */}
      <div className="px-4 py-3.5 flex items-center justify-between border-b border-[#e6e5e1] dark:border-[#2f2f2f]">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-7 h-7 rounded-md bg-[#191918] dark:bg-[#ebebea] flex items-center justify-center text-white dark:text-[#191918] font-bold text-sm">
            A
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm tracking-tight text-[#191918] dark:text-white">
                Aurelia
              </span>
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#eae9e4] dark:bg-[#2c2c2c] text-[#5c5b57] dark:text-[#b4b4b2]">
                {fyString}
              </span>
            </div>
          </div>
        </Link>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          className="p-1.5 rounded-md text-[#5c5b57] hover:text-[#191918] dark:text-[#b4b4b2] dark:hover:text-white hover:bg-[#eae9e4] dark:hover:bg-[#2c2c2c] transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
        <div className="text-[11px] font-semibold text-[#787774] dark:text-[#8e8e8b] px-2.5 mb-1.5">
          Workspace
        </div>

        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-[13px] transition-colors group ${
                isActive
                  ? 'bg-[#eae9e4] text-[#191918] font-semibold dark:bg-[#2c2c2c] dark:text-white'
                  : 'text-[#5c5b57] dark:text-[#b4b4b2] font-medium hover:bg-[#efefec] dark:hover:bg-[#272727] hover:text-[#191918] dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 ${
                    isActive
                      ? 'text-[#191918] dark:text-white'
                      : 'text-[#787774] dark:text-[#8e8e8b] group-hover:text-[#191918] dark:group-hover:text-white'
                  }`}
                />
                <span>{item.name}</span>
              </div>

              {item.badge && (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#e3e2de] dark:bg-[#333333] text-[#37352f] dark:text-[#ebebea]">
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
