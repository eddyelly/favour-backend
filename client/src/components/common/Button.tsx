import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'blue' | 'danger' | 'success' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  children: React.ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  fullWidth = false,
  loading = false,
  className = '',
  disabled,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-150 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none';

  const sizeClasses = {
    sm: 'h-8 px-3 gap-1.5 text-[11px]',
    md: 'h-10 px-3 gap-2 text-[11px]',
    lg: 'h-11 px-5 gap-2.5 text-sm font-bold',
  };

  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      'bg-[var(--dashboard-pink)] hover:bg-[var(--dashboard-primary-hover)] text-[var(--dashboard-primary-text)] border border-transparent focus:ring-[#d795ef]/40 shadow-[0_2px_5px_rgba(204,91,173,0.20)] hover:shadow-[0_4px_10px_rgba(204,91,173,0.24)] dark:bg-[#f7abd9] dark:text-[#322432] dark:border-transparent',
    secondary:
      'bg-[#f6f5ff] hover:bg-[#eeecfb] text-[#474550] border border-[#e8e8f2] focus:ring-[#dbe5ff] dark:bg-subtle dark:text-fg dark:border-line dark:hover:bg-line',
    outline:
      'border border-[#e8e8f2] hover:border-[#c6d4fa] bg-white hover:bg-[#faf9ff] text-[#474550] hover:text-[#25232e] focus:ring-[#dbe5ff] dark:bg-card dark:border-line dark:text-fg-2 dark:hover:bg-subtle dark:hover:text-fg',
    blue:
      'border border-transparent bg-[var(--dashboard-blue)] hover:bg-[var(--dashboard-selected)] text-[#252b3d] focus:ring-[#7568b6]/50',
    danger:
      'bg-[#851010] hover:bg-[#6c0b0b] text-white border border-[#851010]/50 focus:ring-rose-500/30 shadow-xs',
    success:
      'bg-[#047857] hover:bg-[#065f46] text-white border border-[#047857]/50 focus:ring-emerald-600/30 shadow-xs',
    ghost:
      'bg-transparent hover:bg-[#f6f5ff] text-[#6f6d78] hover:text-[#25232e] focus:ring-[#dbe5ff] dark:text-fg-2 dark:hover:bg-subtle dark:hover:text-fg',
  };

  return (
    <button
      className={`${base} ${sizeClasses[size]} ${variantClasses[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      <span>{children}</span>
    </button>
  );
};
