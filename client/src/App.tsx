import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthGate } from './components/auth/AuthGate';
import { DataProvider, useData } from './context/DataContext';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import type { NavTarget } from './components/layout/navConfig';
import { GlobalSearch } from './components/common/GlobalSearch';
import { ToastContainer, ToastMessage } from './components/common/Toast';
import { Student } from './types';
import { navigate, pathForTarget, resolveRoute, useLocation } from './routing/routes';
import { EmptyState } from './components/common/EmptyState';
import { FileQuestion } from 'lucide-react';

// Dashboards
import { RoleDashboardRouter } from './components/modules/dashboard/RoleDashboardRouter';

// Modules
import { StudentList } from './components/modules/students/StudentList';
import { StudentProfile } from './components/modules/students/StudentProfile';
import { DetailDrawer } from './components/common/DetailDrawer';
import { TeacherList } from './components/modules/teachers/TeacherList';
import { TeacherTasks } from './components/modules/teachers/TeacherTasks';
import { ReferralList } from './components/modules/teachers/ReferralList';
import { DutyReportList } from './components/modules/teachers/DutyReportList';
import { FeeManagement } from './components/modules/finance/FeeManagement';
import { BooksOfAccounts } from './components/modules/finance/BooksOfAccounts';
import { ExpenseTracker } from './components/modules/finance/ExpenseTracker';
import { UniformInventory } from './components/modules/procurement/UniformInventory';
import { PurchaseOrders } from './components/modules/procurement/PurchaseOrders';
import { FoodStockLog } from './components/modules/procurement/FoodStockLog';
import { GeneralStore } from './components/modules/procurement/GeneralStore';
import { CurriculumTracking } from './components/modules/academics/CurriculumTracking';
import { ExamResultsEntry } from './components/modules/academics/ExamResultsEntry';
import { AcademicAwards } from './components/modules/academics/AcademicAwards';
import { LessonPlans } from './components/modules/academics/LessonPlans';
import { ExaminationTemplates } from './components/modules/academics/ExaminationTemplates';
import { CommunicationCenter } from './components/modules/communications/CommunicationCenter';
import { RecordPaymentModal } from './components/modules/finance/RecordPaymentModal';
import { StudentFeeReceiptModal } from './components/modules/students/StudentFeeReceiptModal';
import { SectionSelectorScreen } from './components/modules/dashboard/SectionSelectorScreen';
import { PaymentRecord } from './types';

