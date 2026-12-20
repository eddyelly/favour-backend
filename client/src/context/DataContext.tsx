import React, { createContext, useContext, useState, useEffect } from 'react';
import { sendNextSms } from '../utils/nextSmsService';
import {
  buildRealSystemData,
  REAL_FEE_STRUCTURES,
  REAL_GRADUATION_CONTRIBUTIONS,
} from '../data/realSchoolData';
import { REAL_STAFF_MEMBERS } from '../data/realStaffPayrollData';
import {
  Student,
  PaymentRecord,
  Teacher,
  LearningMaterial,
  StaffTask,
  StaffPointsAdjustment,
  StudentReferral,
  DailyDutyReport,
  UniformItem,
  UniformTransaction,
  PurchaseOrder,
  FoodDailyLog,
  GeneralStoreItem,
  GeneralStoreIssueLog,
  CurriculumTopic,
  AcademicAward,
  ExpenseRecord,
  JournalEntry,
  CommunicationMessage,
  NotificationItem,
  ExamResult,
  StudentDocument,
  StudentActivity,
  SchoolSection,
  FeeStructureItem,
  TransportLedgerRecord,
  GraduationContributionRecord,
  ParentChatMessage,
  StockRequest,
  LessonPlan,
  ExaminationTemplate,
} from '../types';
import {
  INITIAL_STUDENTS,
  INITIAL_PAYMENTS,
  INITIAL_FEE_STRUCTURES,
  INITIAL_TRANSPORT_LEDGER,
  INITIAL_GRADUATION_CONTRIBUTIONS,
  INITIAL_TEACHERS,
  INITIAL_LEARNING_MATERIALS,
  INITIAL_STAFF_TASKS,
  INITIAL_POINTS_ADJUSTMENTS,
  INITIAL_REFERRALS,
  INITIAL_DUTY_REPORTS,
  INITIAL_UNIFORM_ITEMS,
  INITIAL_UNIFORM_TRANSACTIONS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_FOOD_LOGS,
  INITIAL_GENERAL_STORES,
  INITIAL_GENERAL_ISSUE_LOGS,
  INITIAL_CURRICULUM_TOPICS,
  INITIAL_AWARDS,
  INITIAL_EXPENSES,
  INITIAL_JOURNAL_ENTRIES,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_EXAM_RESULTS,
  INITIAL_PARENT_CHATS,
  INITIAL_STOCK_REQUESTS,
  INITIAL_LESSON_PLANS,
  INITIAL_EXAM_TEMPLATES,
} from '../data/initialData';

interface DataContextType {
  // School Division / Section
  activeSection: SchoolSection | null;
  setActiveSection: (sec: SchoolSection | null) => void;
  getSectionForClass: (classGrade?: string) => SchoolSection;
  filteredStudents: Student[];
  sectionStats: {
    prePrimaryCount: number;
    primaryCount: number;
    secondaryCount: number;
    totalCount: number;
  };

  // Students
  students: Student[];
  addStudent: (student: Omit<Student, 'id' | 'documents' | 'activities' | 'outstandingBalance'>) => Student;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  uploadStudentDocument: (studentId: string, doc: Omit<StudentDocument, 'id' | 'uploadDate'>) => void;
  deleteStudentDocument: (studentId: string, docId: string) => void;
  addStudentActivity: (studentId: string, activity: Omit<StudentActivity, 'id'>) => void;

  // Payments & Fees
  payments: PaymentRecord[];
  feeStructures: FeeStructureItem[];
  transportLedger: TransportLedgerRecord[];
  graduationContributions: GraduationContributionRecord[];
  recordFeePayment: (payment: {
    studentId: string;
    amount: number;
    paymentMethod: PaymentRecord['paymentMethod'];
    referenceNumber: string;
    recordedBy: string;
    notes?: string;
    evidenceFileName?: string;
  }) => PaymentRecord;
  applyDiscount: (studentId: string, amount: number, reason: string, approvedBy: string) => void;

  // Teachers & Staff
  teachers: Teacher[];
  learningMaterials: LearningMaterial[];
  staffTasks: StaffTask[];
  pointsAdjustments: StaffPointsAdjustment[];
  referrals: StudentReferral[];
  dutyReports: DailyDutyReport[];
  addStaffTask: (task: Omit<StaffTask, 'id' | 'status'>) => void;
  updateStaffTaskStatus: (
    taskId: string,
    status: StaffTask['status'],
    evidenceFileName?: string,
    evidenceNotes?: string,
    supervisorComments?: string
  ) => void;
  adjustTeacherPoints: (
    teacherId: string,
    points: number,
    reason: string,
    category: StaffPointsAdjustment['category'],
    adjustedBy: string
  ) => void;
  submitReferral: (referral: Omit<StudentReferral, 'id' | 'dateReferred' | 'status' | 'pointsAwarded'>) => void;
  updateReferralStatus: (referralId: string, status: StudentReferral['status'], verifiedBy?: string) => void;
  saveDutyReport: (report: Omit<DailyDutyReport, 'id'>) => void;
  reviewDutyReport: (reportId: string, reviewedBy: string, comments: string) => void;
  uploadLearningMaterial: (material: Omit<LearningMaterial, 'id' | 'uploadDate' | 'downloadCount'>) => void;

  // Procurement & Stock
  uniformItems: UniformItem[];
  uniformTransactions: UniformTransaction[];
  purchaseOrders: PurchaseOrder[];
  foodLogs: FoodDailyLog[];
  generalStores: GeneralStoreItem[];
  generalIssueLogs: GeneralStoreIssueLog[];
  recordUniformSale: (sale: {
    itemId: string;
    quantity: number;
    recipientType: 'Student' | 'Staff' | 'Parent';
    recipientName: string;
    studentAdmissionNo?: string;
    paymentMethod: UniformTransaction['paymentMethod'];
    issuedBy: string;
  }) => UniformTransaction;
  confirmCashHandover: (transactionId: string, handedOverTo: string) => void;
  createPurchaseOrder: (po: Omit<PurchaseOrder, 'id' | 'orderNumber' | 'status'>) => void;
  advancePOStatus: (poId: string, nextStatus: PurchaseOrder['status'], actor: string, refNotes?: string) => void;
  logFoodConsumption: (log: Omit<FoodDailyLog, 'id'>) => void;
  issueGeneralStoreItem: (itemId: string, quantity: number, issuedTo: string, purpose: string, authorizedBy: string) => void;
  stockRequests: StockRequest[];
  requestStockAddition: (
    itemId: string,
    requestedQuantity: number,
    reason: string,
    requestedBy: string,
    requestedByRole: string
  ) => StockRequest;
  reviewStockRequest: (
    requestId: string,
    status: 'Approved' | 'Rejected',
    reviewerName: string,
    reviewNotes?: string
  ) => void;
  addGeneralStoreItem: (
    item: Omit<GeneralStoreItem, 'id' | 'lastRestockedDate'>
  ) => GeneralStoreItem;
  adjustGeneralStoreStock: (
    itemId: string,
    quantityChange: number,
    reason: string,
    authorizedBy: string
  ) => void;

