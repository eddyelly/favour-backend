import type { ReactNode } from 'react';

/** A labelled group of related fields inside a form. */
export function FormSection({ title, description, children, accent = 'blue' }: { title: string; description?: string; children: ReactNode; accent?: 'pink' | 'blue' | 'yellow' | 'lilac' }) {
  return <section className="space-y-4 border-b border-[var(--dashboard-line)] pb-5 last:border-0 last:pb-0">
    <div className="flex items-start gap-3">
      <span aria-hidden="true" className={`dashboard-metric-${accent} mt-1 h-3 w-3 shrink-0 rounded-full`} />
      <div><h3 className="text-sm font-bold tracking-tight text-fg">{title}</h3>{description && <p className="mt-1 text-xs leading-relaxed text-fg-3">{description}</p>}</div>
    </div>
    {children}
  </section>;
}

/** Responsive field layout; individual fields may span both columns. */
export function FormGrid({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${className}`.trim()}>{children}</div>;
}

/** Shared summary surface for a calculated value or preview. */
export function FormSummary({ label, value, detail, accent = 'yellow' }: { label: ReactNode; value: ReactNode; detail?: ReactNode; accent?: 'yellow' | 'blue' | 'pink' | 'lilac' }) {
  return <div className={`dashboard-metric-${accent} flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 text-[#25232e]`}>
    <div><span className="block text-xs font-semibold">{label}</span><strong className="mt-1 block font-mono text-lg font-bold tabular-nums">{value}</strong></div>
    {detail && <div className="text-xs font-medium sm:text-right">{detail}</div>}
  </div>;
}

/** Consistent, wrapping actions for forms with two or more buttons. */
export function FormActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--dashboard-line)] pt-4">{children}</div>;
}

interface FormChoiceGroupProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** Shared switcher for page views and single-choice form controls. */
export function ChoiceSwitcher<T extends string>({ label, value, options, onChange }: FormChoiceGroupProps<T>) {
  return <div className="workspace-tabs" role="group" aria-label={label}>
    {options.map((option) => <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)} className={`workspace-tab focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#7568b6] ${value === option.value ? 'workspace-tab-active' : ''}`}>{option.label}</button>)}
  </div>;
}

/** A labelled, keyboard-operable set of mutually exclusive choices. */
export function FormChoiceGroup<T extends string>({ label, value, options, onChange }: FormChoiceGroupProps<T>) {
  return <fieldset className="min-w-0">
    <legend className="mb-1.5 text-xs font-semibold text-fg-2">{label}</legend>
    <ChoiceSwitcher label={label} value={value} options={options} onChange={onChange} />
  </fieldset>;
}
