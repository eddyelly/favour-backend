import type { ReactNode } from 'react';

interface DashboardSectionHeaderProps {
  title: string;
  action?: ReactNode;
  className?: string;
}

/** Consistent compact title row for dashboard panels. */
export function DashboardSectionHeader({ title, action, className = '' }: DashboardSectionHeaderProps) {
  return <div className={`flex items-center justify-between gap-3 ${className}`.trim()}><h2 className="dashboard-heading">{title}</h2>{action}</div>;
}
