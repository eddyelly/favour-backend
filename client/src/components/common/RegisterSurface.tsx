import type { ReactNode } from 'react';

interface RegisterSurfaceProps {
  children: ReactNode;
  minWidth?: string;
  className?: string;
}

/** Standard bounded, scroll-safe surface for the system's operational registers. */
export function RegisterSurface({ children, minWidth, className = '' }: RegisterSurfaceProps) {
  return <div className={`workspace-panel overflow-hidden ${className}`.trim()}><div className="overflow-x-auto"><div style={minWidth ? { minWidth } : undefined}>{children}</div></div></div>;
}
