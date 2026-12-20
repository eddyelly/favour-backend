import React from 'react';

export interface DonutSegment {
  label: string;
  value: number;
  /** CSS colour, e.g. 'var(--c-chart-a)'. */
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  centerLabel: string;
  centerValue: React.ReactNode;
  size?: number;
  ariaLabel: string;
}

/** Ring chart drawn in SVG; colours come from theme variables so it follows dark mode. */
export const DonutChart: React.FC<DonutChartProps> = ({ segments, centerLabel, centerValue, size = 200, ariaLabel }) => {
  const stroke = 22;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((a, s) => a + s.value, 0);
  const gap = total > 0 && segments.filter((s) => s.value > 0).length > 1 ? stroke + 6 : 0; // room for the round caps

  let offset = 0;
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={ariaLabel} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--c-subtle)" strokeWidth={stroke} />
        {total > 0 &&
          segments.map((s) => {
            const len = (s.value / total) * c;
            const dash = Math.max(0, len - gap);
            const el = (
              <circle
                key={s.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={`${dash} ${c - dash}`}
                strokeDashoffset={-offset - gap / 2}
              >
                <title>{`${s.label}: ${s.value}`}</title>
              </circle>
            );
            offset += len;
            return el;
          })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xs text-fg-3">{centerLabel}</span>
        <span className="font-mono text-[28px] font-bold leading-tight tracking-tight tabular-nums text-fg">{centerValue}</span>
      </div>
    </div>
  );
};
