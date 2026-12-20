import type { HTMLAttributes, ReactNode } from 'react';

interface DashboardPanelProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  as?: 'section' | 'div' | 'aside';
}

/** Standard soft dashboard container shared by operational screens. */
export function DashboardPanel({ children, as: Tag = 'section', className = '', ...props }: DashboardPanelProps) {
  return <Tag className={`dashboard-surface ${className}`.trim()} {...props}>{children}</Tag>;
}
