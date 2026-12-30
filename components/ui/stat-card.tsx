'use client';

import React from 'react';
import { GlassCard } from './glass-card';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  icon?: React.ReactNode;
  iconBg?: string;
  badge?: React.ReactNode;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon,
  iconBg = 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  badge,
  onClick,
}) => {
  return (
    <GlassCard
      interactive={Boolean(onClick)}
      onClick={onClick}
      className="flex flex-col justify-between cursor-default"
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-[11px] uppercase tracking-[0.08em] font-bold text-slate-700 dark:text-slate-300">
          {title}
        </span>
        <div className="flex items-center gap-2">
          {badge}
          {icon && (
            <div className={`p-2.5 rounded-xl border border-slate-200/80 dark:border-white/10 ${iconBg} shrink-0`}>
              {icon}
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="text-2xl md:text-[28px] font-extrabold tracking-tight text-slate-950 dark:text-white font-mono-num">
          {value}
        </div>

        {(trend || subtitle) && (
          <div className="flex items-center gap-2 mt-2 text-xs">
            {trend && (
              <span
                className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-md ${
                  trend.isPositive
                    ? 'text-emerald-800 dark:text-emerald-400 bg-emerald-100/90 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/20'
                    : 'text-rose-800 dark:text-rose-400 bg-rose-100/90 dark:bg-rose-500/10 border border-rose-300 dark:border-rose-500/20'
                }`}
              >
                {trend.isPositive ? (
                  <TrendingUp className="w-3 h-3 stroke-[2.5]" />
                ) : (
                  <TrendingDown className="w-3 h-3 stroke-[2.5]" />
                )}
                {trend.value}
              </span>
            )}
            {subtitle && (
              <span className="text-slate-600 dark:text-slate-300 font-medium truncate">
                {subtitle}
              </span>
            )}
          </div>
        )}
      </div>
    </GlassCard>
  );
};
