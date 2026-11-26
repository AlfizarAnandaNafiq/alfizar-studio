import React from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'neutral' | 'blue' | 'navy' | 'success' | 'warning' | 'danger' | 'purple';

const badgeStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  blue: 'bg-electric-50 text-electric-700 border-electric-200',
  navy: 'bg-navy-900 text-white border-navy-800',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  purple: 'bg-violet-50 text-violet-700 border-violet-200',
};

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        badgeStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
