import { useSyncExternalStore } from 'react';
import type { NavTarget } from '../components/layout/navConfig';

export const UI_ROUTES = [
  { path: '/dashboard', module: 'Home' },
  { path: '/students', module: 'Students' },
  { path: '/staff', module: 'Teachers', sub: 'directory' },
  { path: '/staff/tasks', module: 'Teachers', sub: 'tasks' },
  { path: '/staff/referrals', module: 'Teachers', sub: 'referrals' },
  { path: '/academics/curriculum', module: 'Academics', sub: 'curriculum' },
  { path: '/academics/lesson-plans', module: 'Academics', sub: 'lessonplans' },
  { path: '/academics/exams', module: 'Academics', sub: 'exams' },
  { path: '/academics/exam-formats', module: 'Academics', sub: 'examtemplates' },
  { path: '/academics/awards', module: 'Academics', sub: 'awards' },
  { path: '/finance/billing', module: 'Finance', sub: 'fees' },
  { path: '/finance/accounts', module: 'Finance', sub: 'ledger' },
  { path: '/finance/expenses', module: 'Finance', sub: 'expenses' },
  { path: '/stock/uniforms', module: 'Stock and Uniforms', sub: 'uniforms' },
  { path: '/stock/food', module: 'Stock and Uniforms', sub: 'food' },
  { path: '/stock/general', module: 'Stock and Uniforms', sub: 'general' },
  { path: '/procurement', module: 'Procurement' },
  { path: '/duty-reports', module: 'Daily Reports' },
  { path: '/communications', module: 'Communications' },
] satisfies (NavTarget & { path: string })[];

export function resolveRoute(pathname: string): (NavTarget & { studentId?: string }) | null {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return { module: 'Home' };
  const route = UI_ROUTES.find((item) => item.path === path);
  if (route) return route;
  const student = path.match(/^\/students\/([^/]+)$/);
  if (student) {
    try { return { module: 'Students', studentId: decodeURIComponent(student[1]) }; }
    catch { return null; }
  }
  return null;
}

export function pathForTarget(target: NavTarget, studentId?: string): string {
  if (target.module === 'Students' && studentId) return `/students/${encodeURIComponent(studentId)}`;
  const module = target.module === 'Fees and Payments' ? 'Finance' : target.module === 'Activities' ? 'Academics' : target.module;
  const sub = target.module === 'Fees and Payments' ? 'fees' : target.module === 'Activities' ? 'awards' : target.sub;
  return UI_ROUTES.find((route) => route.module === module && (!sub || route.sub === sub))?.path ?? '/dashboard';
}

export function navigate(path: string, replace = false) {
  if (`${window.location.pathname}${window.location.search}` === path) return;
  window.history[replace ? 'replaceState' : 'pushState'](null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

const subscribe = (listener: () => void) => {
  window.addEventListener('popstate', listener);
  return () => window.removeEventListener('popstate', listener);
};
export function useLocation() {
  return useSyncExternalStore(subscribe, () => `${window.location.pathname}${window.location.search}`);
}

/** Only known same-origin workspace routes can be a post-login destination. */
export function loginDestination(search: string): string {
  const next = new URLSearchParams(search).get('next');
  return next && next.startsWith('/') && !next.startsWith('//') && resolveRoute(next) ? next : '/dashboard';
}
