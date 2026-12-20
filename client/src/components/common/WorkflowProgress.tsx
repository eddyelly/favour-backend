import { Fragment } from 'react';
import { Check } from 'lucide-react';

/** Read-only workflow progress with text labels and a scrollable narrow layout. */
export function WorkflowProgress({ steps, current, label = 'Workflow progress' }: { steps: string[]; current: string; label?: string }) {
  const currentIndex = steps.indexOf(current);
  return <div className="overflow-x-auto px-4 pb-2 pt-1" role="group" aria-label={label}>
    <ol className="flex min-w-[620px] items-start">
      {steps.map((step, index) => {
        const complete = currentIndex >= 0 && index <= currentIndex;
        return <Fragment key={step}>
          {index > 0 && <li aria-hidden="true" className={`mt-4 h-0.5 min-w-0 flex-1 ${complete ? 'bg-[var(--dashboard-blue)]' : 'bg-[var(--dashboard-line)]'}`} />}
          <li className="flex w-8 shrink-0 flex-col items-center text-center" aria-current={index === currentIndex ? 'step' : undefined}>
            <span className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${complete ? 'bg-[var(--dashboard-blue)] text-[#252b3d]' : 'bg-[var(--dashboard-panel-muted)] text-[var(--dashboard-muted)]'} ${index === currentIndex ? 'ring-4 ring-[var(--dashboard-selected)]' : ''}`}>
              {complete ? <Check size={14} aria-hidden="true" /> : index + 1}
            </span>
            <span className={`mt-1.5 whitespace-nowrap text-[11px] font-semibold ${index === 0 ? 'self-start' : index === steps.length - 1 ? 'self-end' : ''} ${complete ? 'text-fg-2' : 'text-fg-3'}`}>{step}</span>
          </li>
        </Fragment>;
      })}
    </ol>
  </div>;
}
