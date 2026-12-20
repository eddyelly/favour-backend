import type { HTMLAttributes } from 'react';

/** Keeps wide tables scrollable within their own boundary on narrow screens. */
export function TableScroll({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`overflow-x-auto ${className}`.trim()} {...props} />;
}
