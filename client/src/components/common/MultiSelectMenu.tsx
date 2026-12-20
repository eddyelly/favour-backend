import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

interface MultiSelectMenuProps {
  value: string[];
  options: string[];
  onChange: (value: string[]) => void;
  ariaLabel: string;
  menuTitle?: string;
  className?: string;
}

/** A shared card-style picker for fields that accept more than one value. */
export function MultiSelectMenu({ value, options, onChange, ariaLabel, menuTitle, className = '' }: MultiSelectMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const selectionLabel = value.length === 1 ? value[0].replaceAll('_', ' ') : `${value.length} roles selected`;

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const toggleOption = (option: string) => {
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);
  };

  return <div ref={menuRef} className={`relative min-w-[9.5rem] ${className}`.trim()}>
    <button type="button" onClick={() => setOpen((current) => !current)} aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open} className={`flex h-10 w-full items-center justify-between gap-3 rounded-full border bg-white px-4 text-left text-xs font-semibold text-[#474550] shadow-[0_2px_10px_rgba(54,52,86,0.05)] transition focus:outline-none focus:ring-2 focus:ring-[#dbe5ff] ${open ? 'border-[#c6d4fa]' : 'border-[#e8e8f2] hover:border-[#c6d4fa]'}`}>
      <span className="min-w-0 truncate">{selectionLabel}</span><ChevronDown size={16} className={`shrink-0 text-[#777482] transition-transform ${open ? 'rotate-180' : ''}`} />
    </button>
    {open && <div role="listbox" aria-label={ariaLabel} aria-multiselectable="true" className="absolute left-0 z-40 mt-2 w-[min(21rem,calc(100vw-2rem))] overflow-hidden rounded-[24px] border border-[#d7dbe7] bg-[#f3f5fc] p-2 shadow-[0_16px_36px_rgba(54,52,86,0.20)]">
      <h3 className="px-3 pb-2 pt-1 text-sm font-bold text-[#343241]">{menuTitle ?? `Select ${ariaLabel}`}</h3>
      <div className="notification-list max-h-64 space-y-1 overflow-y-auto pr-1">
        {options.map((option) => {
          const isSelected = value.includes(option);
          return <button key={option} type="button" role="option" aria-selected={isSelected} onClick={() => toggleOption(option)} className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${isSelected ? 'bg-[#e3e8f8] text-[#252b3d]' : 'bg-white text-[#474550] hover:bg-[#faf9ff]'}`}><span className="min-w-0 truncate">{option.replaceAll('_', ' ')}</span>{isSelected && <Check size={17} className="shrink-0 text-[#34395b]" />}</button>;
        })}
      </div>
    </div>}
  </div>;
}