const MainAppContent: React.FC = () => {
  const { students, activeSection, setActiveSection } = useData();
  const { activeRole } = useAuth();

  const location = useLocation();
  const route = resolveRoute(location.split('?')[0]);
  const currentModule = route?.module ?? 'Not found';
  const selectedStudent = route?.studentId ? students.find((student) => student.id === route.studentId) ?? null : null;
  const teacherSubTab = currentModule === 'Teachers' ? route?.sub ?? 'directory' : 'directory';
  const academicSubTab = currentModule === 'Academics' ? route?.sub ?? 'curriculum' : 'curriculum';
  const financeSubTab = currentModule === 'Finance' ? route?.sub ?? 'fees' : 'fees';
  const stockSubTab = currentModule === 'Stock and Uniforms' ? route?.sub ?? 'uniforms' : 'uniforms';
  const setTeacherSubTab = (sub: string) => navigate(pathForTarget({ module: 'Teachers', sub }));
  const setSelectedStudent = (student: Student | null) => navigate(pathForTarget({ module: 'Students' }, student?.id));

  // Modals & Search
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);
  const [paymentModalStudentId, setPaymentModalStudentId] = useState<string | null>(null);
  const [generatedReceipt, setGeneratedReceipt] = useState<PaymentRecord | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', message: string) => {
    const newToast: ToastMessage = {
      id: `toast-${Date.now()}`,
      type,
      message,
    };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 4000);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavigate = (module: string, entityId?: string) => {
    navigate(pathForTarget({ module }, entityId));
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => handleNavigate('Home');

  // Sidebar and dashboard links use the same module and tab route map.
  const navigateTo = (target: NavTarget) => {
    navigate(pathForTarget(target));
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentSub =
    currentModule === 'Teachers'
      ? teacherSubTab === 'referrals'
        ? 'tasks'
        : teacherSubTab
      : currentModule === 'Academics'
      ? academicSubTab
      : currentModule === 'Finance'
      ? financeSubTab
      : currentModule === 'Stock and Uniforms'
      ? stockSubTab
      : undefined;


  const openPaymentForStudent = (studentId: string) => {
    setPaymentModalStudentId(studentId);
  };

  const handlePaymentSuccess = (receipt: PaymentRecord) => {
    setGeneratedReceipt(receipt);
    addToast('success', `Payment receipt ${receipt.receiptNumber} generated successfully!`);
  };

  return (
    <div className="flex min-h-screen bg-canvas font-sans text-fg">
      <Sidebar
        currentModule={currentModule}
        currentSub={currentSub}
        onNavigate={navigateTo}
        mobileOpen={mobileNavOpen}
        onCloseMobile={closeMobileNav}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          currentModule={currentModule}
          onOpenMenu={() => setMobileNavOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onNavigate={handleNavigate}
          onGoHome={handleGoHome}
        />

      {/* Main screen: full width, with comfortable side padding */}
      <main className={`role-workspace role-${activeRole} relative w-full flex-1 px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8 ${activeRole === 'system_admin' ? 'system-admin-workspace' : ''}`}>
        {/* DIVISION SELECTOR SCREEN (Opening Page Cards) */}
        {!activeSection && activeRole !== 'system_admin' ? (
          <SectionSelectorScreen
            onSelectSection={(sec) => {
              setActiveSection(sec);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <>
            {!route && <EmptyState icon={FileQuestion} title="Page not found" description="This address does not match a school workspace page." action={<button className="dashboard-action dashboard-action-primary" onClick={handleGoHome}>Go to dashboard</button>} />}
            {/* 1. HOME DASHBOARD */}
            {currentModule === 'Home' && (
              <RoleDashboardRouter
                onNavigate={(module, sub) => navigateTo({ module, sub })}
                onSelectStudent={(student) => {
                  setSelectedStudent(student);
                }}
              />
            )}

            {/* 2. STUDENTS */}
            {currentModule === 'Students' && (
              <StudentList
                onSelectStudent={(s) => setSelectedStudent(s)}
                onOpenPaymentModal={openPaymentForStudent}
              />
            )}

            {/* 3. TEACHERS & STAFF */}
            {currentModule === 'Teachers' && (
              <div className="space-y-5">
                <div className="workspace-tabs no-print">
                  <button
                    onClick={() => setTeacherSubTab('directory')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      teacherSubTab === 'directory' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Directory
                  </button>
                  <button
                    onClick={() => setTeacherSubTab('tasks')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      teacherSubTab === 'tasks' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Tasks
                  </button>
                  <button
                    onClick={() => setTeacherSubTab('referrals')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      teacherSubTab === 'referrals' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Referrals
                  </button>
                </div>

                {teacherSubTab === 'directory' && <TeacherList />}
                {teacherSubTab === 'tasks' && <TeacherTasks />}
                {teacherSubTab === 'referrals' && <ReferralList />}
              </div>
            )}

            {/* 4. ACADEMICS */}
            {currentModule === 'Academics' && (
              <div className="space-y-5">
                {academicSubTab === 'curriculum' && <CurriculumTracking />}
                {academicSubTab === 'lessonplans' && <LessonPlans />}
                {academicSubTab === 'exams' && <ExamResultsEntry />}
                {academicSubTab === 'examtemplates' && <ExaminationTemplates />}
                {academicSubTab === 'awards' && <AcademicAwards />}
              </div>
            )}

            {/* 5. FEES AND PAYMENTS */}
            {currentModule === 'Fees and Payments' && (
              <FeeManagement
                onOpenPaymentModal={openPaymentForStudent}
                onSendFeeReminders={() => handleNavigate('Communications')}
                onSelectStudent={(s) => {
                  setSelectedStudent(s);
                }}
              />
            )}

            {/* 6. FINANCE & LEDGER */}
            {currentModule === 'Finance' && (
              <div className="space-y-5">
                {financeSubTab === 'fees' && (
                  <FeeManagement
                    onOpenPaymentModal={openPaymentForStudent}
                    onSendFeeReminders={() => handleNavigate('Communications')}
                    onSelectStudent={(s) => {
                      setSelectedStudent(s);
                    }}
                  />
                )}
                {financeSubTab === 'ledger' && <BooksOfAccounts />}
                {financeSubTab === 'expenses' && <ExpenseTracker />}
              </div>
            )}

            {/* 7. STOCK AND UNIFORMS */}
            {currentModule === 'Stock and Uniforms' && (
              <div className="space-y-5">
                {stockSubTab === 'uniforms' && <UniformInventory />}
                {stockSubTab === 'food' && <FoodStockLog />}
                {stockSubTab === 'general' && <GeneralStore />}
              </div>
            )}

            {/* 8. PROCUREMENT */}
            {currentModule === 'Procurement' && <PurchaseOrders />}

            {/* 9. DAILY DUTY REPORTS */}
            {currentModule === 'Daily Reports' && <DutyReportList />}

            {/* 10. COMMUNICATIONS */}
            {currentModule === 'Communications' && <CommunicationCenter />}

            {/* 11. ACTIVITIES */}
            {currentModule === 'Activities' && <AcademicAwards />}
          </>
        )}
        <DetailDrawer
          isOpen={!!selectedStudent}
          onClose={() => setSelectedStudent(null)}
          ariaLabel="Student details"
          title="Student details"
          contentScroll="inner"
        >
          {selectedStudent && (
            <StudentProfile
              student={selectedStudent}
              onBack={() => setSelectedStudent(null)}
              onOpenPaymentModal={openPaymentForStudent}
              inDrawer
            />
          )}
        </DetailDrawer>
      </main>
      </div>

      {/* Global Modals */}
      <GlobalSearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={handleNavigate}
      />

      <RecordPaymentModal
        isOpen={!!paymentModalStudentId}
        onClose={() => setPaymentModalStudentId(null)}
        preselectedStudentId={paymentModalStudentId || undefined}
        onPaymentSuccess={handlePaymentSuccess}
      />

      <StudentFeeReceiptModal
        isOpen={!!generatedReceipt}
        onClose={() => setGeneratedReceipt(null)}
        payment={generatedReceipt}
        student={students.find((s) => s.id === generatedReceipt?.studentId)}
      />

      {/* Global Toast Feedback System */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  );
};

export function App() {
  return (
    <AuthGate>
      <AuthProvider>
        <DataProvider>
          <MainAppContent />
        </DataProvider>
      </AuthProvider>
    </AuthGate>
  );
}

export default App;
