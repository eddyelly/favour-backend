import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface DashboardActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  primary?: boolean;
}

/** Compact dashboard action with primary and secondary treatments. */
export function DashboardActionButton({ children, primary = false, className = '', ...props }: DashboardActionButtonProps) {
  return <button className={`dashboard-action ${primary ? 'dashboard-action-primary' : ''} ${className}`.trim()} {...props}>{children}</button>;
}
