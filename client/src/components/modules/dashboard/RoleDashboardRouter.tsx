import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useData } from '../../../context/DataContext';
import { Student } from '../../../types';
import { SchoolAdminDashboard } from './SchoolAdminDashboard';
import { ClassTeacherDashboard } from './ClassTeacherDashboard';
import { ParentDashboard } from './ParentDashboard';
import { SystemAdminDashboard } from './SystemAdminDashboard';
import { IconCard } from '../../common/IconCard';
import {
  Users,
  GraduationCap,
  CreditCard,
  DollarSign,
  Shirt,
  ShoppingCart,
  Apple,
  ClipboardList,
  MessageSquare,
  Award,
  BookOpen,
  Package,
} from 'lucide-react';

interface RoleDashboardRouterProps {
  onNavigate: (module: string, sub?: string) => void;
  onSelectStudent: (student: Student) => void;
}

export const RoleDashboardRouter: React.FC<RoleDashboardRouterProps> = ({
  onNavigate,
  onSelectStudent,
}) => {
  const { activeRole, currentUser } = useAuth();
  const { students, uniformItems } = useData();

  if (activeRole === 'school_admin') {
    return (
      <SchoolAdminDashboard onNavigate={onNavigate} onSelectStudent={onSelectStudent} />
    );
  }

  if (activeRole === 'class_teacher') {
    return <ClassTeacherDashboard onSelectStudent={onSelectStudent} onNavigate={onNavigate} />;
  }

  if (activeRole === 'parent') {
    return <ParentDashboard />;
  }

  if (activeRole === 'system_admin') {
    return <SystemAdminDashboard />;
  }

  // Teacher Dashboard View
  if (activeRole === 'teacher') {
    return (
      <div className="space-y-6 animate-fadeIn pb-12">
        <div className="p-5 md:p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-sm flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-sky-500/20 text-sky-300 border border-sky-500/30">
                Teacher
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Tr. {currentUser.name}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          <IconCard
            title="Students"
            description="Profiles & marks"
            icon={<GraduationCap />}
            theme="violet"
            countBadge={students.length}
            onClick={() => onNavigate('Students')}
          />
          <IconCard
            title="Duty Report"
            description="Daily inspection"
            icon={<ClipboardList />}
            theme="pink"
            onClick={() => onNavigate('Daily Reports')}
          />
          <IconCard
            title="Materials"
            description="Lesson plans & notes"
            icon={<BookOpen />}
            theme="mint"
            onClick={() => onNavigate('Teachers')}
          />
          <IconCard
            title="Tasks"
            description="Assigned duties"
            icon={<Award />}
            theme="cream"
            onClick={() => onNavigate('Teachers')}
          />
          <IconCard
            title="Referrals"
            description="Candidate students"
            icon={<Users />}
            theme="sky"
            onClick={() => onNavigate('Teachers')}
          />
          <IconCard
            title="Curriculum"
            description="Syllabus topics"
            icon={<BookOpen />}
            theme="lavender"
            onClick={() => onNavigate('Academics')}
          />
        </div>
      </div>
    );
  }

  // Academic Officer Dashboard View
  if (activeRole === 'academic_officer') {
    return (
      <div className="space-y-6 animate-fadeIn pb-12">
        <div className="p-5 md:p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-sm flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Academics
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {currentUser.name}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          <IconCard
            title="Curriculum"
            description="Syllabus progress"
            icon={<BookOpen />}
            theme="mint"
            onClick={() => onNavigate('Academics')}
          />
          <IconCard
            title="Exams & Marks"
            description="Marksheets & grades"
            icon={<Award />}
            theme="sky"
            onClick={() => onNavigate('Academics')}
          />
          <IconCard
            title="Awards"
            description="Honor roll"
            icon={<Award />}
            theme="cream"
            onClick={() => onNavigate('Academics')}
          />
          <IconCard
            title="Students"
            description="Profiles & reports"
            icon={<GraduationCap />}
            theme="violet"
            onClick={() => onNavigate('Students')}
          />
          <IconCard
            title="Duty Reports"
            description="Teacher logs"
            icon={<ClipboardList />}
            theme="pink"
            onClick={() => onNavigate('Daily Reports')}
          />
        </div>
      </div>
    );
  }

  // Head Teacher Dashboard View
  if (activeRole === 'head_teacher') {
    return (
      <div className="space-y-6 animate-fadeIn pb-12">
        <div className="p-5 md:p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-sm flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30">
                Head Teacher
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {currentUser.name}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          <IconCard
            title="Duty Reports"
            description="Teacher logs & approvals"
            icon={<ClipboardList />}
            theme="pink"
            onClick={() => onNavigate('Daily Reports')}
          />
          <IconCard
            title="Staff Oversight"
            description="Tasks & performance"
            icon={<Users />}
            theme="sky"
            onClick={() => onNavigate('Teachers')}
          />
          <IconCard
            title="Academics"
            description="Syllabus & exams"
            icon={<BookOpen />}
            theme="mint"
            onClick={() => onNavigate('Academics')}
          />
          <IconCard
            title="Students"
            description="Roster & conduct"
            icon={<GraduationCap />}
            theme="violet"
            onClick={() => onNavigate('Students')}
          />
          <IconCard
            title="Messages"
            description="Announcements"
            icon={<MessageSquare />}
            theme="cream"
            onClick={() => onNavigate('Communications')}
          />
        </div>
      </div>
    );
  }

  // Finance Officer Dashboard View
  if (activeRole === 'finance_officer') {
    return (
      <div className="space-y-6 animate-fadeIn pb-12">
        <div className="p-5 md:p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-sm flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Finance
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {currentUser.name}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          <IconCard
            title="Fees & Billing"
            description="Payments & receipts"
            icon={<CreditCard />}
            theme="cream"
            onClick={() => onNavigate('Fees and Payments')}
          />
          <IconCard
            title="General Ledger"
            description="Cashbook & journals"
            icon={<DollarSign />}
            theme="emerald"
            onClick={() => onNavigate('Finance')}
          />
          <IconCard
            title="Expenses"
            description="Utilities, fuel & repairs"
            icon={<CreditCard />}
            theme="pink"
            onClick={() => onNavigate('Finance')}
          />
          <IconCard
            title="Cash Handover"
            description="Uniform sales currency"
            icon={<Shirt />}
            theme="sky"
            onClick={() => onNavigate('Stock and Uniforms')}
          />
          <IconCard
            title="Reminders"
            description="Fee SMS reminders"
            icon={<MessageSquare />}
            theme="lavender"
            onClick={() => onNavigate('Communications')}
          />
        </div>
      </div>
    );
  }

  // Procurement Officer Dashboard View
  if (activeRole === 'procurement_officer') {
    return (
      <div className="space-y-6 animate-fadeIn pb-12">
        <div className="p-5 md:p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-sm flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-orange-500/20 text-orange-300 border border-orange-500/30">
                Procurement
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {currentUser.name}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          <IconCard
            title="Purchase Orders"
            description="Requisitions & verification"
            icon={<ShoppingCart />}
            theme="peach"
            onClick={() => onNavigate('Procurement')}
          />
          <IconCard
            title="Uniform Stock"
            description="Inventory & reorders"
            icon={<Shirt />}
            theme="sky"
            onClick={() => onNavigate('Stock and Uniforms')}
          />
          <IconCard
            title="Food Provisions"
            description="Grain, flour & dairy"
            icon={<Apple />}
            theme="cream"
            onClick={() => onNavigate('Stock and Uniforms')}
          />
          <IconCard
            title="General Store"
            description="Stationery & supplies"
            icon={<Package />}
            theme="mint"
            onClick={() => onNavigate('Stock and Uniforms')}
          />
        </div>
      </div>
    );
  }

  // Storekeeper Dashboard View
  if (activeRole === 'storekeeper') {
    const lowStockCount = uniformItems.filter((i) => i.status === 'Low Stock' || i.status === 'Out of Stock').length;

    return (
      <div className="space-y-6 animate-fadeIn pb-12">
        <div className="p-5 md:p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-sm flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Stores
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {currentUser.name}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          <IconCard
            title="Uniforms"
            description="Sizes & issuing"
            icon={<Shirt />}
            theme="sky"
            countBadge={lowStockCount > 0 ? lowStockCount : undefined}
            badgeVariant="danger"
            onClick={() => onNavigate('Stock and Uniforms')}
          />
          <IconCard
            title="Cash Handover"
            description="Bursar reconciliation"
            icon={<DollarSign />}
            theme="cream"
            onClick={() => onNavigate('Stock and Uniforms')}
          />
          <IconCard
            title="Food Log"
            description="Daily kitchen issues"
            icon={<Apple />}
            theme="mint"
            onClick={() => onNavigate('Stock and Uniforms')}
          />
          <IconCard
            title="General Store"
            description="Stationery & supplies"
            icon={<Package />}
            theme="lavender"
            onClick={() => onNavigate('Stock and Uniforms')}
          />
          <IconCard
            title="Deliveries"
            description="Verify items"
            icon={<ShoppingCart />}
            theme="peach"
            onClick={() => onNavigate('Procurement')}
          />
        </div>
      </div>
    );
  }

  return <SchoolAdminDashboard onNavigate={onNavigate} />;
};
