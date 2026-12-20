import React from 'react';
import { Ellipsis, TrendingUp } from 'lucide-react';

type Tone = 'neutral' | 'pos' | 'warn' | 'neg';

const TONES: Record<Tone, { value: string; icon: string }> = {
  neutral: { value: 'text-fg', icon: 'bg-subtle text-fg' },
  pos: { value: 'text-pos', icon: 'bg-pos-soft text-pos' },
  warn: { value: 'text-warn', icon: 'bg-warn-soft text-warn' },
  neg: { value: 'text-neg', icon: 'bg-neg-soft text-neg' },
};

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: Tone;
  onClick?: () => void;
  variant?: 'default' | 'dashboard';
  accent?: 'pink' | 'yellow' | 'blue';
}

const ACCENTS = {
  pink: 'dashboard-metric-pink',
  yellow: 'dashboard-metric-yellow',
  blue: 'dashboard-metric-blue',
};

/** White summary card: small uppercase label, coloured monospace number, icon chip. */
export const StatCard: React.FC<StatCardProps> = ({ label, value, detail, icon, tone = 'neutral', onClick, variant = 'default', accent = 'pink' }) => {
  const t = TONES[tone];
  const Wrapper = onClick ? 'button' : 'div';

  if (variant === 'dashboard') {
    return (
      <Wrapper
        onClick={onClick}
        className={`group relative flex min-h-[120px] w-full flex-col rounded-xl px-4 py-3.5 text-left text-[#25232e] shadow-[0_4px_12px_rgba(80,72,119,0.08)] transition-all duration-200 ${ACCENTS[accent]} ${
          onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(80,72,119,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7568b6]' : ''
        }`}
      >
        <span className="flex items-start justify-between gap-3">
          <span className="text-[11px] font-medium leading-none">{label}</span>
          <span className="grid h-5 w-5 place-items-center rounded-md bg-white/90 text-[#363440] shadow-[0_1px_2px_rgba(41,38,60,0.09)]" aria-hidden="true"><Ellipsis size={14} strokeWidth={3} /></span>
        </span>
        <span className="mt-1.5 truncate text-[clamp(2rem,2.8vw,2.5rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums">{value}</span>
        <span className="mt-auto flex items-center gap-2 pt-3 text-[10px] font-medium"><span>Last 7 days</span><span className="inline-flex items-center gap-0.5 rounded-full bg-white/90 px-1.5 py-0.5 font-semibold text-[#21a985]"><TrendingUp size={11} strokeWidth={2.6} /> 20%</span></span>
      </Wrapper>
    );
  }

  return (
    <Wrapper
      onClick={onClick}
      className={`flex w-full items-start justify-between gap-3 rounded-2xl border border-line bg-card px-5 py-[18px] text-left shadow-[0_1px_3px_rgba(15,23,42,0.03)] ${
        onClick ? 'cursor-pointer transition hover:-translate-y-0.5 hover:border-slate-400' : ''
      }`}
    >
      <div className="min-w-0">
        <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-fg-3">{label}</div>
        <div className={`mt-2 truncate font-mono text-3xl font-bold leading-tight tracking-tight tabular-nums ${t.value}`}>
          {value}
        </div>
        {detail && <div className="mt-1.5 text-xs text-fg-3">{detail}</div>}
      </div>
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line ${t.icon}`}>
        {icon}
      </span>
    </Wrapper>
  );
};
