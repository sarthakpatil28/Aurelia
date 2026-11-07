'use client';

import React from 'react';

interface ProgressBarProps {
  value: number; // 0 to 100
  color?: string;
  className?: string;
  height?: string;
  showLabel?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  color = 'bg-indigo-500',
  className = '',
  height = 'h-2',
  showLabel = false,
}) => {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className={`w-full flex flex-col gap-1 ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400">
          <span>Progress</span>
          <span className="font-medium text-zinc-700 dark:text-zinc-200">{clamped.toFixed(0)}%</span>
        </div>
      )}
      <div className={`w-full bg-zinc-200/60 dark:bg-zinc-800/80 rounded-full overflow-hidden ${height}`}>
        <div
          className={`${height} ${color} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
