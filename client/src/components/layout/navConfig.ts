import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  ClipboardList,
  BookOpen,
  BarChart3,
  Award,
  CreditCard,
  BookText,
  Receipt,
  Shirt,
  Apple,
  Package,
  ShoppingCart,
  MessageSquare,
  FileSpreadsheet,
} from 'lucide-react';
import type { UserRole } from '../../types';

/** Where a sidebar item leads: a module and, for tabbed modules, which tab. */
export interface NavTarget {
  module: string;
  sub?: string;
}

export type NavBadge = 'feeDefaulters' | 'lowStock';

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  target: NavTarget;
  badge?: NavBadge;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
  nested?: boolean;
  icon?: LucideIcon;
}

const ITEMS: Record<string, NavItem> = {
  dashboard: { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, target: { module: 'Home' } },
  students: { id: 'students', label: 'Students', icon: GraduationCap, target: { module: 'Students' } },
  staff: { id: 'staff', label: 'Staff', icon: Users, target: { module: 'Teachers', sub: 'directory' } },
  tasks: { id: 'tasks', label: 'Tasks and referrals', icon: Users, target: { module: 'Teachers', sub: 'tasks' } },
  duty: { id: 'duty', label: 'Duty reports', icon: ClipboardList, target: { module: 'Daily Reports' } },
  curriculum: { id: 'curriculum', label: 'Curriculum', icon: BookOpen, target: { module: 'Academics', sub: 'curriculum' } },
  exams: { id: 'exams', label: 'Exams and marks', icon: BarChart3, target: { module: 'Academics', sub: 'exams' } },
  awards: { id: 'awards', label: 'Awards', icon: Award, target: { module: 'Academics', sub: 'awards' } },
  lessonplans: { id: 'lessonplans', label: 'Lesson plans', icon: BookOpen, target: { module: 'Academics', sub: 'lessonplans' } },
  examtemplates: { id: 'examtemplates', label: 'Exam formats', icon: FileSpreadsheet, target: { module: 'Academics', sub: 'examtemplates' } },
  fees: { id: 'fees', label: 'Billing', icon: CreditCard, target: { module: 'Finance', sub: 'fees' }, badge: 'feeDefaulters' },
  ledger: { id: 'ledger', label: 'Books of accounts', icon: BookText, target: { module: 'Finance', sub: 'ledger' } },
  expenses: { id: 'expenses', label: 'Expenses', icon: Receipt, target: { module: 'Finance', sub: 'expenses' } },
  uniforms: { id: 'uniforms', label: 'Uniforms', icon: Shirt, target: { module: 'Stock and Uniforms', sub: 'uniforms' }, badge: 'lowStock' },
  food: { id: 'food', label: 'Food log', icon: Apple, target: { module: 'Stock and Uniforms', sub: 'food' } },
  store: { id: 'store', label: 'General store', icon: Package, target: { module: 'Stock and Uniforms', sub: 'general' } },
  orders: { id: 'orders', label: 'Purchase orders', icon: ShoppingCart, target: { module: 'Procurement' } },
  messages: { id: 'messages', label: 'Messages', icon: MessageSquare, target: { module: 'Communications' } },
};

const group = (label: string | undefined, ids: string[]): NavGroup => ({
  label,
  items: ids.map((id) => ITEMS[id]),
});

const academics = (ids: string[]): NavGroup => ({
  label: 'Academics',
  icon: BookOpen,
  nested: true,
  items: ids.map((id) => ITEMS[id]),
});

const finance = (ids: string[]): NavGroup => ({
  label: 'Finance',
  icon: CreditCard,
  nested: true,
  items: ids.map((id) => ITEMS[id]),
});

const stock = (ids: string[]): NavGroup => ({
  label: 'Stock and Uniforms',
  icon: Package,
  nested: true,
  items: ids.map((id) => ITEMS[id]),
});

const NAV_BY_ROLE: Record<UserRole, NavGroup[]> = {
  school_admin: [
    group(undefined, ['dashboard']),
    group('People', ['students', 'staff', 'duty']),
    academics(['curriculum', 'lessonplans', 'exams', 'examtemplates', 'awards']),
    finance(['fees', 'ledger', 'expenses']),
    stock(['uniforms', 'food', 'store']),
    group('Stores', ['orders']),
    group('School', ['messages']),
  ],
  head_teacher: [
    group(undefined, ['dashboard']),
    group('People', ['students', 'staff', 'tasks', 'duty']),
    academics(['curriculum', 'lessonplans', 'exams', 'examtemplates', 'awards']),
    group('School', ['messages']),
  ],
  academic_officer: [
    group(undefined, ['dashboard']),
    group('People', ['students', 'duty']),
    academics(['curriculum', 'lessonplans', 'exams', 'examtemplates', 'awards']),
  ],
  class_teacher: [
    group(undefined, ['dashboard']),
    group('My class', ['students', 'duty']),
    academics(['curriculum', 'lessonplans', 'exams']),
    group('School', ['messages']),
  ],
  teacher: [
    group(undefined, ['dashboard']),
    group('My work', ['students', 'duty', 'tasks']),
    academics(['curriculum', 'lessonplans']),
  ],
  finance_officer: [
    group(undefined, ['dashboard']),
    finance(['fees', 'ledger', 'expenses']),
    group('People', ['students']),
    stock(['uniforms']),
    group('School', ['messages']),
  ],
  procurement_officer: [
    group(undefined, ['dashboard']),
    group('Stores', ['orders']),
    stock(['uniforms', 'food', 'store']),
  ],
  storekeeper: [
    group(undefined, ['dashboard']),
    stock(['uniforms', 'food', 'store']),
    group('Stores', ['orders']),
  ],
  system_admin: [
    group(undefined, ['dashboard']),
    group('People', ['students', 'staff']),
    group('School', ['messages']),
  ],
  parent: [group(undefined, ['dashboard'])],
};

export const getNavForRole = (role: UserRole): NavGroup[] => NAV_BY_ROLE[role] ?? NAV_BY_ROLE.parent;

export const isNavItemActive = (item: NavItem, module: string, sub?: string): boolean => {
  if (item.target.module !== module) return false;
  return !item.target.sub || item.target.sub === sub;
};

export const ROLE_LABELS: Record<UserRole, { label: string; desc: string }> = {
  school_admin: { label: 'Principal', desc: 'Whole-school oversight' },
  system_admin: { label: 'System admin', desc: 'Security and backups' },
  head_teacher: { label: 'Head teacher', desc: 'Oversight and approvals' },
  academic_officer: { label: 'Academic officer', desc: 'Curriculum and exams' },
  class_teacher: { label: 'Class teacher', desc: 'Roster and marks' },
  teacher: { label: 'Teacher', desc: 'Classes and reports' },
  finance_officer: { label: 'Bursar', desc: 'Fees and ledger' },
  procurement_officer: { label: 'Procurement', desc: 'Purchase orders' },
  storekeeper: { label: 'Storekeeper', desc: 'Uniforms and stock' },
  parent: { label: 'Parent', desc: 'Report cards and fees' },
};
