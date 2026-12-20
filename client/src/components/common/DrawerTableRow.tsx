import type { KeyboardEvent, ReactNode } from 'react';

interface DrawerTableRowProps {
  children: ReactNode;
  onOpen: () => void;
  label: string;
  className?: string;
}

/** Shared, accessible row trigger for records that open the system detail drawer. */
export function DrawerTableRow({ children, onOpen, label, className = '' }: DrawerTableRowProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpen();
    }
  };

  return <tr tabIndex={0} aria-label={label} onClick={onOpen} onKeyDown={handleKeyDown} className={`cursor-pointer transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#34395b] ${className}`.trim()}>{children}</tr>;
}
