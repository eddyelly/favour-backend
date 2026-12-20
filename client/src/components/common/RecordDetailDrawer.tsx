import type { ReactNode } from 'react';
import { DetailDrawer } from './DetailDrawer';

interface RecordDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabel: string;
  title: string;
  children: ReactNode;
}

interface DrawerSectionProps {
  title: string;
  children: ReactNode;
  className?: string;
}

/** Student-record-style identity area for a selected record. */
export function DrawerHero({ title, subtitle, status, icon }: { title: ReactNode; subtitle?: ReactNode; status?: ReactNode; icon?: ReactNode }) {
  return <div className="student-record-hero"><div className="flex min-w-0 items-center gap-3">
    {icon && <span className="student-section-icon h-11 w-11 shrink-0" aria-hidden="true">{icon}</span>}
    <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="break-words text-xl font-semibold tracking-tight text-fg">{title}</h2>{status}</div>{subtitle && <p className="mt-2 break-words text-xs text-fg-3">{subtitle}</p>}</div>
  </div></div>;
}

/** Compact record summary with the shared drawer metric treatment. */
export function DrawerMetric({ label, value, accent = 'blue', icon, detail }: { label: string; value: ReactNode; accent?: 'pink' | 'blue' | 'yellow' | 'lilac'; icon?: ReactNode; detail?: ReactNode }) {
  return <div className={`dashboard-metric-${accent} relative flex min-h-[104px] min-w-0 flex-col justify-between overflow-hidden rounded-xl px-4 py-4 text-[#25232e]`}>
    <span className="relative z-10 text-xs font-semibold">{label}</span><div className="relative z-10 mt-2 break-words font-mono text-sm font-bold tabular-nums">{value}</div>{detail && <p className="text-xs text-fg-3">{detail}</p>}{icon}
  </div>;
}

/**
 * Canonical system drawer for a selected record. Use this for table-row detail views.
 * It deliberately composes the base drawer so all record panes retain one shell.
 */
export function RecordDetailDrawer({ isOpen, onClose, ariaLabel, title, children }: RecordDetailDrawerProps) {
  return <DetailDrawer isOpen={isOpen} onClose={onClose} ariaLabel={ariaLabel} title={title}>
    <div className="space-y-5">{children}</div>
  </DetailDrawer>;
}

/** Standard internal panel for a record drawer. */
export function DrawerSection({ title, children, className = '' }: DrawerSectionProps) {
  return <section className={`dashboard-surface p-5 ${className}`.trim()}>
    <h3 className="dashboard-heading">{title}</h3>
    <div className="mt-3">{children}</div>
  </section>;
}
