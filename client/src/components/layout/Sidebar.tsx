import React, { useEffect, useState } from 'react';
import { PanelLeft, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { getNavForRole, isNavItemActive, NavBadge, NavTarget } from './navConfig';

interface SidebarProps {
  currentModule: string;
  currentSub?: string;
  onNavigate: (target: NavTarget) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentModule,
  currentSub,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}) => {
  const { activeRole } = useAuth();
  const { filteredStudents, uniformItems } = useData();
  const navGroups = getNavForRole(activeRole);
  const [collapsed, setCollapsed] = useState(false);

  const badgeCounts: Record<NavBadge, number> = {
    feeDefaulters: filteredStudents.filter((s) => s.outstandingBalance > 0).length,
    lowStock: uniformItems.filter((i) => i.status !== 'In Stock').length,
  };

  // Close the drawer with Escape on small screens.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseMobile();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Main navigation"
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-56 flex-col border-r border-[#e8e8f2] bg-white transition-[width,transform] duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:translate-x-0 ${collapsed ? 'lg:w-16' : 'lg:w-56'} ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className={`flex items-center gap-2.5 px-4 pb-6 pt-5 ${collapsed ? 'lg:flex-col lg:justify-center lg:gap-2 lg:px-2 lg:pb-4' : ''}`}>
          <button
            onClick={() => onNavigate({ module: 'Home' })}
            className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-xl text-left ${collapsed ? 'lg:flex-none' : ''}`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#e8e8f2] bg-white p-0.5">
              <img src="/favour-school-crest-clean.png" alt="Favour School crest" className="h-full w-full object-contain" />
            </span>
            <span className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <span className="block truncate text-[12px] font-extrabold uppercase leading-tight tracking-[-0.035em] text-[#23222d]">
                Favour Schools
              </span>
            </span>
          </button>
          <button onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'} aria-pressed={collapsed} className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#54525e] transition hover:bg-[#f6f5ff] lg:flex"><PanelLeft size={16} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} /></button>
          <button
            onClick={onCloseMobile}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-fg-3 hover:bg-subtle lg:hidden"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className={`flex-1 overflow-y-auto px-2 pb-4 ${collapsed ? 'lg:px-2' : ''}`}>
          <ul className="space-y-1">
            {navGroups.map((group, groupIndex) => {
              const GroupIcon = group.icon;
              return <React.Fragment key={`${group.label ?? 'navigation'}-${groupIndex}`}>
                {group.nested && !collapsed && (
                  <li className="mb-1 mt-3 flex items-center gap-2 px-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6f6d78]">
                    {GroupIcon && <GroupIcon size={15} strokeWidth={1.8} aria-hidden="true" />}
                    {group.label}
                  </li>
                )}
                {group.items.map((item) => {
                  const active = isNavItemActive(item, currentModule, currentSub);
                  const count = item.badge ? badgeCounts[item.badge] : 0;
                  const Icon = item.icon;
                  return (
                    <li key={item.id} className={group.nested && !collapsed ? 'pl-3' : ''}>
                      <button
                        onClick={() => onNavigate(item.target)}
                        aria-current={active ? 'page' : undefined}
                        title={collapsed ? item.label : undefined}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[14px] transition-all duration-200 ${collapsed ? 'lg:justify-center lg:px-2' : ''} ${
                          active
                            ? 'bg-[#dbe5ff] font-semibold text-[#252b3d] shadow-[0_2px_7px_rgba(101,124,193,0.12)]'
                            : 'font-medium text-[#51505d] hover:bg-[#f6f6fb] hover:text-[#262532]'
                        }`}
                      >
                        <Icon size={17} strokeWidth={1.8} className="shrink-0" />
                        <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>{item.label}</span>
                        {count > 0 && (
                          <span
                            className={`ml-auto rounded-md px-1.5 py-px font-mono text-[11px] font-bold tabular-nums ${collapsed ? 'lg:hidden' : ''} ${
                              active ? 'bg-white/55 text-[#252b3d]' : 'bg-[#fff0f7] text-[#d34a9f]'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </React.Fragment>;
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
};