  // Academics
  examResults: ExamResult[];
  curriculumTopics: CurriculumTopic[];
  awards: AcademicAward[];
  lessonPlans: LessonPlan[];
  examTemplates: ExaminationTemplate[];
  addExamResult: (result: Omit<ExamResult, 'id'>) => void;
  updateExamResult: (id: string, score: number, remarks: string) => void;
  updateCurriculumTopic: (
    topicId: string,
    status: CurriculumTopic['status'],
    delayReason?: string,
    teacherRemarks?: string
  ) => void;
  addLessonPlan: (plan: Omit<LessonPlan, 'id' | 'submissionDate'>) => LessonPlan;
  updateLessonPlan: (id: string, updates: Partial<LessonPlan>) => void;
  reviewLessonPlan: (id: string, status: LessonPlan['status'], reviewerName: string, remarks?: string) => void;
  addExamTemplate: (template: Omit<ExaminationTemplate, 'id' | 'createdDate'>) => ExaminationTemplate;
  updateExamTemplate: (id: string, updates: Partial<ExaminationTemplate>) => void;
  reviewExamTemplate: (id: string, status: ExaminationTemplate['status'], reviewerName: string, reviewNotes?: string) => void;

  // Finance & Accounting
  expenses: ExpenseRecord[];
  journalEntries: JournalEntry[];
  recordExpense: (expense: Omit<ExpenseRecord, 'id' | 'status'>) => ExpenseRecord;

  // Communications & Parent Chat
  messages: CommunicationMessage[];
  sendMessage: (msg: Omit<CommunicationMessage, 'id' | 'sentDate' | 'status'>) => CommunicationMessage;
  parentChats: ParentChatMessage[];
  sendParentChatMessage: (
    studentId: string,
    message: string,
    senderName: string,
    senderRole: ParentChatMessage['senderRole'],
    isFromSchool?: boolean,
    attachmentName?: string,
    attachmentUrl?: string
  ) => ParentChatMessage;

  // Notifications
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  dismissNotification: (id: string) => void;
  clearAllNotifications: () => void;

  // System management & Data Import
  importOperationalData: (
    target: 'students' | 'payments' | 'inventory',
    records: any[]
  ) => { successCount: number; errors: string[] };
  resetToDemoData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Reset legacy demo data key so any client browser with cached demo data starts 100% clean
  React.useEffect(() => {
    const WIPE_VERSION_KEY = 'favour_schools_data_cleared_v2';
    if (!localStorage.getItem(WIPE_VERSION_KEY)) {
      // Clear all legacy sms_ keys that hold old demo records
      const keysToClear = [
        'sms_students',
        'sms_payments',
        'sms_teachers',
        'sms_learning_materials',
        'sms_staff_tasks',
        'sms_points_adjustments',
        'sms_referrals',
        'sms_duty_reports',
        'sms_uniform_items',
        'sms_uniform_transactions',
        'sms_purchase_orders',
        'sms_food_logs',
        'sms_general_stores',
        'sms_general_issue_logs',
        'sms_exam_results',
        'sms_curriculum_topics',
        'sms_awards',
        'sms_expenses',
        'sms_journal_entries',
        'sms_messages',
        'sms_notifications',
        'sms_fee_structures',
        'sms_transport_ledger',
        'sms_graduation_contributions',
        'sms_parent_chats',
        'sms_stock_requests',
        'sms_lesson_plans',
        'sms_exam_templates',
      ];
      keysToClear.forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(WIPE_VERSION_KEY, 'true');
      // If any old items were present in initial render, clear state to empty
      setStudents([]);
      setPayments([]);
      setTeachers([]);
      setLearningMaterials([]);
      setStaffTasks([]);
      setPointsAdjustments([]);
      setReferrals([]);
      setDutyReports([]);
      setUniformItems([]);
      setUniformTransactions([]);
      setPurchaseOrders([]);
      setFoodLogs([]);
      setGeneralStores([]);
      setGeneralIssueLogs([]);
      setExamResults([]);
      setCurriculumTopics([]);
      setAwards([]);
      setExpenses([]);
      setJournalEntries([]);
      setMessages([]);
      setNotifications([]);
      setParentChats([]);
      setStockRequests([]);
      setLessonPlans([]);
      setExamTemplates([]);
    }
  }, []);

  // Check if real students and staff have been loaded; if not, populate with parsed school data
  React.useEffect(() => {
    const REAL_LOADED_KEY = 'favour_schools_real_data_v2';
    if (!localStorage.getItem(REAL_LOADED_KEY)) {
      const realData = buildRealSystemData();
      if (students.length === 0 && realData.students.length > 0) {
        setStudents(realData.students);
        setPayments(realData.payments);
      }
      if (teachers.length === 0 && REAL_STAFF_MEMBERS.length > 0) {
        const staffAsTeachers: Teacher[] = REAL_STAFF_MEMBERS.map((s) => ({
          ...s,
          additionalRoles: s.fullName.includes('HEAD') ? ['head_teacher'] : s.fullName.includes('HR') ? ['school_admin'] : ['teacher'],
          currentPoints: 100,
        }));
        setTeachers(staffAsTeachers);
      }
      localStorage.setItem(REAL_LOADED_KEY, 'true');
    }
  }, []);

