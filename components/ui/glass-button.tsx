'use client';

import React from 'react';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  icon,
  children,
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 rounded-lg',
    md: 'text-sm px-4 py-2 rounded-xl',
    lg: 'text-base px-6 py-3 rounded-2xl font-semibold',
  };

  const variantStyles = {
    primary: 'glass-btn-primary',
    secondary: 'glass-btn-secondary',
    danger:
      'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all font-medium inline-flex items-center justify-center gap-2 cursor-pointer',
    ghost:
      'bg-transparent hover:bg-white/10 dark:hover:bg-white/5 text-slate-800 dark:text-slate-100 border border-transparent font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-all',
  };

  return (
    <button
      className={`${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};
