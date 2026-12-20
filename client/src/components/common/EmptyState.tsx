import type { ComponentType, ReactNode } from 'react';
import type { LucideProps } from 'lucide-react';

/** A consistent message for an empty collection or an empty filtered result. */
export function EmptyState({ icon: Icon, title, description, action, embedded = false }: {
  icon: ComponentType<LucideProps>;
  title: string;
  description?: string;
  action?: ReactNode;
  embedded?: boolean;
}) {
  return <div className={`${embedded ? '' : 'workspace-panel'} px-6 py-12 text-center`} role="status">
    <span className="dashboard-metric-blue mx-auto flex h-12 w-12 items-center justify-center rounded-xl text-fg-2"><Icon size={22} aria-hidden="true" /></span>
    <h3 className="mt-4 text-sm font-semibold text-fg-1">{title}</h3>
    {description && <p className="mx-auto mt-1 max-w-md text-sm text-fg-3">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>;
}