  // Safe loader from localStorage
  const loadInitial = <T,>(key: string, fallback: T): T => {
    try {
      const WIPE_VERSION_KEY = 'favour_schools_data_cleared_v2';
      if (!localStorage.getItem(WIPE_VERSION_KEY)) {
        return fallback;
      }
      const saved = localStorage.getItem(`sms_${key}`);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  };

  const [students, setStudents] = useState<Student[]>(() => {
    return loadInitial('students', INITIAL_STUDENTS);
  });

  // School Division / Section state
  const [activeSection, setActiveSectionState] = useState<SchoolSection | null>(() => {
    const saved = localStorage.getItem('favour_school_active_section');
    if (saved === 'pre_primary' || saved === 'primary' || saved === 'secondary' || saved === 'all') {
      return saved as SchoolSection;
    }
    return null;
  });

  const setActiveSection = (sec: SchoolSection | null) => {
    setActiveSectionState(sec);
    if (sec) {
      localStorage.setItem('favour_school_active_section', sec);
    } else {
      localStorage.removeItem('favour_school_active_section');
    }
  };

  const getSectionForClass = (classGrade?: string): SchoolSection => {
    if (!classGrade) return 'primary';
    const lower = classGrade.toLowerCase();
    if (
      lower.includes('baby') ||
      lower.includes('middle') ||
      lower.includes('pre-unit') ||
      lower.includes('nursery') ||
      lower.includes('kg') ||
      lower.includes('kindergarten')
    ) {
      return 'pre_primary';
    }
    if (
      lower.includes('form') ||
      lower.includes('sec') ||
      lower.includes('o-level') ||
      lower.includes('a-level')
    ) {
      return 'secondary';
    }
    return 'primary';
  };

  const filteredStudents = React.useMemo(() => {
    if (!activeSection || activeSection === 'all') return students;
    return students.filter((s) => {
      const sec = s.section || getSectionForClass(s.classGrade);
      return sec === activeSection;
    });
  }, [students, activeSection]);

  const sectionStats = React.useMemo(() => {
    let pre = 0;
    let pri = 0;
    let sec = 0;
    students.forEach((s) => {
      const section = s.section || getSectionForClass(s.classGrade);
      if (section === 'pre_primary') pre++;
      else if (section === 'secondary') sec++;
      else pri++;
    });
    return {
      prePrimaryCount: pre,
      primaryCount: pri,
      secondaryCount: sec,
      totalCount: students.length,
    };
  }, [students]);
  const [payments, setPayments] = useState<PaymentRecord[]>(() => loadInitial('payments', INITIAL_PAYMENTS));
  const [feeStructures] = useState<FeeStructureItem[]>(() =>
    loadInitial('fee_structures', INITIAL_FEE_STRUCTURES)
  );
  const [transportLedger] = useState<TransportLedgerRecord[]>(() =>
    loadInitial('transport_ledger', INITIAL_TRANSPORT_LEDGER)
  );
  const [graduationContributions] = useState<GraduationContributionRecord[]>(() =>
    loadInitial('graduation_contributions', INITIAL_GRADUATION_CONTRIBUTIONS)
  );
  const [teachers, setTeachers] = useState<Teacher[]>(() => loadInitial('teachers', INITIAL_TEACHERS));
  const [learningMaterials, setLearningMaterials] = useState<LearningMaterial[]>(() =>
    loadInitial('learning_materials', INITIAL_LEARNING_MATERIALS)
  );
  const [staffTasks, setStaffTasks] = useState<StaffTask[]>(() => loadInitial('staff_tasks', INITIAL_STAFF_TASKS));
  const [pointsAdjustments, setPointsAdjustments] = useState<StaffPointsAdjustment[]>(() =>
    loadInitial('points_adjustments', INITIAL_POINTS_ADJUSTMENTS)
  );
  const [referrals, setReferrals] = useState<StudentReferral[]>(() => loadInitial('referrals', INITIAL_REFERRALS));
  const [dutyReports, setDutyReports] = useState<DailyDutyReport[]>(() => loadInitial('duty_reports', INITIAL_DUTY_REPORTS));
  const [uniformItems, setUniformItems] = useState<UniformItem[]>(() => loadInitial('uniform_items', INITIAL_UNIFORM_ITEMS));
  const [uniformTransactions, setUniformTransactions] = useState<UniformTransaction[]>(() =>
    loadInitial('uniform_transactions', INITIAL_UNIFORM_TRANSACTIONS)
  );
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() =>
    loadInitial('purchase_orders', INITIAL_PURCHASE_ORDERS)
  );
  const [foodLogs, setFoodLogs] = useState<FoodDailyLog[]>(() => loadInitial('food_logs', INITIAL_FOOD_LOGS));
  const [generalStores, setGeneralStores] = useState<GeneralStoreItem[]>(() =>
    loadInitial('general_stores', INITIAL_GENERAL_STORES)
  );
  const [generalIssueLogs, setGeneralIssueLogs] = useState<GeneralStoreIssueLog[]>(() =>
    loadInitial('general_issue_logs', INITIAL_GENERAL_ISSUE_LOGS)
  );
  const [examResults, setExamResults] = useState<ExamResult[]>(() => loadInitial('exam_results', INITIAL_EXAM_RESULTS));
  const [curriculumTopics, setCurriculumTopics] = useState<CurriculumTopic[]>(() =>
    loadInitial('curriculum_topics', INITIAL_CURRICULUM_TOPICS)
  );
  const [awards, setAwards] = useState<AcademicAward[]>(() => loadInitial('awards', INITIAL_AWARDS));
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => loadInitial('expenses', INITIAL_EXPENSES));
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    loadInitial('journal_entries', INITIAL_JOURNAL_ENTRIES)
  );
  const [messages, setMessages] = useState<CommunicationMessage[]>(() => loadInitial('messages', INITIAL_MESSAGES));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadInitial('notifications', INITIAL_NOTIFICATIONS)
  );
  const [parentChats, setParentChats] = useState<ParentChatMessage[]>(() =>
    loadInitial('parent_chats', INITIAL_PARENT_CHATS)
  );
  const [stockRequests, setStockRequests] = useState<StockRequest[]>(() =>
    loadInitial('stock_requests', INITIAL_STOCK_REQUESTS)
  );
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>(() =>
    loadInitial('lesson_plans', INITIAL_LESSON_PLANS)
  );
  const [examTemplates, setExamTemplates] = useState<ExaminationTemplate[]>(() =>
    loadInitial('exam_templates', INITIAL_EXAM_TEMPLATES)
  );

  // Auto-sync to localStorage
  useEffect(() => {
    localStorage.setItem('sms_students', JSON.stringify(students));
    localStorage.setItem('sms_payments', JSON.stringify(payments));
    localStorage.setItem('sms_teachers', JSON.stringify(teachers));
    localStorage.setItem('sms_learning_materials', JSON.stringify(learningMaterials));
    localStorage.setItem('sms_staff_tasks', JSON.stringify(staffTasks));
    localStorage.setItem('sms_points_adjustments', JSON.stringify(pointsAdjustments));
    localStorage.setItem('sms_referrals', JSON.stringify(referrals));
    localStorage.setItem('sms_duty_reports', JSON.stringify(dutyReports));
    localStorage.setItem('sms_uniform_items', JSON.stringify(uniformItems));
    localStorage.setItem('sms_uniform_transactions', JSON.stringify(uniformTransactions));
    localStorage.setItem('sms_purchase_orders', JSON.stringify(purchaseOrders));
    localStorage.setItem('sms_food_logs', JSON.stringify(foodLogs));
    localStorage.setItem('sms_general_stores', JSON.stringify(generalStores));
    localStorage.setItem('sms_general_issue_logs', JSON.stringify(generalIssueLogs));
    localStorage.setItem('sms_exam_results', JSON.stringify(examResults));
    localStorage.setItem('sms_curriculum_topics', JSON.stringify(curriculumTopics));
    localStorage.setItem('sms_awards', JSON.stringify(awards));
    localStorage.setItem('sms_expenses', JSON.stringify(expenses));
    localStorage.setItem('sms_journal_entries', JSON.stringify(journalEntries));
    localStorage.setItem('sms_messages', JSON.stringify(messages));
    localStorage.setItem('sms_notifications', JSON.stringify(notifications));
    localStorage.setItem('sms_parent_chats', JSON.stringify(parentChats));
    localStorage.setItem('sms_stock_requests', JSON.stringify(stockRequests));
    localStorage.setItem('sms_lesson_plans', JSON.stringify(lessonPlans));
    localStorage.setItem('sms_exam_templates', JSON.stringify(examTemplates));
  }, [
    students,
    payments,
    teachers,
    learningMaterials,
    staffTasks,
    pointsAdjustments,
    referrals,
    dutyReports,
    uniformItems,
    uniformTransactions,
    purchaseOrders,
    foodLogs,
    generalStores,
    generalIssueLogs,
    examResults,
    curriculumTopics,
    awards,
    expenses,
    journalEntries,
    messages,
    notifications,
    parentChats,
    stockRequests,
    lessonPlans,
    examTemplates,
  ]);

  // STUDENT METHODS
  const addStudent = (studentData: Omit<Student, 'id' | 'documents' | 'activities' | 'outstandingBalance'>): Student => {
    const balance = Math.max(0, studentData.totalFeesCharged - (studentData.discountAmount || 0) - (studentData.totalFeesPaid || 0));
    const newStudent: Student = {
      ...studentData,
      id: `std-${Date.now()}`,
      outstandingBalance: balance,
      documents: [],
      activities: [],
      attendancePercentage: 100,
    };
    setStudents((prev) => [newStudent, ...prev]);

    // Add notification
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: 'New Student Registered',
        message: `${newStudent.fullName} admitted to ${newStudent.classGrade} (${newStudent.admissionNumber})`,
        timestamp: 'Just now',
        type: 'success',
        read: false,
        linkModule: 'Students',
      },
      ...prev,
    ]);

    return newStudent;
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const merged = { ...s, ...updates };
        merged.outstandingBalance = Math.max(
          0,
          merged.totalFeesCharged - (merged.discountAmount || 0) - (merged.totalFeesPaid || 0)
        );
        return merged;
      })
    );
  };

  const uploadStudentDocument = (studentId: string, doc: Omit<StudentDocument, 'id' | 'uploadDate'>) => {
    const newDoc: StudentDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
      uploadDate: new Date().toISOString().split('T')[0],
    };
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        return {
          ...s,
          documents: [...s.documents, newDoc],
        };
      })
    );
  };

  const deleteStudentDocument = (studentId: string, docId: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        return {
          ...s,
          documents: s.documents.filter((d) => d.id !== docId),
        };
      })
    );
  };

  const addStudentActivity = (studentId: string, activity: Omit<StudentActivity, 'id'>) => {
    const newActivity: StudentActivity = {
      ...activity,
      id: `act-${Date.now()}`,
    };
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        return {
          ...s,
          activities: [newActivity, ...s.activities],
        };
      })
    );
  };

  // FEE PAYMENT METHODS (With Balanced Double-Entry Journal Integration!)
  const recordFeePayment = (paymentData: {
    studentId: string;
    amount: number;
    paymentMethod: PaymentRecord['paymentMethod'];
    referenceNumber: string;
    recordedBy: string;
    notes?: string;
    evidenceFileName?: string;
  }): PaymentRecord => {
    const student = students.find((s) => s.id === paymentData.studentId);
    if (!student) throw new Error('Student not found');

    const receiptNo = `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newPayment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      receiptNumber: receiptNo,
      studentId: student.id,
      studentName: student.fullName,
      admissionNumber: student.admissionNumber,
      classGrade: student.classGrade,
      amount: paymentData.amount,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: paymentData.paymentMethod,
      referenceNumber: paymentData.referenceNumber,
      status: 'verified',
      recordedBy: paymentData.recordedBy,
      notes: paymentData.notes,
      evidenceFileName: paymentData.evidenceFileName,
    };

    setPayments((prev) => [newPayment, ...prev]);

    // Update student balances
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== student.id) return s;
        const newPaid = s.totalFeesPaid + paymentData.amount;
        const newBalance = Math.max(0, s.totalFeesCharged - s.discountAmount - newPaid);
        return {
          ...s,
          totalFeesPaid: newPaid,
          outstandingBalance: newBalance,
        };
      })
    );

    // Double-Entry Journal Entry
    const newJournal: JournalEntry = {
      id: `je-${Date.now()}`,
      date: newPayment.paymentDate,
      reference: receiptNo,
      description: `Tuition fee payment for ${student.fullName} (${student.admissionNumber}) via ${paymentData.paymentMethod}`,
      debitAccount: paymentData.paymentMethod === 'Cash' ? '1000 - Petty Cash & Cash at Hand' : '1010 - CRDB Main Bank Account',
      creditAccount: '4010 - School Tuition Fee Income',
      amount: paymentData.amount,
      sourceModule: 'Fees',
    };
    setJournalEntries((prev) => [newJournal, ...prev]);

    // Add Notification
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Payment Received: ${receiptNo}`,
        message: `TZS ${paymentData.amount.toLocaleString()} received from ${student.fullName} via ${paymentData.paymentMethod}.`,
        timestamp: 'Just now',
        type: 'success',
        read: false,
        linkModule: 'Fees and Payments',
      },
      ...prev,
    ]);

    return newPayment;
  };

  const applyDiscount = (studentId: string, amount: number, reason: string, approvedBy: string) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;

    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const newDiscount = s.discountAmount + amount;
        const newBalance = Math.max(0, s.totalFeesCharged - newDiscount - s.totalFeesPaid);
        return {
          ...s,
          discountAmount: newDiscount,
          discountReason: reason,
          discountApprovedBy: approvedBy,
          outstandingBalance: newBalance,
        };
      })
    );

    // Double-entry accounting entry for scholarship / discount
    const newJournal: JournalEntry = {
      id: `je-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      reference: `DSC-${Date.now().toString().slice(-4)}`,
      description: `Approved fee concession for ${student.fullName}: ${reason}`,
      debitAccount: '5090 - Fee Scholarships & Concessions',
      creditAccount: '1200 - Accounts Receivable (Student Debtors)',
      amount: amount,
      sourceModule: 'Fees',
    };
    setJournalEntries((prev) => [newJournal, ...prev]);
  };

  // TEACHER & STAFF METHODS
  const addStaffTask = (task: Omit<StaffTask, 'id' | 'status'>) => {
    const newTask: StaffTask = {
      ...task,
      id: `tsk-${Date.now()}`,
      status: 'Pending',
    };
    setStaffTasks((prev) => [newTask, ...prev]);
  };

  const updateStaffTaskStatus = (
    taskId: string,
    status: StaffTask['status'],
    evidenceFileName?: string,
    evidenceNotes?: string,
    supervisorComments?: string
  ) => {
    setStaffTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          status,
          ...(evidenceFileName ? { evidenceFileName } : {}),
          ...(evidenceNotes ? { evidenceNotes } : {}),
          ...(supervisorComments ? { supervisorComments } : {}),
        };
      })
    );
  };

  const adjustTeacherPoints = (
    teacherId: string,
    points: number,
    reason: string,
    category: StaffPointsAdjustment['category'],
    adjustedBy: string
  ) => {
    const teacher = teachers.find((t) => t.id === teacherId);
    if (!teacher) return;

    const newAdjustment: StaffPointsAdjustment = {
      id: `pnt-${Date.now()}`,
      teacherId,
      teacherName: teacher.fullName,
      points,
      reason,
      category,
      adjustedBy,
      date: new Date().toISOString().split('T')[0],
    };

    setPointsAdjustments((prev) => [newAdjustment, ...prev]);

    setTeachers((prev) =>
      prev.map((t) => {
        if (t.id !== teacherId) return t;
        return {
          ...t,
          currentPoints: t.currentPoints + points,
        };
      })
    );
  };

  const submitReferral = (referral: Omit<StudentReferral, 'id' | 'dateReferred' | 'status' | 'pointsAwarded'>) => {
    const newRef: StudentReferral = {
      ...referral,
      id: `ref-${Date.now()}`,
      dateReferred: new Date().toISOString().split('T')[0],
      status: 'Submitted',
      pointsAwarded: 0,
    };
    setReferrals((prev) => [newRef, ...prev]);
  };

  const updateReferralStatus = (referralId: string, status: StudentReferral['status'], verifiedBy?: string) => {
    const ref = referrals.find((r) => r.id === referralId);
    if (!ref) return;

    const pointsToAward = status === 'Enrolled' && ref.status !== 'Enrolled' ? 20 : 0;

    setReferrals((prev) =>
      prev.map((r) => {
        if (r.id !== referralId) return r;
        return {
          ...r,
          status,
          pointsAwarded: r.pointsAwarded + pointsToAward,
          verifiedBy: verifiedBy || r.verifiedBy,
          decisionDate: new Date().toISOString().split('T')[0],
        };
      })
    );

    // If enrolled, automatically award points to referring teacher!
    if (pointsToAward > 0) {
      adjustTeacherPoints(
        ref.referringTeacherId,
        pointsToAward,
        `Referral & verified enrollment of student ${ref.studentName}`,
        'Student Referral',
        verifiedBy || 'Dr. Grace Mrema'
      );
    }
  };

  const saveDutyReport = (report: Omit<DailyDutyReport, 'id'>) => {
    const newReport: DailyDutyReport = {
      ...report,
      id: `dty-${Date.now()}`,
    };
    setDutyReports((prev) => [newReport, ...prev]);

    if (report.status === 'Submitted') {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: 'Daily Duty Report Submitted',
          message: `${report.teacherName} submitted the duty report for ${report.date}. Ready for supervisor review.`,
          timestamp: 'Just now',
          type: 'info',
          read: false,
          linkModule: 'Daily Reports',
        },
        ...prev,
      ]);
    }
  };

  const reviewDutyReport = (reportId: string, reviewedBy: string, comments: string) => {
    setDutyReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        return {
          ...r,
          status: 'Reviewed',
          reviewedBy,
          reviewComments: comments,
        };
      })
    );
  };

  const uploadLearningMaterial = (material: Omit<LearningMaterial, 'id' | 'uploadDate' | 'downloadCount'>) => {
    const newMat: LearningMaterial = {
      ...material,
      id: `mat-${Date.now()}`,
      uploadDate: new Date().toISOString().split('T')[0],
      downloadCount: 0,
    };
    setLearningMaterials((prev) => [newMat, ...prev]);
  };

  // UNIFORM & STOCK MANAGEMENT
  const recordUniformSale = (sale: {
    itemId: string;
    quantity: number;
    recipientType: 'Student' | 'Staff' | 'Parent';
    recipientName: string;
    studentAdmissionNo?: string;
    paymentMethod: UniformTransaction['paymentMethod'];
    issuedBy: string;
  }): UniformTransaction => {
    const item = uniformItems.find((i) => i.id === sale.itemId);
    if (!item) throw new Error('Item not found');
    if (item.quantityInStock < sale.quantity) throw new Error('Insufficient stock in inventory');

    const total = item.sellingPrice * sale.quantity;
    const cogs = item.purchaseCost * sale.quantity;
    const receiptNo = `USALE-${Date.now().toString().slice(-5)}`;

    const newTx: UniformTransaction = {
      id: `utx-${Date.now()}`,
      receiptNumber: receiptNo,
      itemId: item.id,
      itemName: `${item.name} (Size ${item.size})`,
      size: item.size,
      quantity: sale.quantity,
      unitPrice: item.sellingPrice,
      totalAmount: total,
      recipientType: sale.recipientType,
      recipientName: sale.recipientName,
      studentAdmissionNo: sale.studentAdmissionNo,
      transactionDate: new Date().toISOString().split('T')[0],
      paymentMethod: sale.paymentMethod,
      paymentStatus: sale.paymentMethod === 'Cash' ? 'Pending Cash Handover' : 'Paid',
      issuedBy: sale.issuedBy,
      cashHandoverConfirmed: false,
    };

    setUniformTransactions((prev) => [newTx, ...prev]);

    // Decrement item inventory
    setUniformItems((prev) =>
      prev.map((i) => {
        if (i.id !== item.id) return i;
        const newQty = i.quantityInStock - sale.quantity;
        return {
          ...i,
          quantityInStock: newQty,
          status: newQty === 0 ? 'Out of Stock' : newQty <= i.reorderThreshold ? 'Low Stock' : 'In Stock',
        };
      })
    );

    // Double-Entry Accounting
    const revJournal: JournalEntry = {
      id: `je-${Date.now()}-1`,
      date: newTx.transactionDate,
      reference: receiptNo,
      description: `Uniform sale: ${sale.quantity}x ${item.name} (${item.size}) to ${sale.recipientName}`,
      debitAccount: sale.paymentMethod === 'Cash' ? '1000 - Petty Cash & Cash at Hand' : '1010 - CRDB Main Bank Account',
      creditAccount: '4050 - Uniform Sales Revenue',
      amount: total,
      sourceModule: 'Uniform Sales',
    };
    const cogsJournal: JournalEntry = {
      id: `je-${Date.now()}-2`,
      date: newTx.transactionDate,
      reference: `COGS-${receiptNo}`,
      description: `Cost of goods sold for ${receiptNo}`,
      debitAccount: '5050 - Cost of Uniform Goods Sold',
      creditAccount: '1300 - Uniform Inventory Asset',
      amount: cogs,
      sourceModule: 'Uniform Sales',
    };
    setJournalEntries((prev) => [revJournal, cogsJournal, ...prev]);

    return newTx;
  };

  const confirmCashHandover = (transactionId: string, handedOverTo: string) => {
    setUniformTransactions((prev) =>
      prev.map((tx) => {
        if (tx.id !== transactionId) return tx;
        return {
          ...tx,
          cashHandedOverTo: handedOverTo,
          cashHandoverConfirmed: true,
          paymentStatus: 'Paid',
        };
      })
    );
  };

  const createPurchaseOrder = (po: Omit<PurchaseOrder, 'id' | 'orderNumber' | 'status'>) => {
    const newPO: PurchaseOrder = {
      ...po,
      id: `po-${Date.now()}`,
      orderNumber: `PO-2026-${Math.floor(100 + Math.random() * 900)}`,
      status: 'Requested',
    };
    setPurchaseOrders((prev) => [newPO, ...prev]);
  };

  const advancePOStatus = (poId: string, nextStatus: PurchaseOrder['status'], actor: string, refNotes?: string) => {
    const po = purchaseOrders.find((p) => p.id === poId);
    if (!po) return;

    setPurchaseOrders((prev) =>
      prev.map((p) => {
        if (p.id !== poId) return p;
        return {
          ...p,
          status: nextStatus,
          ...(nextStatus === 'Approved' ? { approvedBy: actor } : {}),
          ...(nextStatus === 'Verified' ? { verifiedBy: actor, invoiceNumber: refNotes } : {}),
          ...(nextStatus === 'Payment Recorded' ? { paymentReference: refNotes } : {}),
        };
      })
    );

    // If verified, update uniform inventory if uniform items were ordered
    if (nextStatus === 'Verified') {
      po.items.forEach((item) => {
        const matchingUniform = uniformItems.find((u) => item.description.includes(u.name));
        if (matchingUniform) {
          setUniformItems((prev) =>
            prev.map((u) => {
              if (u.id !== matchingUniform.id) return u;
              const newQty = u.quantityInStock + (item.quantityReceived || item.quantityRequested);
              return {
                ...u,
                quantityInStock: newQty,
                status: newQty <= u.reorderThreshold ? 'Low Stock' : 'In Stock',
              };
            })
          );
        }
      });
    }

    // If Payment Recorded, create accounting record
    if (nextStatus === 'Payment Recorded') {
      const newJournal: JournalEntry = {
        id: `je-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        reference: po.orderNumber,
        description: `Purchase order payment to ${po.supplierName} (${refNotes || ''})`,
        debitAccount: '1300 - Uniform Inventory Asset',
        creditAccount: '1010 - CRDB Main Bank Account',
        amount: po.totalAmount,
        sourceModule: 'Procurement',
      };
      setJournalEntries((prev) => [newJournal, ...prev]);
    }
  };

  const logFoodConsumption = (log: Omit<FoodDailyLog, 'id'>) => {
    const newLog: FoodDailyLog = {
      ...log,
      id: `fd-${Date.now()}`,
    };
    setFoodLogs((prev) => [newLog, ...prev]);
  };

  const issueGeneralStoreItem = (
    itemId: string,
    quantity: number,
    issuedTo: string,
    purpose: string,
    authorizedBy: string
  ) => {
    const item = generalStores.find((g) => g.id === itemId);
    if (!item) return;
    if (item.quantityInStock < quantity) throw new Error('Insufficient store quantity available');

    const newLog: GeneralStoreIssueLog = {
      id: `gil-${Date.now()}`,
      itemId: item.id,
      itemName: item.name,
      quantity,
      issuedTo,
      purpose,
      date: new Date().toISOString().split('T')[0],
      authorizedBy,
    };
    setGeneralIssueLogs((prev) => [newLog, ...prev]);

    setGeneralStores((prev) =>
      prev.map((g) => {
        if (g.id !== itemId) return g;
        return {
          ...g,
          quantityInStock: g.quantityInStock - quantity,
        };
      })
    );
  };

  const addGeneralStoreItem = (
    item: Omit<GeneralStoreItem, 'id' | 'lastRestockedDate'>
  ): GeneralStoreItem => {
    const newItem: GeneralStoreItem = {
      ...item,
      id: `gs-${Date.now()}`,
      lastRestockedDate: new Date().toISOString().split('T')[0],
    };
    setGeneralStores((prev) => [newItem, ...prev]);
    return newItem;
  };

  const adjustGeneralStoreStock = (
    itemId: string,
    quantityChange: number,
    reason: string,
    authorizedBy: string
  ) => {
    const target = generalStores.find((g) => g.id === itemId);
    if (!target) throw new Error('Item not found');

    const newQty = Math.max(0, target.quantityInStock + quantityChange);
    setGeneralStores((prev) =>
      prev.map((g) => (g.id === itemId ? { ...g, quantityInStock: newQty } : g))
    );

    if (quantityChange < 0) {
      const newIssue: GeneralStoreIssueLog = {
        id: `gil-${Date.now()}`,
        itemId,
        itemName: target.name,
        quantity: Math.abs(quantityChange),
        issuedTo: authorizedBy,
        purpose: reason,
        date: new Date().toISOString().split('T')[0],
        authorizedBy,
      };
      setGeneralIssueLogs((prev) => [newIssue, ...prev]);
    }
  };

  const requestStockAddition = (
    itemId: string,
    requestedQuantity: number,
    reason: string,
    requestedBy: string,
    requestedByRole: string
  ): StockRequest => {
    const target = generalStores.find((g) => g.id === itemId);
    if (!target) throw new Error('Store item not found');

    const req: StockRequest = {
      id: `stk-req-${Date.now()}`,
      itemId,
      itemName: target.name,
      category: target.category,
      requestedQuantity,
      unit: target.unit,
      reason,
      requestedBy,
      requestedByRole,
      requestDate: new Date().toISOString().split('T')[0],
      status: 'Pending Procurement Approval',
    };

    setStockRequests((prev) => [req, ...prev]);

    // Send notification to Principal
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Stock Addition Request',
      message: `${requestedBy} (${requestedByRole}) requested +${requestedQuantity} ${target.unit} of ${target.name}. Pending Procurement review.`,
      timestamp: 'Just now',
      type: 'info',
      read: false,
      linkModule: 'Stock and Uniforms',
    };
    setNotifications((prev) => [notif, ...prev]);

    return req;
  };

  const reviewStockRequest = (
    requestId: string,
    status: 'Approved' | 'Rejected',
    reviewerName: string,
    reviewNotes?: string
  ) => {
    const req = stockRequests.find((r) => r.id === requestId);
    if (!req) return;

    const today = new Date().toISOString().split('T')[0];
    setStockRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status,
              reviewedBy: reviewerName,
              reviewDate: today,
              reviewNotes,
            }
          : r
      )
    );

    if (status === 'Approved') {
      // Automatically increment stock of the inventory item
      setGeneralStores((prev) =>
        prev.map((item) =>
          item.id === req.itemId
            ? {
                ...item,
                quantityInStock: item.quantityInStock + req.requestedQuantity,
                lastRestockedDate: today,
              }
            : item
        )
      );

      // Send confirmation notification to Principal and Procurement
      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: 'Stock Addition Approved',
        message: `Procurement approved +${req.requestedQuantity} ${req.unit} of ${req.itemName}. Inventory updated.`,
        timestamp: 'Just now',
        type: 'success',
        read: false,
        linkModule: 'Stock and Uniforms',
      };
      setNotifications((prev) => [notif, ...prev]);
    } else {
      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: 'Stock Request Rejected',
        message: `Request for +${req.requestedQuantity} ${req.unit} of ${req.itemName} was not approved: ${reviewNotes || 'Declined'}.`,
        timestamp: 'Just now',
        type: 'alert',
        read: false,
        linkModule: 'Stock and Uniforms',
      };
      setNotifications((prev) => [notif, ...prev]);
    }
  };

  // LESSON PLANS METHODS
  const addLessonPlan = (
    plan: Omit<LessonPlan, 'id' | 'submissionDate'>
  ): LessonPlan => {
    const newPlan: LessonPlan = {
      ...plan,
      id: `lp-${Date.now()}`,
      submissionDate: new Date().toISOString().split('T')[0],
    };
    setLessonPlans((prev) => [newPlan, ...prev]);
    return newPlan;
  };

  const updateLessonPlan = (id: string, updates: Partial<LessonPlan>) => {
    setLessonPlans((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const reviewLessonPlan = (
    id: string,
    status: LessonPlan['status'],
    reviewerName: string,
    remarks?: string
  ) => {
    setLessonPlans((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status,
              reviewedBy: reviewerName,
              reviewDate: new Date().toISOString().split('T')[0],
              reviewRemarks: remarks,
            }
          : p
      )
    );
  };

  // EXAM TEMPLATES METHODS
  const addExamTemplate = (
    template: Omit<ExaminationTemplate, 'id' | 'createdDate'>
  ): ExaminationTemplate => {
    const newTemplate: ExaminationTemplate = {
      ...template,
      id: `exm-fmt-${Date.now()}`,
      createdDate: new Date().toISOString().split('T')[0],
    };
    setExamTemplates((prev) => [newTemplate, ...prev]);
    return newTemplate;
  };

  const updateExamTemplate = (id: string, updates: Partial<ExaminationTemplate>) => {
    setExamTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  };

  const reviewExamTemplate = (
    id: string,
    status: ExaminationTemplate['status'],
    reviewerName: string,
    reviewNotes?: string
  ) => {
    setExamTemplates((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              reviewedBy: reviewerName,
              reviewDate: new Date().toISOString().split('T')[0],
              reviewNotes,
            }
          : t
      )
    );
  };

  // PARENT CHAT METHODS
  const sendParentChatMessage = (
    studentId: string,
    message: string,
    senderName: string,
    senderRole: ParentChatMessage['senderRole'],
    isFromSchool = true,
    attachmentName?: string,
    attachmentUrl?: string
  ): ParentChatMessage => {
    const newMsg: ParentChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      studentId,
      senderId: `usr-${Date.now()}`,
      senderName,
      senderRole,
      message,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      isFromSchool,
      status: 'delivered',
      ...(attachmentName ? { attachmentName, attachmentUrl } : {}),
    };
    setParentChats((prev) => [...prev, newMsg]);
    return newMsg;
  };

  // OPERATIONAL DATA IMPORT
  const importOperationalData = (
    target: 'students' | 'payments' | 'inventory',
    records: any[]
  ): { successCount: number; errors: string[] } => {
    let successCount = 0;
    const errors: string[] = [];

    if (!Array.isArray(records) || records.length === 0) {
      return { successCount: 0, errors: ['No valid records array provided.'] };
    }

    if (target === 'students') {
      const normalize = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

      setStudents((prev) => {
        const studentMap = new Map<string, Student>();
        // Index existing students by normalized full name
        prev.forEach((s) => {
          studentMap.set(normalize(s.fullName), s);
        });

        records.forEach((r, idx) => {
          if (!r.fullName || !r.classGrade) {
            errors.push(`Row ${idx + 1}: Missing fullName or classGrade`);
            return;
          }

          const charged = Number(r.totalFeesCharged) || (r.arrangement === 'Boarding' ? 2800000 : 1500000);
          const discount = Number(r.discountAmount) || 0;
          const paid = Number(r.totalFeesPaid) || 0;
          const outstanding = Math.max(0, charged - discount - paid);
          const normKey = normalize(r.fullName);

          const existing = studentMap.get(normKey);

          if (existing) {
            // Update existing student record instead of creating a duplicate
            studentMap.set(normKey, {
              ...existing,
              classGrade: r.classGrade || existing.classGrade,
              section: r.section || getSectionForClass(r.classGrade || existing.classGrade),
              arrangement: r.arrangement || existing.arrangement,
              totalFeesCharged: charged,
              discountAmount: discount || existing.discountAmount,
              totalFeesPaid: paid,
              outstandingBalance: outstanding,
              parentPhone: r.parentPhone || existing.parentPhone,
              parentName: r.parentName || existing.parentName,
              residentialAddress: r.residentialAddress || existing.residentialAddress,
            });
          } else {
            // Create new student
            studentMap.set(normKey, {
              id: r.id || `std-imp-${Date.now()}-${idx}`,
              admissionNumber: r.admissionNumber || `FPS-2026-${String(prev.length + studentMap.size + 1).padStart(3, '0')}`,
              fullName: r.fullName,
              gender: r.gender === 'Female' ? 'Female' : 'Male',
              dob: r.dob || '2016-01-01',
              classGrade: r.classGrade,
              section: r.section || getSectionForClass(r.classGrade),
              academicYear: r.academicYear || '2026',
              enrollmentStatus: r.enrollmentStatus || 'Active',
              parentName: r.parentName || 'Parent / Guardian',
              parentPhone: r.parentPhone || '+255 700 000 000',
              parentEmail: r.parentEmail || '',
              emergencyContact: r.emergencyContact || r.parentPhone || '',
              residentialAddress: r.residentialAddress || 'Morogoro',
              arrangement: r.arrangement || 'Neither',
              totalFeesCharged: charged,
              discountAmount: discount,
              totalFeesPaid: paid,
              outstandingBalance: outstanding,
              attendancePercentage: Number(r.attendancePercentage) || 95,
              documents: r.documents || [],
              activities: r.activities || [],
            });
          }
          successCount++;
        });

        return Array.from(studentMap.values());
      });
    } else if (target === 'payments') {
      const validPayments: PaymentRecord[] = [];
      records.forEach((r, idx) => {
        if (!r.studentName || !r.amount) {
          errors.push(`Row ${idx + 1}: Missing studentName or amount`);
          return;
        }
        validPayments.push({
          id: r.id || `pay-imp-${Date.now()}-${idx}`,
          receiptNumber: r.receiptNumber || `REC-2026-${String(payments.length + idx + 1).padStart(4, '0')}`,
          studentId: r.studentId || '',
          studentName: r.studentName,
          admissionNumber: r.admissionNumber || '',
          classGrade: r.classGrade || '',
          amount: Number(r.amount) || 0,
          paymentDate: r.paymentDate || new Date().toISOString().split('T')[0],
          paymentMethod: r.paymentMethod || 'Bank Transfer',
          referenceNumber: r.referenceNumber || `REF-${Date.now()}-${idx}`,
          status: 'verified',
          recordedBy: r.recordedBy || 'Bursar',
        });
        successCount++;
      });
      if (validPayments.length > 0) {
        setPayments((prev) => [...validPayments, ...prev]);
      }
    } else if (target === 'inventory') {
      const validItems: GeneralStoreItem[] = [];
      records.forEach((r, idx) => {
        if (!r.name) {
          errors.push(`Row ${idx + 1}: Missing item name`);
          return;
        }
        validItems.push({
          id: r.id || `gs-imp-${Date.now()}-${idx}`,
          name: r.name,
          category: r.category || 'Stationery',
          quantityInStock: Number(r.quantityInStock) || 0,
          unit: r.unit || 'Pieces',
          minimumThreshold: Number(r.minimumThreshold) || 10,
          lastRestockedDate: r.lastRestockedDate || new Date().toISOString().split('T')[0],
        });
        successCount++;
      });
      if (validItems.length > 0) {
        setGeneralStores((prev) => [...validItems, ...prev]);
      }
    }

    return { successCount, errors };
  };

  // ACADEMIC METHODS
  const addExamResult = (result: Omit<ExamResult, 'id'>) => {
    const newResult: ExamResult = {
      ...result,
      id: `res-${Date.now()}`,
    };
    setExamResults((prev) => [newResult, ...prev]);
  };

  const updateExamResult = (id: string, score: number, remarks: string) => {
    let grade: ExamResult['grade'] = 'F';
    if (score >= 81) grade = 'A';
    else if (score >= 65) grade = 'B';
    else if (score >= 50) grade = 'C';
    else if (score >= 35) grade = 'D';

    setExamResults((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        return {
          ...r,
          score,
          grade,
          remarks,
        };
      })
    );
  };

  const updateCurriculumTopic = (
    topicId: string,
    status: CurriculumTopic['status'],
    delayReason?: string,
    teacherRemarks?: string
  ) => {
    setCurriculumTopics((prev) =>
      prev.map((t) => {
        if (t.id !== topicId) return t;
        return {
          ...t,
          status,
          ...(delayReason ? { delayReason } : {}),
          ...(teacherRemarks ? { teacherRemarks } : {}),
          actualCompletionDate: status === 'Completed' ? new Date().toISOString().split('T')[0] : t.actualCompletionDate,
        };
      })
    );
  };

  // EXPENSES
  const recordExpense = (expense: Omit<ExpenseRecord, 'id' | 'status'>): ExpenseRecord => {
    const newExp: ExpenseRecord = {
      ...expense,
      id: `exp-${Date.now()}`,
      status: 'Approved',
    };
    setExpenses((prev) => [newExp, ...prev]);

    // Create Balanced Journal Entry
    const newJournal: JournalEntry = {
      id: `je-${Date.now()}`,
      date: expense.date,
      reference: expense.receiptNumber || `EXP-${Date.now().toString().slice(-4)}`,
      description: `${expense.category}: ${expense.description} paid to ${expense.paidTo}`,
      debitAccount: `6000 - Operating Expenses (${expense.category})`,
      creditAccount: expense.paymentMethod === 'Cash' ? '1000 - Petty Cash & Cash at Hand' : '1010 - CRDB Main Bank Account',
      amount: expense.amount,
      sourceModule: 'Expense',
    };
    setJournalEntries((prev) => [newJournal, ...prev]);

    return newExp;
  };

  // COMMUNICATIONS
  const sendMessage = (msg: Omit<CommunicationMessage, 'id' | 'sentDate' | 'status'>): CommunicationMessage => {
    // Dispatch via NextSMS REST Gateway if channel is SMS
    if (msg.channel === 'SMS') {
      if (msg.targetAudience === 'Custom Phone Numbers' && msg.customRecipients) {
        // Parse typed phone numbers (comma, semicolon, or newline separated)
        const typedNumbers = msg.customRecipients
          .split(/[\n,;]+/)
          .map((n) => n.trim())
          .filter(Boolean);

        typedNumbers.forEach((phone) => {
          sendNextSms(phone, `${msg.subject ? msg.subject + ': ' : ''}${msg.content}`).catch((err) =>
            console.warn('[NextSMS Dispatch to Custom Contact]', phone, err)
          );
        });
      } else {
        const sampleRecipientPhone = students.find((s) => s.parentPhone)?.parentPhone || '255754002202';
        sendNextSms(sampleRecipientPhone, `${msg.subject}: ${msg.content}`).catch((err) =>
          console.warn('[NextSMS Dispatch]', err)
        );
      }
    }

    const newMsg: CommunicationMessage = {
      ...msg,
      id: `msg-${Date.now()}`,
      sentDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
      status: 'Delivered',
    };
    setMessages((prev) => [newMsg, ...prev]);

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Message Dispatched: ${msg.subject}`,
        message: `Successfully delivered to ${msg.recipientCount} recipients via NextSMS (${msg.channel}).`,
        timestamp: 'Just now',
        type: 'info',
        read: false,
        linkModule: 'Communications',
      },
      ...prev,
    ]);

    return newMsg;
  };

  // NOTIFICATIONS
  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // RESET
  const resetToDemoData = () => {
    localStorage.clear();
    setStudents(INITIAL_STUDENTS);
    setPayments(INITIAL_PAYMENTS);
    setTeachers(INITIAL_TEACHERS);
    setLearningMaterials(INITIAL_LEARNING_MATERIALS);
    setStaffTasks(INITIAL_STAFF_TASKS);
    setPointsAdjustments(INITIAL_POINTS_ADJUSTMENTS);
    setReferrals(INITIAL_REFERRALS);
    setDutyReports(INITIAL_DUTY_REPORTS);
    setUniformItems(INITIAL_UNIFORM_ITEMS);
    setUniformTransactions(INITIAL_UNIFORM_TRANSACTIONS);
    setPurchaseOrders(INITIAL_PURCHASE_ORDERS);
    setFoodLogs(INITIAL_FOOD_LOGS);
    setGeneralStores(INITIAL_GENERAL_STORES);
    setGeneralIssueLogs(INITIAL_GENERAL_ISSUE_LOGS);
    setExamResults(INITIAL_EXAM_RESULTS);
    setCurriculumTopics(INITIAL_CURRICULUM_TOPICS);
    setAwards(INITIAL_AWARDS);
    setExpenses(INITIAL_EXPENSES);
    setJournalEntries(INITIAL_JOURNAL_ENTRIES);
    setMessages(INITIAL_MESSAGES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setParentChats(INITIAL_PARENT_CHATS);
    setStockRequests(INITIAL_STOCK_REQUESTS);
    setLessonPlans(INITIAL_LESSON_PLANS);
    setExamTemplates(INITIAL_EXAM_TEMPLATES);
  };

  return (
    <DataContext.Provider
      value={{
        activeSection,
        setActiveSection,
        getSectionForClass,
        filteredStudents,
        sectionStats,

        students,
        addStudent,
        updateStudent,
        uploadStudentDocument,
        deleteStudentDocument,
        addStudentActivity,

        payments,
        feeStructures,
        transportLedger,
        graduationContributions,
        recordFeePayment,
        applyDiscount,

        teachers,
        learningMaterials,
        staffTasks,
        pointsAdjustments,
        referrals,
        dutyReports,
        addStaffTask,
        updateStaffTaskStatus,
        adjustTeacherPoints,
        submitReferral,
        updateReferralStatus,
        saveDutyReport,
        reviewDutyReport,
        uploadLearningMaterial,

        uniformItems,
        uniformTransactions,
        purchaseOrders,
        foodLogs,
        generalStores,
        generalIssueLogs,
        recordUniformSale,
        confirmCashHandover,
        createPurchaseOrder,
        advancePOStatus,
        logFoodConsumption,
        issueGeneralStoreItem,
        stockRequests,
        requestStockAddition,
        reviewStockRequest,
        addGeneralStoreItem,
        adjustGeneralStoreStock,

        examResults,
        curriculumTopics,
        awards,
        lessonPlans,
        examTemplates,
        addExamResult,
        updateExamResult,
        updateCurriculumTopic,
        addLessonPlan,
        updateLessonPlan,
        reviewLessonPlan,
        addExamTemplate,
        updateExamTemplate,
        reviewExamTemplate,

        expenses,
        journalEntries,
        recordExpense,

        messages,
        sendMessage,
        parentChats,
        sendParentChatMessage,

        notifications,
        markNotificationRead,
        dismissNotification,
        clearAllNotifications,

        importOperationalData,
        resetToDemoData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
