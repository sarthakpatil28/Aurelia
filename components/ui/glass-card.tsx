'use client';

import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  subtle?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  interactive = false,
  subtle = false,
  ...props
}) => {
  const baseClass = subtle
    ? 'glass-card-subtle'
    : interactive
    ? 'glass-card-interactive'
    : 'glass-card';

  return (
    <div className={`${baseClass} p-5 md:p-6 relative overflow-hidden ${className}`} {...props}>
      {children}
    </div>
  );
};
