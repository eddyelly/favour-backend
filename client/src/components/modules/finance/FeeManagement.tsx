import { EmptyState } from '../../common/EmptyState';
import React, { useState } from 'react';
import {
  CreditCard,
  Receipt,
  Gift,
  Send,
  Bus,
  Calendar,
  Layers,
  Award,
  Filter,
  Wallet,
  Clock,
  PiggyBank,
  FileText,
  Upload,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { Student, PaymentRecord, FeeStructureItem, TransportLedgerRecord, GraduationContributionRecord } from '../../../types';
import { Button } from '../../common/Button';
import { FormField } from '../../common/FormField';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { StudentFeeReceiptModal } from '../students/StudentFeeReceiptModal';
import { RecordDetailDrawer, DrawerHero, DrawerMetric, DrawerSection } from '../../common/RecordDetailDrawer';
import { PageMetric } from '../../common/PageMetric';
import { PupilBillingFilters } from '../../common/PupilBillingFilters';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { BulkUploadModal } from '../../common/BulkUploadModal';

interface ClassSummary {
  className: string;
  studentCount: number;
  billed: number;
  discounts: number;
  net: number;
  paid: number;
  bal: number;
  collectionRate: number;
}

interface FeeManagementProps {
  onOpenPaymentModal: (studentId: string) => void;
  onSendFeeReminders: () => void;
  onSelectStudent: (student: Student) => void;
}

export const FeeManagement: React.FC<FeeManagementProps> = ({
  onOpenPaymentModal,
  onSendFeeReminders,
  onSelectStudent,
}) => {
  const {
    filteredStudents: divisionStudents,
    activeSection,
    payments,
    feeStructures,
    transportLedger,
    graduationContributions,
    applyDiscount,
  } = useData();
  const { currentUser } = useAuth();

  // Everything on this page follows the division picked in the top bar.
  const students = divisionStudents;
  const isWholeSchool = !activeSection || activeSection === 'all';
  const divisionName =
    activeSection === 'pre_primary'
      ? 'Pre-primary'
      : activeSection === 'primary'
      ? 'Primary'
      : activeSection === 'secondary'
      ? 'Secondary'
      : 'Whole school';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedDiscountFilter, setSelectedDiscountFilter] = useState<'all' | 'discounted' | 'standard'>('all');
  const [selectedTab, setSelectedTab] = useState<'students' | 'installments' | 'structure' | 'transport' | 'graduation' | 'receipts' | 'classes'>('students');

  // Discount Modal State
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const [discountStudentId, setDiscountStudentId] = useState('');
  const [discountAmount, setDiscountAmount] = useState<number>(100000);
  const [discountReason, setDiscountReason] = useState('Early Bird Registration Concession');
  const [discountApprover, setDiscountApprover] = useState('Principal - Favour Schools');

  // Selected Receipt Modal
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(null);
  const [selectedLedgerStudent, setSelectedLedgerStudent] = useState<Student | null>(null);
  const [selectedFeeStructure, setSelectedFeeStructure] = useState<FeeStructureItem | null>(null);
  const [selectedTransportRecord, setSelectedTransportRecord] = useState<TransportLedgerRecord | null>(null);
  const [selectedGraduationRecord, setSelectedGraduationRecord] = useState<GraduationContributionRecord | null>(null);
  const [selectedPaymentDetails, setSelectedPaymentDetails] = useState<PaymentRecord | null>(null);
  const [selectedClassSummary, setSelectedClassSummary] = useState<ClassSummary | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Totals. "Invoiced" is net of concessions; "collected" only counts payments up to
  // each pupil's invoice, and anything paid above that is held as credit.
  const netBilled = (s: Student) => Math.max(0, s.totalFeesCharged - (s.discountAmount || 0));
  const collected = (s: Student) => Math.min(s.totalFeesPaid, netBilled(s));
  const credit = (s: Student) => Math.max(0, s.totalFeesPaid - netBilled(s));

  const totalNet = students.reduce((acc, s) => acc + netBilled(s), 0);
  const totalDiscounts = students.reduce((acc, s) => acc + (s.discountAmount || 0), 0);
  const totalCollected = students.reduce((acc, s) => acc + collected(s), 0);
  const totalOutstanding = students.reduce((acc, s) => acc + Math.max(0, s.outstandingBalance), 0);
  const totalCredit = students.reduce((acc, s) => acc + credit(s), 0);
  const owingCount = students.filter((s) => s.outstandingBalance > 0).length;
  const creditCount = students.filter((s) => credit(s) > 0).length;
  const discountedCount = students.filter((s) => s.discountAmount > 0).length;
  const collectionRate = totalNet > 0 ? Math.round((totalCollected / totalNet) * 100) : 0;

  // Transport and graduation records only store the pupil's name, so match on that.
  const divisionNames = new Set(students.map((s) => s.fullName));
  const divisionIds = new Set(students.map((s) => s.id));
  const visibleTransport = (transportLedger || []).filter((t) => isWholeSchool || divisionNames.has(t.studentName));
  const visibleGraduation = (graduationContributions || []).filter((g) => isWholeSchool || divisionNames.has(g.studentName));
  const visiblePayments = payments.filter((p) => isWholeSchool || divisionIds.has(p.studentId));
  const visibleStructures = (feeStructures || []).filter((f) => isWholeSchool || f.section === activeSection);

  // The shared filter strip always reflects the records on the tab being viewed.
  // A transport register should not advertise every pupil in the division, for example.
  const tabContextStudents = selectedTab === 'transport'
    ? students.filter((student) => visibleTransport.some((record) => record.studentName === student.fullName))
    : selectedTab === 'graduation'
      ? students.filter((student) => visibleGraduation.some((record) => record.studentName === student.fullName))
      : selectedTab === 'receipts'
        ? students.filter((student) => visiblePayments.some((payment) => payment.studentId === student.id))
        : students;
  const supportsConcessionFilter = selectedTab === 'students' || selectedTab === 'installments';

  const totalTransportCollected = visibleTransport.reduce((acc, t) => acc + t.totalPaid, 0);
  const totalGraduationCollected = visibleGraduation.reduce((acc, g) => acc + g.amount, 0);
  const fullAmount = (v: number) => `TZS ${Math.round(v).toLocaleString('en-US')}`;

  // Filter students
  const filteredStudents = tabContextStudents.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    const matchQ =
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.admissionNumber.toLowerCase().includes(q) ||
      s.parentName.toLowerCase().includes(q);
    const matchC = selectedClass === 'all' || s.classGrade === selectedClass;
    const matchDisc = !supportsConcessionFilter ||
      selectedDiscountFilter === 'all' ||
      (selectedDiscountFilter === 'discounted' && s.discountAmount > 0) ||
      (selectedDiscountFilter === 'standard' && s.discountAmount === 0);
    return matchQ && matchC && matchDisc;
  });
  const filteredStudentIds = new Set(filteredStudents.map((student) => student.id));
  const filteredStudentNames = new Set(filteredStudents.map((student) => student.fullName));
  const filteredPayments = visiblePayments.filter((payment) => filteredStudentIds.has(payment.studentId));
  const filteredTransport = visibleTransport.filter((record) => filteredStudentNames.has(record.studentName));
  const filteredGraduation = visibleGraduation.filter((record) => filteredStudentNames.has(record.studentName));
  const filteredTransportTotal = filteredTransport.reduce((acc, record) => acc + record.totalPaid, 0);
  const filteredGraduationTotal = filteredGraduation.reduce((acc, record) => acc + record.amount, 0);
  const normalizedSearch = searchQuery.toLowerCase().trim();
  const filteredStructures = visibleStructures.filter((structure) => {
    const matchesSearch = !normalizedSearch || `${structure.category} ${structure.classes} ${structure.notes}`.toLowerCase().includes(normalizedSearch);
    const matchesClass = selectedClass === 'all' || structure.classes.toLowerCase().includes(selectedClass.toLowerCase());
    return matchesSearch && matchesClass;
  });

  const handleApplyDiscount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!discountStudentId || discountAmount <= 0) return;

    // Strict Separation of Duties: Prohibit self-approval
    const currentUserName = currentUser?.name?.toLowerCase().trim();
    const approverName = discountApprover.toLowerCase().trim();
    if (currentUserName && approverName && currentUserName === approverName) {
      alert('Dual-Control Gate Violation: Proposing officers cannot authorize their own fee concessions (SELF_APPROVAL_FORBIDDEN).');
      return;
    }

    applyDiscount(discountStudentId, discountAmount, discountReason, discountApprover);
    setIsDiscountModalOpen(false);
    alert('Concession authorized and applied to student account with audit logging.');
  };

  // Group by class
  const classSummaries: ClassSummary[] = Array.from(new Set(students.map((s) => s.classGrade))).map((className) => {
    const classStudents = students.filter((s) => s.classGrade === className);
    const billed = classStudents.reduce((acc, s) => acc + s.totalFeesCharged, 0);
    const discounts = classStudents.reduce((acc, s) => acc + (s.discountAmount || 0), 0);
    const net = billed - discounts;
    const paid = classStudents.reduce((acc, s) => acc + collected(s), 0);
    const bal = classStudents.reduce((acc, s) => acc + s.outstandingBalance, 0);
    return {
      className,
      studentCount: classStudents.length,
      billed,
      discounts,
      net,
      paid,
      bal,
      collectionRate: net > 0 ? Math.round((paid / net) * 100) : 0,
    };
  });
  const filteredClassSummaries = classSummaries.filter((summary) => selectedClass === 'all' || summary.className === selectedClass).filter((summary) => !normalizedSearch || summary.className.toLowerCase().includes(normalizedSearch) || filteredStudents.some((student) => student.classGrade === summary.className));
  const tabClassSummaries = Array.from(new Set(tabContextStudents.map((student) => student.classGrade))).map((className) => ({
    className,
    studentCount: tabContextStudents.filter((student) => student.classGrade === className).length,
  }));
  const classOptions = [{ value: 'all', label: `All classes (${tabContextStudents.length})` }, ...tabClassSummaries.map((item) => ({ value: item.className, label: `${item.className} (${item.studentCount})` }))];

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      {/* Page header */}
      <header className="workspace-page-header">
        <div>
          <h1 className="workspace-page-title">Fees and payments</h1>
          <p className="workspace-page-description">{divisionName}, Term 1 2026 · Collections, concessions, balances, and payment records.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<Upload size={14} />}
            onClick={() => setIsUploadModalOpen(true)}
          >
            Upload Fee Records
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<Gift size={14} />}
            onClick={() => {
              setDiscountStudentId(students[0]?.id || '');
              setIsDiscountModalOpen(true);
            }}
          >
            Concession
          </Button>
          <Button variant="primary" size="sm" icon={<Send size={14} />} onClick={onSendFeeReminders}>
            Send reminders
          </Button>
        </div>
      </header>

      {/* Key figures */}
      <section aria-label="Fee totals" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <PageMetric label="Invoiced" value={fullAmount(totalNet)} accent="blue" icon={<FileText aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Collected" value={fullAmount(totalCollected)} accent="lilac" icon={<Wallet aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Outstanding" value={fullAmount(totalOutstanding)} accent="yellow" icon={<Clock aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Paid in advance" value={fullAmount(totalCredit)} accent="pink" icon={<PiggyBank aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Transport" value={fullAmount(totalTransportCollected)} accent="blue" icon={<Bus aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Graduation fund" value={fullAmount(totalGraduationCollected)} accent="lilac" icon={<Award aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      </section>

      {/* Tabs */}
      <div role="group" aria-label="Fee views" className="workspace-tabs">
        <button
          onClick={() => setSelectedTab('students')}
          aria-pressed={selectedTab === 'students'}
          className={`workspace-tab ${selectedTab === 'students' ? 'workspace-tab-active' : ''}`}
        >
          Ledger
        </button>
        <button
          onClick={() => setSelectedTab('installments')}
          aria-pressed={selectedTab === 'installments'}
          className={`workspace-tab ${selectedTab === 'installments' ? 'workspace-tab-active' : ''}`}
        >
          <Calendar size={14} />
          Installments
        </button>
        <button
          onClick={() => setSelectedTab('structure')}
          aria-pressed={selectedTab === 'structure'}
          className={`workspace-tab ${selectedTab === 'structure' ? 'workspace-tab-active' : ''}`}
        >
          <Layers size={14} />
          Fee schedules
        </button>
        <button
          onClick={() => setSelectedTab('transport')}
          aria-pressed={selectedTab === 'transport'}
          className={`workspace-tab ${selectedTab === 'transport' ? 'workspace-tab-active' : ''}`}
        >
          <Bus size={14} />
          Transport
        </button>
        <button
          onClick={() => setSelectedTab('graduation')}
          aria-pressed={selectedTab === 'graduation'}
          className={`workspace-tab ${selectedTab === 'graduation' ? 'workspace-tab-active' : ''}`}
        >
          <Award size={14} />
          Graduation fund
        </button>
        <button
          onClick={() => setSelectedTab('receipts')}
          aria-pressed={selectedTab === 'receipts'}
          className={`workspace-tab ${selectedTab === 'receipts' ? 'workspace-tab-active' : ''}`}
        >
          <Receipt size={14} />
          Receipts
        </button>
        <button
          onClick={() => setSelectedTab('classes')}
          aria-pressed={selectedTab === 'classes'}
          className={`workspace-tab ${selectedTab === 'classes' ? 'workspace-tab-active' : ''}`}
        >
          <Filter size={14} />
          By class
        </button>
      </div>

      <PupilBillingFilters
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        concessionFilter={selectedDiscountFilter}
        onConcessionFilterChange={setSelectedDiscountFilter}
        classFilter={selectedClass}
        onClassFilterChange={setSelectedClass}
        totalPupils={tabContextStudents.length}
        discountedPupils={tabContextStudents.filter((student) => student.discountAmount > 0).length}
        classOptions={classOptions}
        searchPlaceholder={selectedTab === 'structure' ? 'Search fee schedule, class, or fee item...' : selectedTab === 'classes' ? 'Search class...' : undefined}
        showConcessionFilter={supportsConcessionFilter}
      />

      {/* TAB 1: STUDENT LEDGERS */}
      {selectedTab === 'students' && (
        <div className="space-y-3.5">
          <div className="workspace-panel overflow-hidden">
            {filteredStudents.length === 0 ? <EmptyState embedded icon={CreditCard} title={students.length ? 'No matching student fee records' : 'No student fee records yet'} description={students.length ? 'Try a different search or clear the filters.' : 'Records for the selected division will appear here when available.'} action={students.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedClass('all'); setSelectedDiscountFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <div className="overflow-x-auto">
              <table className="dashboard-table w-full min-w-[1120px] border-0 text-left text-xs">
              <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-3">Adm #</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Class &amp; Mode</th>
                  <th className="p-3 text-right">Standard Fee</th>
                  <th className="p-3 text-right">Concession</th>
                  <th className="p-3 text-right">Net Payable</th>
                  <th className="p-3 text-right">Paid</th>
                  <th className="p-3 text-right">Balance Due</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg">
                {filteredStudents.slice(0, 100).map((s) => (
                  <DrawerTableRow key={s.id} label={`Open fee account for ${s.fullName}`} onOpen={() => setSelectedLedgerStudent(s)}>
                    <td className="p-3 font-mono text-[11px] text-fg-2 font-semibold">{s.admissionNumber}</td>
                    <td className="p-3 font-bold text-fg">
                      {s.fullName}
                      {s.discountAmount > 0 && (
                        <span className="ml-1.5 inline-flex items-center text-[9px] font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 px-1.5 py-0.2 rounded border border-purple-200 dark:border-purple-800">
                          Discounted
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-fg-2">
                      <span>{s.classGrade}</span>
                      <span className={`ml-1 text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                        s.arrangement === 'Boarding'
                          ? 'bg-subtle text-fg'
                          : s.arrangement === 'Transport'
                          ? 'bg-warn-soft text-warn'
                          : 'bg-subtle text-fg-3'
                      }`}>
                        {s.arrangement === 'Boarding' ? 'Boarding' : s.arrangement === 'Transport' ? 'Day + Bus' : 'Day'}
                      </span>
                    </td>
                    <td className="p-3 text-right font-mono tabular-nums text-fg-3">
                      TZS {s.totalFeesCharged.toLocaleString()}
                    </td>
                    <td className="p-3 text-right font-mono tabular-nums">
                      {s.discountAmount > 0 ? (
                        <span className="text-purple-600 dark:text-purple-400 font-bold" title={s.discountReason}>
                          -TZS {s.discountAmount.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-fg-3">-</span>
                      )}
                    </td>
                    <td className="p-3 text-right font-mono tabular-nums font-bold text-fg">
                      TZS {netBilled(s).toLocaleString()}
                    </td>
                    <td className="p-3 text-right font-mono tabular-nums font-bold text-pos">
                      TZS {s.totalFeesPaid.toLocaleString()}
                    </td>
                    <td className="p-3 text-right font-mono tabular-nums font-black">
                      {credit(s) > 0 ? (
                        <span className="text-info">Credit TZS {credit(s).toLocaleString()}</span>
                      ) : (
                        <span className={s.outstandingBalance > 0 ? 'text-neg' : 'text-pos'}>
                          TZS {s.outstandingBalance.toLocaleString()}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      {s.outstandingBalance > 0 ? (
                        <Badge variant="danger">Due</Badge>
                      ) : credit(s) > 0 ? (
                        <Badge variant="info">In credit</Badge>
                      ) : (
                        <Badge variant="success">Cleared</Badge>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={<CreditCard size={12} />}
                          onClick={(event) => { event.stopPropagation(); onOpenPaymentModal(s.id); }}
                        >
                          Pay
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(event) => { event.stopPropagation(); onSelectStudent(s); }}
                        >
                          View
                        </Button>
                      </div>
                    </td>
                  </DrawerTableRow>
                ))}
              </tbody>
              </table>
            </div>}
          </div>
          {filteredStudents.length > 100 && (
            <p className="text-[11px] text-fg-3 text-center pt-1">
              Showing first 100 of {filteredStudents.length} pupils. Use search, class or concession filters to narrow results.
            </p>
          )}
        </div>
      )}

      {/* TAB 2: 4-TERM INSTALLMENTS TRACKER */}
      {selectedTab === 'installments' && (
        <div className="space-y-3.5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-fg">Termly installments</h3>
              <p className="text-[11px] text-fg-3">
                Day: 4 × TZS 375,000 · Boarding: 4 × TZS 700,000
              </p>
            </div>

          </div>

          <div className="workspace-panel overflow-hidden">
          {filteredStudents.length === 0 ? <EmptyState embedded icon={Calendar} title={students.length ? 'No matching installment records' : 'No installment records yet'} description={students.length ? 'Try a different search or clear the filters.' : 'Records for the selected division will appear here when available.'} action={students.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedClass('all'); setSelectedDiscountFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <div className="overflow-x-auto">
            <table className="dashboard-table w-full min-w-[1060px] border-0 text-left text-xs">
              <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Class &amp; Mode</th>
                  <th className="p-3 text-right">Net Fee</th>
                  <th className="p-3 text-right">Inst 1 (Dec/Jan)</th>
                  <th className="p-3 text-right">Inst 2 (Apr/May)</th>
                  <th className="p-3 text-right">Inst 3 (Jul/Aug)</th>
                  <th className="p-3 text-right">Inst 4 (Sep/Oct)</th>
                  <th className="p-3 text-right">Total Paid</th>
                  <th className="p-3 text-right">Due</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg">
                {filteredStudents.slice(0, 100).map((s) => {
                  const net = netBilled(s);
                  const inst = s.installmentsPaid || {
                    term1Jan: Math.min(s.totalFeesPaid, s.arrangement === 'Boarding' ? 700000 : 375000),
                    term2Apr: 0,
                    term3Jul: 0,
                    term4Sep: 0,
                  };

                  return (
                    <DrawerTableRow key={s.id} label={`Open fee account for ${s.fullName}`} onOpen={() => setSelectedLedgerStudent(s)}>
                      <td className="p-3 font-bold text-fg">
                        {s.fullName}
                        {s.discountAmount > 0 && (
                          <span className="ml-1 text-[9px] text-purple-600 dark:text-purple-400 font-semibold" title={s.discountReason}>
                            (Disc)
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-fg-2">
                        {s.classGrade} ({s.arrangement === 'Boarding' ? 'Boarding 700k' : 'Day 375k'})
                      </td>
                      <td className="p-3 text-right font-mono tabular-nums text-fg font-bold">
                        TZS {net.toLocaleString()}
                      </td>
                      <td className="p-3 text-right font-mono tabular-nums">
                        <span className={inst.term1Jan > 0 ? 'text-pos font-bold' : 'text-fg-3'}>
                          {inst.term1Jan > 0 ? `TZS ${inst.term1Jan.toLocaleString()}` : '-'}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono tabular-nums">
                        <span className={inst.term2Apr > 0 ? 'text-pos font-bold' : 'text-fg-3'}>
                          {inst.term2Apr > 0 ? `TZS ${inst.term2Apr.toLocaleString()}` : '-'}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono tabular-nums">
                        <span className={inst.term3Jul > 0 ? 'text-pos font-bold' : 'text-fg-3'}>
                          {inst.term3Jul > 0 ? `TZS ${inst.term3Jul.toLocaleString()}` : '-'}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono tabular-nums">
                        <span className={inst.term4Sep > 0 ? 'text-pos font-bold' : 'text-fg-3'}>
                          {inst.term4Sep > 0 ? `TZS ${inst.term4Sep.toLocaleString()}` : '-'}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono tabular-nums font-bold text-pos">
                        TZS {s.totalFeesPaid.toLocaleString()}
                      </td>
                      <td className="p-3 text-right font-mono tabular-nums font-black">
                        <span className={s.outstandingBalance > 0 ? 'text-neg' : 'text-pos'}>
                          TZS {s.outstandingBalance.toLocaleString()}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={<CreditCard size={11} />}
                          onClick={() => onOpenPaymentModal(s.id)}
                        >
                          Pay
                        </Button>
                      </td>
                    </DrawerTableRow>
                  );
                })}
              </tbody>
            </table>
          </div>}
          </div>
        </div>
      )}

      {/* TAB 3: OFFICIAL FEE SCHEDULES */}
      {selectedTab === 'structure' && (
        <div className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold text-fg">Fee structures</h3>
                <p className="text-xs text-fg-3">
                  Day <strong className="text-fg font-mono">TZS 1.5M</strong> · Boarding <strong className="text-fg font-mono">TZS 2.8M</strong> per year
                </p>
              </div>
              <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 bg-subtle px-2.5 py-1 rounded-lg border border-line">
                {discountedCount} approved concessions
              </span>
            </div>

          </div>
          <div className="workspace-panel overflow-hidden">
            {filteredStructures.length === 0 ? <EmptyState embedded icon={Layers} title={visibleStructures.length ? 'No matching fee structures' : 'No fee structures yet'} description={visibleStructures.length ? 'Try a different search or clear the filters.' : 'Records for the selected division will appear here when available.'} action={visibleStructures.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedClass('all'); setSelectedDiscountFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <div className="overflow-x-auto">
              <table className="dashboard-table w-full min-w-[1120px] border-0 text-left text-xs">
                <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                  <tr>
                    <th className="p-3">Fee schedule</th>
                    <th className="p-3">Classes</th>
                    <th className="p-3 text-right">Tuition</th>
                    <th className="p-3 text-right">Meals</th>
                    <th className="p-3 text-right">Books</th>
                    <th className="p-3 text-right">Uniform</th>
                    <th className="p-3 text-right">Other</th>
                    <th className="p-3 text-right">Annual fee</th>
                    <th className="p-3 text-center">Termly plan</th>
                    <th className="p-3 text-center">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-fg">
              {filteredStructures.map((str) => (
                <DrawerTableRow key={str.id} label={`Open fee schedule ${str.category}`} onOpen={() => setSelectedFeeStructure(str)}>
                    <td className="p-3 font-bold text-fg">{str.category}</td>
                    <td className="p-3 font-medium text-fg-2">{str.classes}</td>
                    <td className="p-3 text-right font-mono tabular-nums">TZS {str.tuition.toLocaleString()}</td>
                    <td className="p-3 text-right font-mono tabular-nums text-fg-2">{str.food > 0 ? `TZS ${str.food.toLocaleString()}` : '—'}</td>
                    <td className="p-3 text-right font-mono tabular-nums text-fg-2">{str.booksStationery > 0 ? `TZS ${str.booksStationery.toLocaleString()}` : '—'}</td>
                    <td className="p-3 text-right font-mono tabular-nums text-fg-2">{str.uniform > 0 ? `TZS ${str.uniform.toLocaleString()}` : '—'}</td>
                    <td className="p-3 text-right font-mono tabular-nums text-fg-2">{(str.diaryAndReport || 0) + (str.transportOrRemedial || 0) > 0 ? `TZS ${((str.diaryAndReport || 0) + (str.transportOrRemedial || 0)).toLocaleString()}` : '—'}</td>
                    <td className="p-3 text-right font-mono tabular-nums font-bold text-pos">TZS {str.totalFee.toLocaleString()}</td>
                    <td className="p-3 text-center font-mono text-[10px] tabular-nums text-fg-2">{[str.installments.installment1, str.installments.installment2, str.installments.installment3, str.installments.installment4].map((amount) => `${Math.round(amount / 1000)}k`).join(' · ')}</td>
                    <td className="p-3 text-center"><Button variant="ghost" size="sm" onClick={(event) => { event.stopPropagation(); setSelectedFeeStructure(str); }}>View</Button></td>
                </DrawerTableRow>
              ))}
                </tbody>
              </table>
            </div>}
          </div>
        </div>
      )}

      {/* TAB 4: TRANSPORT REGISTER */}
      {selectedTab === 'transport' && (
        <div className="space-y-3.5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-fg flex items-center gap-1.5">
                <Bus size={16} className="text-warn" />
                Pupil Transport Register &amp; Monthly Ledger
              </h3>
              <p className="text-[11px] text-fg-3">
                {filteredTransport.length} pupils enrolled on Morogoro bus routes (Kihonda, Azimio, Msamvu, Forest, Mazimbu)
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-fg-3 block">Total Transport</span>
              <span className="text-base font-bold font-mono text-warn">
                TZS {filteredTransportTotal.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="workspace-panel overflow-hidden">{filteredTransport.length === 0 ? <EmptyState embedded icon={Bus} title={visibleTransport.length ? 'No matching transport records' : 'No transport records yet'} description={visibleTransport.length ? 'Try a different search or clear the filters.' : 'Records for the selected division will appear here when available.'} action={visibleTransport.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedClass('all'); setSelectedDiscountFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <div className="overflow-x-auto">
            <table className="dashboard-table w-full min-w-[1180px] border-0 text-left text-xs">
              <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">Pupil Name</th>
                  <th className="p-3">Route / Zone</th>
                  <th className="p-3 text-center">Dec</th>
                  <th className="p-3 text-center">Jan</th>
                  <th className="p-3 text-center">Feb</th>
                  <th className="p-3 text-center">Mar</th>
                  <th className="p-3 text-center">Apr</th>
                  <th className="p-3 text-center">May</th>
                  <th className="p-3 text-center">Jun</th>
                  <th className="p-3 text-center">Jul</th>
                  <th className="p-3 text-center">Aug</th>
                  <th className="p-3 text-center">Sep</th>
                  <th className="p-3 text-center">Oct</th>
                  <th className="p-3 text-center">Nov</th>
                  <th className="p-3 text-right">Total Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg">
                {filteredTransport.map((t, idx) => (
                  <DrawerTableRow key={t.id} label={`Open transport record for ${t.studentName}`} onOpen={() => setSelectedTransportRecord(t)}>
                    <td className="p-3 font-mono text-[11px] text-fg-3">{idx + 1}</td>
                    <td className="p-3 font-bold text-fg">{t.studentName}</td>
                    <td className="p-3 text-fg-3 text-[11px]">{t.routeLocation}</td>
                    {['DEC', 'JAN', 'FEB', 'MAR', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGT', 'SEPT', 'OCT', 'NOV'].map((m) => {
                      const paid = (t.monthlyPayments && t.monthlyPayments[m]) || 0;
                      return (
                        <td key={m} className="p-2 text-center font-mono text-[10px]">
                          {paid > 0 ? (
                            <span className="inline-block px-1.5 py-0.5 rounded bg-pos-soft text-pos font-bold">
                              ✓
                            </span>
                          ) : (
                            <span className="text-fg-3">-</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="p-3 text-right font-mono tabular-nums font-bold text-warn">
                      TZS {t.totalPaid.toLocaleString()}
                    </td>
                  </DrawerTableRow>
                ))}
              </tbody>
            </table>
          </div>}
          </div>
        </div>
      )}

      {/* TAB 5: GRADUATION CONTRIBUTIONS */}
      {selectedTab === 'graduation' && (
        <div className="space-y-3.5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-fg flex items-center gap-1.5">
                <Award size={16} className="text-fg" />
                Graduation &amp; Special Contributions Ledger
              </h3>
              <p className="text-[11px] text-fg-3">
                Class Seven &amp; Pre-Unit graduation contributions record
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-fg-3 block">Graduation Total</span>
              <span className="text-base font-bold font-mono text-fg">
                TZS {filteredGraduationTotal.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="workspace-panel overflow-hidden">{filteredGraduation.length === 0 ? <EmptyState embedded icon={Award} title={visibleGraduation.length ? 'No matching graduation contributions' : 'No graduation contributions yet'} description={visibleGraduation.length ? 'Try a different search or clear the filters.' : 'Records for the selected division will appear here when available.'} action={visibleGraduation.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedClass('all'); setSelectedDiscountFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <div className="overflow-x-auto">
            <table className="dashboard-table w-full min-w-[760px] border-0 text-left text-xs">
              <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Graduating Class</th>
                  <th className="p-3 text-right">Contribution Amount</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg">
                {filteredGraduation.map((g, idx) => (
                  <DrawerTableRow key={g.id} label={`Open graduation contribution for ${g.studentName}`} onOpen={() => setSelectedGraduationRecord(g)}>
                    <td className="p-3 font-mono text-[11px] text-fg-3">{idx + 1}</td>
                    <td className="p-3 font-bold text-fg">{g.studentName}</td>
                    <td className="p-3 text-fg-2">{g.targetClass}</td>
                    <td className="p-3 text-right font-mono tabular-nums font-bold text-fg">
                      TZS {g.amount.toLocaleString()}
                    </td>
                    <td className="p-3 text-center">
                      <Badge variant="success">Paid</Badge>
                    </td>
                  </DrawerTableRow>
                ))}
              </tbody>
            </table>
          </div>}
          </div>
        </div>
      )}

      {/* TAB 6: RECEIPTS LOG */}
      {selectedTab === 'receipts' && (
        <div className="space-y-3.5">
          <div><h3 className="text-sm font-bold text-fg">Official Payment Receipts</h3><p className="mt-1 text-[11px] text-fg-3">Verified collection records for the current division and term.</p></div>
          <div className="workspace-panel overflow-hidden">{filteredPayments.length === 0 ? <EmptyState embedded icon={Receipt} title={visiblePayments.length ? 'No matching payment receipts' : 'No payment receipts yet'} description={visiblePayments.length ? 'Try a different search or clear the filters.' : 'Records for the selected division will appear here when available.'} action={visiblePayments.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedClass('all'); setSelectedDiscountFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <div className="overflow-x-auto">
            <table className="dashboard-table w-full min-w-[850px] border-0 text-left text-xs">
              <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-3">Receipt #</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Pupil Name</th>
                  <th className="p-3">Class</th>
                  <th className="p-3">Method</th>
                  <th className="p-3">Reference</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-center">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg">
                {filteredPayments.map((p) => (
                  <DrawerTableRow key={p.id} label={`Open payment details for ${p.studentName}`} onOpen={() => setSelectedPaymentDetails(p)}>
                    <td className="p-3 font-mono font-bold text-fg">{p.receiptNumber}</td>
                    <td className="p-3 text-fg-3">{p.paymentDate}</td>
                    <td className="p-3 font-bold text-fg">{p.studentName}</td>
                    <td className="p-3 text-fg-2">{p.classGrade}</td>
                    <td className="p-3 font-medium">{p.paymentMethod}</td>
                    <td className="p-3 font-mono text-[11px] text-fg-3">{p.referenceNumber}</td>
                    <td className="p-3 text-right tabular-nums font-bold text-fg">
                      TZS {p.amount.toLocaleString()}
                    </td>
                    <td className="p-3 text-center">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<Receipt size={12} />}
                        onClick={(event) => { event.stopPropagation(); setSelectedReceipt(p); }}
                      >
                        Receipt
                      </Button>
                    </td>
                  </DrawerTableRow>
                ))}
              </tbody>
            </table>
          </div>}
          </div>
        </div>
      )}

      {/* TAB 7: CLASS SUMMARIES */}
      {selectedTab === 'classes' && (
        <div className="space-y-3.5">
          <div><h3 className="text-sm font-bold text-fg">Class Collections Overview</h3><p className="mt-1 text-[11px] text-fg-3">Compare invoicing, concessions, collections, and balances by class.</p></div>
          <div className="workspace-panel overflow-hidden">{filteredClassSummaries.length === 0 ? <EmptyState embedded icon={Layers} title={classSummaries.length ? 'No matching class summaries' : 'No class summaries yet'} description={classSummaries.length ? 'Try a different search or clear the filters.' : 'Records for the selected division will appear here when available.'} action={classSummaries.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedClass('all'); setSelectedDiscountFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <div className="overflow-x-auto">
            <table className="dashboard-table w-full min-w-[920px] border-0 text-left text-xs">
              <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line"><tr><th className="p-3">Class</th><th className="p-3 text-right">Pupils</th><th className="p-3 text-right">Gross billed</th><th className="p-3 text-right">Concessions</th><th className="p-3 text-right">Net payable</th><th className="p-3 text-right">Paid</th><th className="p-3 text-right">Balance due</th><th className="p-3 text-right">Collected</th><th className="p-3 text-center">Action</th></tr></thead>
              <tbody className="divide-y divide-line text-fg">
            {filteredClassSummaries.map((c) => (
              <DrawerTableRow key={c.className} label={`Open collection summary for ${c.className}`} onOpen={() => setSelectedClassSummary(c)}><td className="p-3 font-bold text-fg">{c.className}</td><td className="p-3 text-right font-mono tabular-nums text-fg-2">{c.studentCount}</td><td className="p-3 text-right font-mono tabular-nums">TZS {c.billed.toLocaleString()}</td><td className="p-3 text-right font-mono tabular-nums text-purple-600 dark:text-purple-400">{c.discounts > 0 ? `-TZS ${c.discounts.toLocaleString()}` : '—'}</td><td className="p-3 text-right font-mono tabular-nums font-bold">TZS {c.net.toLocaleString()}</td><td className="p-3 text-right font-mono tabular-nums font-bold text-pos">TZS {c.paid.toLocaleString()}</td><td className="p-3 text-right font-mono tabular-nums font-bold"><span className={c.bal > 0 ? 'text-neg' : 'text-pos'}>TZS {c.bal.toLocaleString()}</span></td><td className="p-3 text-right font-mono tabular-nums font-bold">{c.collectionRate}%</td><td className="p-3 text-center"><Button variant="ghost" size="sm" onClick={(event) => { event.stopPropagation(); setSelectedClass(c.className); setSelectedTab('students'); }}>View ledger</Button></td></DrawerTableRow>
            ))}
              </tbody>
            </table>
          </div>}</div>
        </div>
      )}

      <RecordDetailDrawer isOpen={!!selectedTransportRecord} onClose={() => setSelectedTransportRecord(null)} ariaLabel="Transport payment details" title="Transport payment details">
        {selectedTransportRecord && <div className="space-y-5"><section className="dashboard-surface p-5"><h3 className="text-lg font-semibold tracking-[-0.03em] text-fg">{selectedTransportRecord.studentName}</h3><p className="mt-1 text-sm text-fg-2">{selectedTransportRecord.routeLocation}</p><dl className="student-record-data-list mt-4"><div className="student-record-data-item"><dt>Monthly charge</dt><dd className="font-mono">TZS {selectedTransportRecord.monthlyAmount.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Total paid</dt><dd className="font-mono font-bold text-pos">TZS {selectedTransportRecord.totalPaid.toLocaleString()}</dd></div></dl></section><section className="dashboard-surface p-5"><h3 className="dashboard-heading">Monthly payments</h3><div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">{Object.entries(selectedTransportRecord.monthlyPayments).map(([month, amount]) => <div key={month} className="rounded-lg border border-line bg-canvas p-3"><span className="block text-[10px] font-bold uppercase text-fg-3">{month}</span><strong className={`mt-1 block font-mono text-xs tabular-nums ${amount > 0 ? 'text-pos' : 'text-fg-3'}`}>{amount > 0 ? `TZS ${amount.toLocaleString()}` : '—'}</strong></div>)}</div></section></div>}
      </RecordDetailDrawer>

      <RecordDetailDrawer isOpen={!!selectedGraduationRecord} onClose={() => setSelectedGraduationRecord(null)} ariaLabel="Graduation contribution details" title="Graduation contribution details">
        {selectedGraduationRecord && <div className="space-y-5"><section className="dashboard-surface p-5"><h3 className="text-lg font-semibold tracking-[-0.03em] text-fg">{selectedGraduationRecord.studentName}</h3><dl className="student-record-data-list mt-4"><div className="student-record-data-item"><dt>Graduating class</dt><dd>{selectedGraduationRecord.targetClass}</dd></div><div className="student-record-data-item"><dt>Contribution</dt><dd className="font-mono font-bold text-pos">TZS {selectedGraduationRecord.amount.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Status</dt><dd><Badge variant={selectedGraduationRecord.status === 'Paid' ? 'success' : 'warning'}>{selectedGraduationRecord.status}</Badge></dd></div></dl></section></div>}
      </RecordDetailDrawer>

      <RecordDetailDrawer isOpen={!!selectedPaymentDetails} onClose={() => setSelectedPaymentDetails(null)} ariaLabel="Payment record details" title="Payment record details">
        {selectedPaymentDetails && <>
          <DrawerHero title={selectedPaymentDetails.studentName} subtitle={`${selectedPaymentDetails.receiptNumber} · ${selectedPaymentDetails.admissionNumber}`} icon={<Receipt size={19} />} />
          <div className="grid gap-3 sm:grid-cols-2"><DrawerMetric icon={<Receipt aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  label="Amount received" value={`TZS ${selectedPaymentDetails.amount.toLocaleString()}`} accent="blue" /><DrawerMetric icon={<CreditCard aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  label="Payment method" value={selectedPaymentDetails.paymentMethod} accent="yellow" /></div>
          <DrawerSection title="Payment details"><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Receipt number</dt><dd className="font-mono">{selectedPaymentDetails.receiptNumber}</dd></div><div className="student-record-data-item"><dt>Date received</dt><dd>{selectedPaymentDetails.paymentDate}</dd></div><div className="student-record-data-item"><dt>Admission number</dt><dd className="font-mono">{selectedPaymentDetails.admissionNumber}</dd></div><div className="student-record-data-item"><dt>Reference</dt><dd className="font-mono">{selectedPaymentDetails.referenceNumber || '—'}</dd></div></dl>{selectedPaymentDetails.notes && <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed text-fg-2">{selectedPaymentDetails.notes}</p>}</DrawerSection>
          <div className="flex justify-end"><Button variant="primary" size="md" icon={<Receipt size={15} />} onClick={() => setSelectedReceipt(selectedPaymentDetails)}>Open receipt</Button></div>
        </>}
      </RecordDetailDrawer>

      <RecordDetailDrawer isOpen={!!selectedClassSummary} onClose={() => setSelectedClassSummary(null)} ariaLabel="Class collections details" title="Class collections details">
        {selectedClassSummary && <div className="space-y-5"><section className="dashboard-surface p-5"><h3 className="text-lg font-semibold tracking-[-0.03em] text-fg">{selectedClassSummary.className}</h3><p className="mt-1 text-sm text-fg-2">{selectedClassSummary.studentCount} pupils in the current division.</p><dl className="student-record-data-list mt-4"><div className="student-record-data-item"><dt>Gross billed</dt><dd className="font-mono">TZS {selectedClassSummary.billed.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Concessions</dt><dd className="font-mono">TZS {selectedClassSummary.discounts.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Net payable</dt><dd className="font-mono">TZS {selectedClassSummary.net.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Collected</dt><dd className="font-mono font-bold text-pos">TZS {selectedClassSummary.paid.toLocaleString()} ({selectedClassSummary.collectionRate}%)</dd></div><div className="student-record-data-item"><dt>Balance due</dt><dd className="font-mono">TZS {selectedClassSummary.bal.toLocaleString()}</dd></div></dl></section><div className="flex justify-end"><Button variant="primary" size="md" onClick={() => { setSelectedClass(selectedClassSummary.className); setSelectedClassSummary(null); setSelectedTab('students'); }}>View class ledger</Button></div></div>}
      </RecordDetailDrawer>

      <RecordDetailDrawer isOpen={!!selectedFeeStructure} onClose={() => setSelectedFeeStructure(null)} ariaLabel="Fee schedule details" title="Fee schedule details">
        {selectedFeeStructure && <div className="space-y-5">
          <section className="dashboard-surface p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-lg font-semibold tracking-[-0.03em] text-fg">{selectedFeeStructure.category}</h3><p className="mt-2 text-sm leading-relaxed text-fg-2">{selectedFeeStructure.notes}</p></div><span className="rounded-md border border-line bg-subtle px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-pos">TZS {selectedFeeStructure.totalFee.toLocaleString()} / year</span></div></section>
          <section className="dashboard-surface p-5"><h3 className="dashboard-heading">Eligible classes</h3><p className="mt-2 text-sm leading-relaxed text-fg-2">{selectedFeeStructure.classes}</p></section>
          <section className="dashboard-surface p-5"><h3 className="dashboard-heading">Annual fee breakdown</h3><dl className="student-record-data-list mt-3"><div className="student-record-data-item"><dt>Tuition</dt><dd className="font-mono">TZS {selectedFeeStructure.tuition.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Meals</dt><dd className="font-mono">TZS {selectedFeeStructure.food.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Books &amp; stationery</dt><dd className="font-mono">TZS {selectedFeeStructure.booksStationery.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Uniform</dt><dd className="font-mono">TZS {selectedFeeStructure.uniform.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Other services</dt><dd className="font-mono">TZS {((selectedFeeStructure.diaryAndReport || 0) + (selectedFeeStructure.transportOrRemedial || 0)).toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Annual fee</dt><dd className="font-mono font-bold text-pos">TZS {selectedFeeStructure.totalFee.toLocaleString()}</dd></div></dl></section>
          <section className="dashboard-surface p-5"><h3 className="dashboard-heading">Termly payment plan</h3><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{[selectedFeeStructure.installments.installment1, selectedFeeStructure.installments.installment2, selectedFeeStructure.installments.installment3, selectedFeeStructure.installments.installment4].map((amount, index) => <div key={index} className="rounded-lg border border-line bg-canvas p-3"><span className="block text-[10px] font-bold uppercase tracking-wider text-fg-3">Term {index + 1}</span><strong className="mt-1 block font-mono text-xs tabular-nums text-fg">TZS {amount.toLocaleString()}</strong></div>)}</div></section>
        </div>}
      </RecordDetailDrawer>

      <RecordDetailDrawer isOpen={!!selectedLedgerStudent} onClose={() => setSelectedLedgerStudent(null)} ariaLabel="Fee account details" title="Fee account details">
        {selectedLedgerStudent && <div className="space-y-5">
          <div className="student-record-hero"><div className="flex min-w-0 items-center gap-3"><span className="dashboard-avatar h-12 w-12 shrink-0 text-sm">{selectedLedgerStudent.fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}</span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-semibold tracking-[-0.03em] text-[#25232e]">{selectedLedgerStudent.fullName}</h2><Badge variant={selectedLedgerStudent.outstandingBalance > 0 ? 'danger' : credit(selectedLedgerStudent) > 0 ? 'info' : 'success'} size="sm">{selectedLedgerStudent.outstandingBalance > 0 ? 'Balance due' : credit(selectedLedgerStudent) > 0 ? 'In credit' : 'Cleared'}</Badge></div><p className="mt-2 font-mono text-xs text-[#6f6d78]">{selectedLedgerStudent.admissionNumber} · {selectedLedgerStudent.classGrade}</p></div></div></div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><div className="dashboard-metric-blue relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Net payable</span><strong className="relative z-10 mt-1 block font-mono text-base">TZS {netBilled(selectedLedgerStudent).toLocaleString()}</strong><FileText aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div><div className="dashboard-metric-lilac relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Paid to date</span><strong className="relative z-10 mt-1 block font-mono text-base">TZS {selectedLedgerStudent.totalFeesPaid.toLocaleString()}</strong><Wallet aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div><div className="dashboard-metric-yellow relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Balance due</span><strong className="relative z-10 mt-1 block font-mono text-base">TZS {selectedLedgerStudent.outstandingBalance.toLocaleString()}</strong><Clock aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div></div>
          <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><CreditCard size={14} /></span>Account summary</h3><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Standard fee</dt><dd className="font-mono">TZS {selectedLedgerStudent.totalFeesCharged.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Concession</dt><dd className="font-mono">{selectedLedgerStudent.discountAmount > 0 ? `TZS ${selectedLedgerStudent.discountAmount.toLocaleString()}` : 'None applied'}</dd></div><div className="student-record-data-item"><dt>Collection status</dt><dd>{selectedLedgerStudent.outstandingBalance > 0 ? 'Outstanding balance' : credit(selectedLedgerStudent) > 0 ? 'Credit held on account' : 'Fully cleared'}</dd></div><div className="student-record-data-item"><dt>Payment arrangement</dt><dd>{selectedLedgerStudent.arrangement}</dd></div></dl></section>
          {selectedLedgerStudent.discountReason && <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><Gift size={14} /></span>Concession record</h3><p className="mt-3 text-sm leading-relaxed text-[#6f6d78]">{selectedLedgerStudent.discountReason}</p></section>}
          <div className="flex justify-end gap-2"><Button variant="outline" size="md" onClick={() => onSelectStudent(selectedLedgerStudent)}>Open learner record</Button><Button variant="primary" size="md" icon={<CreditCard size={16} />} onClick={() => onOpenPaymentModal(selectedLedgerStudent.id)}>Record payment</Button></div>
        </div>}
      </RecordDetailDrawer>

      {/* Concession Modal */}
      <Modal
        isOpen={isDiscountModalOpen}
        onClose={() => setIsDiscountModalOpen(false)}
        title="Fee Concession"
        subtitle="Requires approved authorization"
      >
        <form onSubmit={handleApplyDiscount} className="space-y-3.5">
          <FormField label="Pupil" labelClassName="block text-xs font-bold text-stone-700 mb-1"><select
              value={discountStudentId}
              onChange={(e) => setDiscountStudentId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#161938] bg-white text-stone-900"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.classGrade}) — Invoiced: TZS {netBilled(s).toLocaleString()}
                </option>
              ))}
            </select></FormField>

          <FormField label="Concession Amount (TZS)" labelClassName="block text-xs font-bold text-stone-700 mb-1"><input
              type="number"
              min={1000}
              step={10000}
              required
              value={discountAmount}
              onChange={(e) => setDiscountAmount(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#161938] text-stone-900 bg-white"
            /></FormField>

          <FormField label="Reason" labelClassName="block text-xs font-bold text-stone-700 mb-1"><select
              value={discountReason}
              onChange={(e) => setDiscountReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#161938] bg-white text-stone-900"
            >
              <option value="Early Childhood Nursery Concession">Early Childhood Nursery Concession</option>
              <option value="Early Bird Registration Concession">Early Registration</option>
              <option value="Sibling Merit Scholarship">Sibling Concession</option>
              <option value="Academic Excellence Full Bursary">Academic Merit</option>
              <option value="Staff Child Tuition Benefit">Staff Benefit</option>
              <option value="Special Hardship Relief">Special Hardship Relief</option>
            </select></FormField>

          <FormField label="Approver" labelClassName="block text-xs font-bold text-stone-700 mb-1"><input
              type="text"
              required
              value={discountApprover}
              onChange={(e) => setDiscountApprover(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#161938] text-stone-900 bg-white"
            /></FormField>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsDiscountModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Apply
            </Button>
          </div>
        </form>
      </Modal>

      {/* Official Receipt Modal */}
      <StudentFeeReceiptModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        payment={selectedReceipt}
        student={students.find((s) => s.id === selectedReceipt?.studentId)}
      />

      {/* Official Fee Excel Upload Modal */}
      <BulkUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        defaultTarget="fees_installments"
      />
    </div>
  );
};
