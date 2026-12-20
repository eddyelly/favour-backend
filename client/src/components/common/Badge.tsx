import React from 'react';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'lavender';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  className?: string;
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  className = '',
  dot = true,
}) => {
  const variantStyles: Record<BadgeVariant, { bg: string; text: string; border: string; dot: string }> = {
    success: {
      bg: 'bg-emerald-50/90 dark:bg-pos-soft',
      text: 'text-emerald-800 font-semibold dark:text-pos-fg',
      border: 'border-emerald-200 dark:border-pos/30',
      dot: 'bg-emerald-600',
    },
    warning: {
      bg: 'bg-amber-50/90 dark:bg-warn-soft',
      text: 'text-amber-900 font-semibold dark:text-warn-fg',
      border: 'border-amber-200 dark:border-warn/30',
      dot: 'bg-amber-500',
    },
    danger: {
      bg: 'bg-rose-50/90 dark:bg-neg-soft',
      text: 'text-rose-800 font-semibold dark:text-neg-fg',
      border: 'border-rose-200 dark:border-neg/30',
      dot: 'bg-rose-600',
    },
    info: {
      bg: 'bg-sky-50/90 dark:bg-info-soft',
      text: 'text-sky-800 font-semibold dark:text-info',
      border: 'border-sky-200 dark:border-info/30',
      dot: 'bg-sky-600',
    },
    neutral: {
      bg: 'bg-slate-100/90 dark:bg-subtle',
      text: 'text-slate-800 font-medium dark:text-fg-2',
      border: 'border-slate-200 dark:border-line',
      dot: 'bg-slate-500',
    },
    lavender: {
      bg: 'bg-purple-50/90 dark:bg-purple-950/60',
      text: 'text-purple-800 font-semibold dark:text-purple-200',
      border: 'border-purple-200 dark:border-purple-800',
      dot: 'bg-purple-600',
    },
  };

  const current = variantStyles[variant];

  const sizeStyles = {
    sm: 'text-[11px] leading-tight px-2 py-0.5',
    md: 'text-xs leading-normal px-2.5 py-0.5',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border ${current.bg} ${current.text} ${current.border} ${sizeStyles[size]} transition-all tracking-tight tabular-nums select-none ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${current.dot}`} />}
      {children}
    </span>
  );
};
