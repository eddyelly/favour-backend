import type {
  User,
  Student,
  FeeStructureItem,
  TransportLedgerRecord,
  GraduationContributionRecord,
  PaymentRecord,
  Teacher,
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
  LearningMaterial,
  ParentChatMessage,
  StockRequest,
  LessonPlan,
  ExaminationTemplate,
  StudentAdmissionApplication,
  StudentDailyAttendance,
  MedicalIncident,
} from '../types/index.ts';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-1',
    name: 'David Kimani',
    email: 'admin@favourschools.sc.tz',
    roles: ['system_admin'],
    phone: '+255 754 001 101',
  },
  {
    id: 'usr-2',
    name: 'Dr. Grace Mrema',
    email: 'principal@favourschools.sc.tz',
    roles: ['school_admin'],
    phone: '+255 754 002 202',
  },
  {
    id: 'usr-3',
    name: 'Sarah Mwangi',
    email: 'sarah.mwangi@favourschools.sc.tz',
    roles: ['teacher', 'class_teacher'],
    phone: '+255 754 003 303',
    assignedClass: 'Grade 4 Blue',
    subjects: ['English Language', 'Social Studies'],
    assignedSection: 'primary',
  },
  {
    id: 'usr-4',
    name: 'James Otieno',
    email: 'james.otieno@favourschools.sc.tz',
    roles: ['teacher', 'academic_officer'],
    phone: '+255 754 004 404',
    assignedClass: 'Form 4 Science',
    subjects: ['Mathematics', 'Physics', 'Chemistry'],
    assignedSection: 'secondary',
  },
  {
    id: 'usr-5',
    name: 'Sr. Mary Chale',
    email: 'headteacher@favourschools.sc.tz',
    roles: ['head_teacher'],
    phone: '+255 754 005 505',
  },
  {
    id: 'usr-6',
    name: 'Aloyce Temba',
    email: 'finance@favourschools.sc.tz',
    roles: ['finance_officer'],
    phone: '+255 754 006 606',
  },
  {
    id: 'usr-7',
    name: 'Rashid Juma',
    email: 'procurement@favourschools.sc.tz',
    roles: ['procurement_officer'],
    phone: '+255 754 007 707',
  },
  {
    id: 'usr-8',
    name: 'Neema Bakari',
    email: 'stores@favourschools.sc.tz',
    roles: ['storekeeper'],
    phone: '+255 754 008 808',
  },
  {
    id: 'usr-9',
    name: 'Mama Brian Kiprop',
    email: 'parent.kiprop@gmail.com',
    roles: ['parent'],
    phone: '+255 713 889 911',
  },
  {
    id: 'usr-10',
    name: 'Grace Kavishe',
    email: 'grace.kavishe@favourschools.sc.tz',
    roles: ['teacher', 'class_teacher'],
    phone: '+255 784 556 778',
    assignedClass: 'Baby Class Stars',
    subjects: ['Early Literacy', 'Creative Play', 'Numeracy Activities'],
    assignedSection: 'pre_primary',
  },
];

export const INITIAL_STUDENTS: Student[] = [];

export const INITIAL_EXAM_RESULTS: ExamResult[] = [];

export const INITIAL_PAYMENTS: PaymentRecord[] = [];

export const INITIAL_TEACHERS: Teacher[] = [];

export const INITIAL_LEARNING_MATERIALS: LearningMaterial[] = [];

export const INITIAL_STAFF_TASKS: StaffTask[] = [];

export const INITIAL_POINTS_ADJUSTMENTS: StaffPointsAdjustment[] = [];

export const INITIAL_REFERRALS: StudentReferral[] = [];

export const INITIAL_DUTY_REPORTS: DailyDutyReport[] = [];

export const INITIAL_UNIFORM_ITEMS: UniformItem[] = [];

export const INITIAL_UNIFORM_TRANSACTIONS: UniformTransaction[] = [];

export const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [];

export const INITIAL_FOOD_LOGS: FoodDailyLog[] = [];

export const INITIAL_GENERAL_STORES: GeneralStoreItem[] = [];

export const INITIAL_GENERAL_ISSUE_LOGS: GeneralStoreIssueLog[] = [];

export const INITIAL_CURRICULUM_TOPICS: CurriculumTopic[] = [];

export const INITIAL_AWARDS: AcademicAward[] = [];

export const INITIAL_EXPENSES: ExpenseRecord[] = [];

export const INITIAL_JOURNAL_ENTRIES: JournalEntry[] = [];

export const INITIAL_MESSAGES: CommunicationMessage[] = [];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];

export const INITIAL_FEE_STRUCTURES: FeeStructureItem[] = [];

export const INITIAL_TRANSPORT_LEDGER: TransportLedgerRecord[] = [];

export const INITIAL_GRADUATION_CONTRIBUTIONS: GraduationContributionRecord[] = [];

export const INITIAL_PARENT_CHATS: ParentChatMessage[] = [];

export const INITIAL_STOCK_REQUESTS: StockRequest[] = [];

export const INITIAL_LESSON_PLANS: LessonPlan[] = [];

export const INITIAL_EXAM_TEMPLATES: ExaminationTemplate[] = [];

export const INITIAL_ADMISSION_APPLICATIONS: StudentAdmissionApplication[] = [];

export const INITIAL_ATTENDANCE_LOGS: StudentDailyAttendance[] = [];

export const INITIAL_MEDICAL_INCIDENTS: MedicalIncident[] = [];
