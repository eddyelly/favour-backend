import type { ReactNode } from 'react';

type Accent = 'pink' | 'yellow' | 'blue' | 'lilac';

interface PageMetricProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  accent?: Accent;
  detail?: ReactNode;
}

/** Large page-level summary metric for operational workspace screens. */
export function PageMetric({ label, value, icon, accent = 'blue', detail }: PageMetricProps) {
  return <div className={`dashboard-metric-${accent} relative flex min-h-[120px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4 text-[#25232e]`}>
    <span className="relative z-10 block text-[11px] font-semibold">{label}</span>
    <strong className="relative z-10 mt-1 block break-words font-mono text-[clamp(2rem,2.8vw,2.5rem)] font-bold leading-[1.05] tracking-[-0.04em] tabular-nums">{value}</strong>
    {detail && <span className="relative z-10 mt-1 text-[11px]">{detail}</span>}
    {icon}
  </div>;
}
