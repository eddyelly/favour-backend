import React, { useEffect, useRef, useState } from 'react';
import { Bell, BookOpen, Check, CheckCheck, CircleDollarSign, ClipboardList, GraduationCap, HeartHandshake, LogOut, Menu, Monitor, Moon, Package, Presentation, RotateCcw, Search, ShieldCheck, ShoppingCart, Sun, UserRound, UsersRound, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useTheme, ThemePreference } from '../../context/ThemeContext';
import { ROLE_LABELS } from './navConfig';
import type { UserRole } from '../../types';
import { Button } from '../common/Button';

interface TopbarProps {
  currentModule: string;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onNavigate: (module: string) => void;
  onGoHome: () => void;
}

const THEME_OPTIONS: { id: ThemePreference; label: string; desc: string; Icon: typeof Sun }[] = [
  { id: 'light', label: 'Light', desc: 'Always light', Icon: Sun },
  { id: 'dark', label: 'Dark', desc: 'Always dark', Icon: Moon },
  { id: 'system', label: 'Automatic', desc: 'Follow this device', Icon: Monitor },
];

const ROLE_ICONS: Record<UserRole, typeof ShieldCheck> = {
  system_admin: ShieldCheck,
  school_admin: GraduationCap,
  head_teacher: ClipboardList,
  academic_officer: BookOpen,
  class_teacher: UsersRound,
  teacher: Presentation,
  finance_officer: CircleDollarSign,
  procurement_officer: ShoppingCart,
  storekeeper: Package,
  parent: HeartHandshake,
};

const initialsOf = (name: string) => {
  const parts = name.replace(/^(Dr|Mr|Mrs|Ms|Tr)\.?\s+/i, '').split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
};

