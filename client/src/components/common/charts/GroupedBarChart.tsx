import React, { useState } from 'react';

export interface BarGroup {
  label: string;
  values: [number, number];
}

interface GroupedBarChartProps {
  data: BarGroup[];
  seriesLabels: [string, string];
  /** Tailwind background classes for the two series. */
  seriesClasses?: [string, string];
  formatAxis: (v: number) => string;
  formatValue: (v: number) => string;
  height?: number;
  ariaLabel: string;
}

const niceStep = (max: number, ticks: number) => {
  const raw = max / ticks || 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return nice * pow;
};

/** Two-series bar chart drawn with plain elements, so it follows the theme tokens. */
export const GroupedBarChart: React.FC<GroupedBarChartProps> = ({
  data,
  seriesLabels,
  seriesClasses = ['bg-chart-muted', 'bg-pos'],
  formatAxis,
  formatValue,
  height = 280,
  ariaLabel,
}) => {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.flatMap((d) => d.values));
  const step = niceStep(max, 5);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).reverse();

  return (
    <figure className="m-0" aria-label={ariaLabel}>
      <div className="flex" style={{ height }}>
        {/* Y axis: labels sit on the grid lines */}
        <div className="relative w-12 shrink-0 pr-2">
          <div className="absolute inset-x-0 bottom-6 top-0">
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute right-2 -translate-y-1/2 text-[11px] leading-none tabular-nums text-fg-3"
                style={{ top: `${(1 - t / top) * 100}%` }}
              >
                {formatAxis(t)}
              </span>
            ))}
          </div>
        </div>

        <div className="min-w-0 flex-1 overflow-x-auto">
          <div className="relative flex h-full flex-col" style={{ minWidth: data.length * 40 }}>
            {/* Grid lines */}
            <div className="pointer-events-none absolute inset-x-0 bottom-6 top-0">
              {ticks.map((t) => (
                <div
                  key={t}
                  className={`absolute inset-x-0 border-t ${t === 0 ? 'border-line' : 'border-subtle'}`}
                  style={{ top: `${(1 - t / top) * 100}%` }}
                />
              ))}
            </div>

            {/* Bars */}
            <div className="relative flex flex-1 items-end">
              {data.map((d, i) => {
                const pct = d.values[0] > 0 ? Math.round((d.values[1] / d.values[0]) * 100) : 0;
                return (
                  <div
                    key={d.label}
                    className="relative flex h-full flex-1 items-end justify-center gap-[3px] px-1"
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    tabIndex={0}
                    aria-label={`${d.label}: ${seriesLabels[0]} ${formatValue(d.values[0])}, ${seriesLabels[1]} ${formatValue(d.values[1])}`}
                  >
                    {d.values.map((v, s) => (
                      <div
                        key={s}
                        className={`w-full max-w-[18px] rounded-t-[5px] transition-opacity ${seriesClasses[s]} ${
                          hover !== null && hover !== i ? 'opacity-50' : ''
                        }`}
                        style={{ height: `${(v / top) * 100}%`, minHeight: v > 0 ? 2 : 0 }}
                      />
                    ))}

                    {hover === i && (
                      <div
                        className={`pointer-events-none absolute top-0 z-10 w-max rounded-lg bg-ink px-2.5 py-1.5 text-xs text-on-ink shadow-lg ${
                          i < 2 ? 'left-0' : i > data.length - 3 ? 'right-0' : 'left-1/2 -translate-x-1/2'
                        }`}
                      >
                        <div className="font-bold">{d.label}</div>
                        <div className="tabular-nums">
                          {seriesLabels[0]}: {formatValue(d.values[0])}
                        </div>
                        <div className="tabular-nums">
                          {seriesLabels[1]}: {formatValue(d.values[1])} ({pct}%)
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* X labels */}
            <div className="flex h-6 items-end">
              {data.map((d) => (
                <div key={d.label} className="flex-1 truncate px-0.5 text-center text-[11px] text-fg-3">
                  {d.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
};
