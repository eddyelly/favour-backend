import type { ReactNode } from 'react';

/** Dashboard-coloured surface for a metric with richer, feature-owned content. */
export function MetricPanel({ accent = 'blue', children, className = '' }: { accent?: 'pink' | 'blue' | 'yellow' | 'lilac'; children: ReactNode; className?: string }) {
  return <div className={`dashboard-metric-${accent} flex h-full min-w-0 flex-col rounded-xl p-4 text-[#25232e] ${className}`.trim()}>{children}</div>;
}
