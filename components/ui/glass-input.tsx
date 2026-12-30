'use client';

import React from 'react';

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const GlassInput: React.FC<GlassInputProps> = ({
  label,
  error,
  icon,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-3 text-slate-500 dark:text-slate-400 pointer-events-none">
            {icon}
          </span>
        )}
        <input
          className={`glass-input w-full ${icon ? 'pl-9' : 'pl-3'} ${
            error ? 'border-red-500 focus:border-red-600' : ''
          } ${className}`}
          {...props}
        />
      </div>
      {error && <span className="text-xs font-semibold text-red-600 mt-0.5">{error}</span>}
    </div>
  );
};
