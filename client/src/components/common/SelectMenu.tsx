import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectMenuOption {
  label: string;
  value: string;
}

interface SelectMenuProps {
  value: string;
  options: SelectMenuOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  menuTitle?: string;
  className?: string;
}

/** A shared, search-free select with a card-style option menu. */
export function SelectMenu({ value, options, onChange, ariaLabel, menuTitle, className = '' }: SelectMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [popoverPosition, setPopoverPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const selected = options.find((option) => option.value === value) ?? options[0];

  const updatePopoverPosition = () => {
    const trigger = menuRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(336, window.innerWidth - 32);
    setPopoverPosition({
      top: rect.bottom + 8,
      left: Math.max(16, Math.min(rect.right - width, window.innerWidth - width - 16)),
      width,
    });
  };

  useEffect(() => {
    if (!open) return;
    updatePopoverPosition();
    const closeOnOutsidePointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !popoverRef.current?.contains(target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    const reposition = () => updatePopoverPosition();
    document.addEventListener('mousedown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
  }, [open]);

  return <div ref={menuRef} className={`relative min-w-[9.5rem] ${className}`.trim()}>
    <button type="button" onClick={() => setOpen((current) => !current)} aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open} className={`flex h-10 w-full items-center justify-between gap-3 rounded-[var(--input-radius)] border bg-white px-4 text-left text-xs font-semibold text-[#474550] shadow-[0_2px_10px_rgba(54,52,86,0.05)] transition focus:outline-none focus:ring-2 focus:ring-[#dbe5ff] ${open ? 'border-[#c6d4fa]' : 'border-[#e8e8f2] hover:border-[#c6d4fa]'}`}>
      <span className="min-w-0 truncate">{selected?.label}</span><ChevronDown size={16} className={`shrink-0 text-[#777482] transition-transform ${open ? 'rotate-180' : ''}`} />
    </button>
    {open && popoverPosition && createPortal(<div ref={popoverRef} role="listbox" aria-label={ariaLabel} style={{ top: popoverPosition.top, left: popoverPosition.left, width: popoverPosition.width }} className="fixed z-[70] overflow-hidden rounded-[24px] border border-[#d7dbe7] bg-[#f3f5fc] p-2 shadow-[0_16px_36px_rgba(54,52,86,0.20)]">
      <h3 className="px-3 pb-2 pt-1 text-sm font-bold text-[#343241]">{menuTitle ?? `Select ${ariaLabel}`}</h3>
      <div className="notification-list max-h-64 space-y-1 overflow-y-auto pr-1">
        {options.map((option) => {
          const isSelected = option.value === value;
          return <button key={option.value} type="button" role="option" aria-selected={isSelected} onClick={() => { onChange(option.value); setOpen(false); }} className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${isSelected ? 'bg-[#e3e8f8] text-[#252b3d]' : 'bg-white text-[#474550] hover:bg-[#faf9ff]'}`}><span className="min-w-0 truncate">{option.label}</span>{isSelected && <Check size={17} className="shrink-0 text-[#34395b]" />}</button>;
        })}
      </div>
    </div>, document.body)}
  </div>;
}
