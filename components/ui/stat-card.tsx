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
  iconBg = 'bg-blue-500/10 text-blue-500',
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
        <span className="text-xs md:text-sm font-medium text-zinc-500 dark:text-zinc-400">
          {title}
        </span>
        <div className="flex items-center gap-2">
          {badge}
          {icon && (
            <div className={`p-2.5 rounded-xl ${iconBg} shrink-0`}>
              {icon}
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          {value}
        </div>

        {(trend || subtitle) && (
          <div className="flex items-center gap-2 mt-2 text-xs">
            {trend && (
              <span
                className={`inline-flex items-center gap-0.5 font-medium px-1.5 py-0.5 rounded-md ${
                  trend.isPositive
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                    : 'text-rose-600 dark:text-rose-400 bg-rose-500/10'
                }`}
              >
                {trend.isPositive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {trend.value}
              </span>
            )}
            {subtitle && (
              <span className="text-zinc-500 dark:text-zinc-400 truncate">
                {subtitle}
              </span>
            )}
          </div>
        )}
      </div>
    </GlassCard>
  );
};