export const Topbar: React.FC<TopbarProps> = ({ currentModule, onOpenMenu, onOpenSearch, onNavigate, onGoHome }) => {
  const { currentUser, activeRole, setActiveRole } = useAuth();
  const {
    notifications,
    markNotificationRead,
    dismissNotification,
    clearAllNotifications,
    resetToDemoData,
  } = useData();
  const { preference, setPreference, resolved } = useTheme();

  // Only one menu can be open at a time; clicking elsewhere closes it.
  const [openMenu, setOpenMenu] = useState<'theme' | 'notifications' | 'user' | null>(null);
  const menusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const onPointer = (e: MouseEvent) => {
      if (menusRef.current && !menusRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenMenu(null);
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenu]);

  const toggle = (menu: 'theme' | 'notifications' | 'user') => setOpenMenu((m) => (m === menu ? null : menu));
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleReset = () => {
    if (window.confirm('Reset all records to initial operational data? Any unsaved local edits will be reset.')) {
      resetToDemoData();
      setOpenMenu(null);
      onGoHome();
    }
  };

  const handleSignOut = async () => {
    await fetch(`${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000'}/api/v1/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    window.location.reload();
  };

  return (
    <header className="no-print sticky top-0 z-30 bg-[#f6f5ff]/95 backdrop-blur-sm dark:bg-[#0b1120]/95">
      <div className="flex min-h-[66px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-7">
        <button
          onClick={onOpenMenu}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#42414c] shadow-[0_2px_8px_rgba(54,52,86,0.08)] dark:bg-card dark:text-fg lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <h1 className="text-[21px] font-semibold tracking-[-0.035em] text-[#282631] dark:text-fg">{currentModule === 'Home' ? 'Dashboard' : currentModule}</h1>
        <div className="flex-1" />

        <button
          onClick={onOpenSearch}
          className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-4 text-left text-[12px] text-[#888793] shadow-[0_2px_10px_rgba(54,52,86,0.05)] transition-shadow hover:shadow-[0_3px_14px_rgba(54,52,86,0.10)] dark:bg-card dark:text-fg-3 md:max-w-[250px]"
        >
          <Search size={16} className="shrink-0" />
          <span className="flex-1 truncate">Search a student, receipt or staff member</span>
        </button>

        <div ref={menusRef} className="flex items-center gap-2.5">
          {/* Theme */}
          <div className="relative">
            <button
              onClick={() => toggle('theme')}
              aria-expanded={openMenu === 'theme'}
              aria-label={`Theme: ${THEME_OPTIONS.find((o) => o.id === preference)?.label}`}
              title="Appearance settings"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#42414c] shadow-[0_2px_8px_rgba(54,52,86,0.07)] transition-transform hover:-translate-y-px hover:bg-[#fff8fd] dark:bg-card dark:text-fg dark:hover:bg-subtle"
            >
              {preference === 'system' ? <Monitor size={18} /> : resolved === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {openMenu === 'theme' && (
              <div className="absolute right-0 z-50 mt-2 w-[min(20rem,calc(100vw-1.5rem))] overflow-hidden rounded-[28px] border border-[#d7dbe7] bg-[#f3f5fc] p-4 shadow-[0_16px_36px_rgba(54,52,86,0.20)] dark:border-line dark:bg-card">
                <div className="mb-3 flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#34395b] shadow-[0_1px_2px_rgba(54,52,86,0.05)] dark:bg-subtle dark:text-fg"><Monitor size={17} /></span><span className="flex-1"><b className="block text-sm text-[#25232e] dark:text-fg">Appearance</b><span className="block text-[11px] text-[#777482] dark:text-fg-3">Choose how the workspace looks</span></span><button onClick={() => setOpenMenu(null)} aria-label="Close appearance menu" className="grid h-8 w-8 place-items-center rounded-full text-[#525565] transition hover:bg-white hover:text-[#25232e] dark:text-fg-3 dark:hover:bg-subtle"><X size={19} /></button></div>
                <div className="overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_1px_2px_rgba(54,52,86,0.05)] dark:bg-subtle">
                {THEME_OPTIONS.map(({ id, label, desc, Icon }) => {
                  const selected = preference === id;
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        setPreference(id);
                        setOpenMenu(null);
                      }}
                      aria-pressed={selected}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        selected ? 'bg-[#e3e8f8] text-[#252b3d] dark:bg-card dark:text-fg' : 'text-[#35333e] hover:bg-[#f6f5ff] dark:text-fg dark:hover:bg-card'
                      }`}
                    >
                      <Icon size={16} className="shrink-0" />
                      <span className="flex-1">
                        <span className="block text-sm font-bold leading-tight">{label}</span>
                        <span className={`block text-xs ${selected ? 'text-[#5b6078]' : 'text-[#777482] dark:text-fg-3'}`}>{desc}</span>
                      </span>
                      {selected && <Check size={17} className="shrink-0 text-[#34395b] dark:text-fg" />}
                    </button>
                  );
                })}
                </div>
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => toggle('notifications')}
              aria-expanded={openMenu === 'notifications'}
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#42414c] shadow-[0_2px_8px_rgba(54,52,86,0.07)] transition-transform hover:-translate-y-px hover:bg-[#fff8fd] dark:bg-card dark:text-fg dark:hover:bg-subtle"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-[#f6f5ff] bg-[#f06dc8] px-1 text-[9px] font-bold tabular-nums text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {openMenu === 'notifications' && (
              <div className="absolute right-0 z-50 mt-2 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-[28px] border border-[#d7dbe7] bg-[#f3f5fc] p-4 shadow-[0_16px_36px_rgba(54,52,86,0.20)] dark:border-line dark:bg-card">
                <div className="flex items-center gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#34395b] shadow-[0_1px_2px_rgba(54,52,86,0.05)] dark:bg-subtle dark:text-fg"><Bell size={17} /></span><span><b className="block text-sm text-[#25232e] dark:text-fg">Notifications</b><span className="block text-[11px] text-[#777482] dark:text-fg-3">{unreadCount ? `${unreadCount} unread update${unreadCount === 1 ? '' : 's'}` : 'You’re all caught up'}</span></span></div>
                  <button onClick={() => setOpenMenu(null)} aria-label="Close notifications" className="grid h-8 w-8 place-items-center rounded-full text-[#525565] transition hover:bg-white hover:text-[#25232e] dark:text-fg-3 dark:hover:bg-subtle"><X size={19} /></button>
                </div>
                {unreadCount > 0 && <div className="mt-3 pr-1"><Button onClick={clearAllNotifications} size="md" fullWidth icon={<CheckCheck size={14} />}>Mark all read</Button></div>}
                <ul className="notification-list mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
                  {notifications.length === 0 ? (
                    <li className="rounded-2xl bg-white px-5 py-8 text-center text-sm text-[#777482] shadow-[0_1px_2px_rgba(54,52,86,0.05)] dark:bg-subtle dark:text-fg-3">You’re all caught up.</li>
                  ) : (
                    notifications.map((n) => (
                      <li key={n.id}>
                        <button
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.linkModule) {
                              onNavigate(n.linkModule);
                            }
                            dismissNotification(n.id);
                            setOpenMenu(null);
                          }}
                          className={`flex w-full rounded-2xl px-4 py-3 text-left shadow-[0_1px_2px_rgba(54,52,86,0.05)] transition-all duration-200 ${n.read ? 'bg-white opacity-55 hover:bg-[#faf9ff] hover:opacity-100 dark:bg-subtle dark:hover:bg-card' : 'bg-[#e3e8f8] hover:bg-[#dce3f7] dark:bg-card'}`}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold text-[#35333e] dark:text-fg">{n.title}</span>
                            <span className="mt-0.5 block text-xs leading-snug text-[#62606b] dark:text-fg-2">{n.message}</span>
                            <span className="mt-1 block text-[11px] text-[#777482] dark:text-fg-3">{n.timestamp}</span>
                          </span>
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}
          </div>

          {/* User and role menu */}
          <div className="relative">
            <button
              onClick={() => toggle('user')}
              aria-expanded={openMenu === 'user'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2d2b39] text-white shadow-[0_2px_8px_rgba(54,52,86,0.07)] transition-transform hover:-translate-y-px"
            >
              <span className="text-[11px] font-bold">{initialsOf(currentUser.name)}</span>
            </button>

            {openMenu === 'user' && (
              <div className="absolute right-0 z-50 mt-2 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-[28px] border border-[#d7dbe7] bg-[#f3f5fc] p-4 shadow-[0_16px_36px_rgba(54,52,86,0.20)] dark:border-line dark:bg-card">
                <div className="flex justify-end">
                  <button onClick={() => setOpenMenu(null)} aria-label="Close profile menu" className="-mt-1 -mr-1 grid h-8 w-8 place-items-center rounded-full text-[#525565] transition hover:bg-white hover:text-[#25232e] dark:text-fg-3 dark:hover:bg-subtle"><X size={19} /></button>
                </div>

                <div className="-mt-1 rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(54,52,86,0.05)] dark:bg-subtle">
                  <div className="flex items-center gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#dbe5ff] text-sm font-bold text-[#34395b] ring-2 ring-[#eef1ff]">{initialsOf(currentUser.name)}</span>
                    <span className="min-w-0 flex-1"><b className="block truncate text-base font-semibold tracking-[-0.02em] text-[#25232e] dark:text-fg">{currentUser.name}</b><span className="block truncate text-xs text-[#62606b] dark:text-fg-3">{currentUser.email}</span></span>
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-[#f0f2f8] text-[#525565] dark:bg-card dark:text-fg-3"><ShieldCheck size={16} /></span>
                  </div>
                </div>

                <div className="mt-2 overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(54,52,86,0.05)] dark:bg-subtle">
                  <div className="px-4 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#777482] dark:text-fg-3">Workspace role</div>
                  <ul className="max-h-48 overflow-y-auto px-1.5 pb-1.5">
                  {currentUser.roles.map((role) => {
                    const selected = role === activeRole;
                    const RoleIcon = ROLE_ICONS[role];
                    return (
                      <li key={role}>
                        <button
                          onClick={() => {
                            setActiveRole(role);
                            setOpenMenu(null);
                            onGoHome();
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                            selected ? 'bg-[#e3e8f8] text-[#252b3d] dark:bg-card dark:text-fg' : 'text-[#35333e] hover:bg-[#f6f5ff] dark:text-fg dark:hover:bg-card'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${selected ? 'bg-white text-[#34395b]' : 'bg-[#f0f2f8] text-[#62606b] dark:bg-card dark:text-fg-3'}`}><RoleIcon size={18} strokeWidth={1.8} /></span>
                            <span className="min-w-0">
                            <span className="block text-sm font-bold leading-tight">{ROLE_LABELS[role].label}</span>
                            <span className={`block truncate text-xs ${selected ? 'text-[#5b6078]' : 'text-[#777482] dark:text-fg-3'}`}>
                              {ROLE_LABELS[role].desc}
                            </span>
                            </span>
                          </span>
                          {selected && <Check size={17} className="shrink-0 text-[#34395b] dark:text-fg" />}
                        </button>
                      </li>
                    );
                  })}
                  </ul>
                </div>

                <div className="mt-3 overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(54,52,86,0.05)] dark:bg-subtle">
                  <button
                    onClick={() => void handleSignOut()}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-[#35333e] transition hover:bg-[#faf9ff] dark:text-fg dark:hover:bg-card"
                  >
                    <LogOut size={17} /> Sign out of workspace
                  </button>
                  <button
                    onClick={handleReset}
                    className="flex w-full items-center gap-3 border-t border-[#eef0f6] px-4 py-3 text-left text-sm font-semibold text-neg transition hover:bg-neg-soft dark:border-line"
                  >
                    <RotateCcw size={17} /> Reset system data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
