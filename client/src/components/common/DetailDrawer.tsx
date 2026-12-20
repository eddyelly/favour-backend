import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface DetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabel: string;
  title?: string;
  contentScroll?: 'outer' | 'inner';
  children: React.ReactNode;
}

/** Keeps detailed records in context while the workspace remains visible behind it. */
export function DetailDrawer({ isOpen, onClose, ariaLabel, title, contentScroll = 'outer', children }: DetailDrawerProps) {
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      const panel = panelRef.current;
      if (!panel || document.querySelector('[role="listbox"]')) return;
      const dialogs = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
      if (dialogs.length && !dialogs[dialogs.length - 1].contains(panel)) return;
      if (event.key === 'Escape') { event.preventDefault(); closeRef.current(); return; }
      if (event.key !== 'Tab') return;
      const controls = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')).filter((element) => element.getClientRects().length > 0);
      if (!controls.length) { event.preventDefault(); return; }
      if (event.shiftKey && (document.activeElement === controls[0] || document.activeElement === panel)) { event.preventDefault(); controls[controls.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === controls[controls.length - 1]) { event.preventDefault(); controls[0].focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return <div className="fixed inset-0 z-40 flex justify-end" aria-label={ariaLabel} role="dialog" aria-modal="true">
    <button type="button" aria-label="Close details" onClick={onClose} className="detail-drawer-backdrop absolute inset-0 cursor-default" />
    <aside ref={panelRef} tabIndex={-1} className="detail-drawer-panel relative flex h-dvh max-h-dvh w-full max-w-[50rem] flex-col overflow-hidden">
      <div className="detail-drawer-header">
        <h2>{title ?? ariaLabel}</h2>
        <button type="button" onClick={onClose} className="detail-drawer-close flex h-9 w-9 items-center justify-center" aria-label="Close details"><X size={18} /></button>
      </div>
      <div className={`detail-drawer-scroll notification-list min-h-0 flex-1 overscroll-contain p-5 sm:p-6 ${contentScroll === 'inner' ? 'overflow-hidden' : 'overflow-y-auto'}`}>{children}</div>
    </aside>
  </div>;
}
