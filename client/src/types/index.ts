// User Roles
export type UserRole =
  | 'system_admin'
  | 'school_admin'
  | 'teacher'
  | 'class_teacher'
  | 'academic_officer'
  | 'head_teacher'
  | 'finance_officer'
  | 'procurement_officer'
  | 'storekeeper'
  | 'parent';

// School Sections / Divisions
export type SchoolSection = 'pre_primary' | 'primary' | 'secondary' | 'all';

export interface User {
  id: string;
  name: string;
  email: string;
  roles: UserRole[];
  avatar?: string;
  phone?: string;
  assignedClass?: string; // e.g. "Grade 4 Blue", "Baby Class Stars", "Form 2 West"
  subjects?: string[];
  assignedSection?: SchoolSection;
}

// Student Models
export type Gender = 'Male' | 'Female';
export type EnrollmentStatus = 'Active' | 'Transferred' | 'Graduated' | 'Suspended' | 'Withdrawn';
export type TransportStatus = 'Transport' | 'Boarding' | 'Neither';

export interface GuardianContact {
  id: string;
  name: string;
  relationship: 'Father' | 'Mother' | 'Guardian' | 'Sponsor';
  phone: string;
  email?: string;
  nationalId?: string;
  isPrimary: boolean;
  canPickup: boolean;
  emergencyContact: boolean;
}

export interface StudentAdmissionApplication {
  id: string;
  applicantName: string;
  gender: Gender;
  dob: string;
  targetDivision: SchoolSection;
  targetClass: string;
  academicYear: string;
  guardians: GuardianContact[];
  previousSchool?: string;
  transferReason?: string;
  status: 'Submitted' | 'Under Review' | 'Approved' | 'Rejected';
  submissionDate: string;
  reviewedBy?: string;
  reviewDate?: string;
  approvalRemarks?: string;
  documents: StudentDocument[];
}

export interface StudentDocument {
  id: string;
  title: string;
  type: 'birth_certificate' | 'admission_form' | 'medical_report' | 'other';
  fileName: string;
  uploadDate: string;
  verified: boolean;
  fileSize: string;
}

export interface ExamResult {
  id: string;
  examName: string;
  term: string;
  year: number;
  subject: string;
  score: number;
  maxScore: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  remarks: string;
  teacherName: string;
}

export interface StudentActivity {
  id: string;
  title: string;
  date: string;
  category: 'Sports' | 'Clubs' | 'Arts' | 'Competition' | 'Field Trip';
  description: string;
  teacherRemarks?: string;
  photoUrl?: string;
  consentObtained: boolean;
}

export interface Student {
  id: string;
  admissionNumber: string;
  fullName: string;
  gender: Gender;
  dob: string;
  classGrade: string; // e.g. "Grade 4 Blue"
  section?: SchoolSection; // 'pre_primary' | 'primary' | 'secondary'
  academicYear: string;
  enrollmentStatus: EnrollmentStatus;
  
  // Parent / Guardian
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  emergencyContact: string;
  residentialAddress: string;
  guardians?: GuardianContact[];

  // Transfer & Prior History
  previousSchool?: string;
  transferReason?: string;
  withdrawalReason?: string;
  withdrawalApprovedBy?: string;
  withdrawalDate?: string;

  // Transport & Boarding
  arrangement: TransportStatus;
  transportRoute?: string;
  busNumber?: string;
  transportFee?: number;
  dormitoryName?: string;
  bedNumber?: string;
  matronContact?: string;
  boardingFee?: number;

  // Finance Summary
  totalFeesCharged: number;
  discountAmount: number;
  discountReason?: string;
  discountApprovedBy?: string;
  totalFeesPaid: number;
  outstandingBalance: number;

  // Installments tracking
  installmentsPaid?: {
    term1Jan: number;
    term2Apr: number;
    term3Jul: number;
    term4Sep: number;
  };
  graduationContribution?: number;

  // Documents & Activities
  documents: StudentDocument[];
  activities: StudentActivity[];
  academicStrengths?: string;
  areasNeedingImprovement?: string;
  attendancePercentage: number;
}

// Fee Structures & Specialized Ledgers
export interface FeeStructureItem {
  id: string;
  category: string;
  classes: string;
  section: SchoolSection;
  tuition: number;
  food: number;
  booksStationery: number;
  uniform: number;
  diaryAndReport: number;
  transportOrRemedial?: number;
  totalFee: number;
  installments: {
    installment1: number; // Dec/Jan
    installment2: number; // April/May
    installment3: number; // July/Aug
    installment4: number; // Sept/Oct
  };
  notes?: string;
}

export interface TransportLedgerRecord {
  id: string;
  studentName: string;
  monthlyAmount: number;
  monthlyPayments: { [month: string]: number };
  totalPaid: number;
  routeLocation: string;
}

export interface GraduationContributionRecord {
  id: string;
  studentName: string;
  amount: number;
  targetClass: string;
  status: 'Paid' | 'Pledged';
}

// Fee & Payment Models
export interface PaymentRecord {
  id: string;
  receiptNumber: string;
  studentId: string;
  studentName: string;
  admissionNumber: string;
  classGrade: string;
  amount: number;
  paymentDate: string;
  paymentMethod: 'Cash' | 'Bank Transfer' | 'M-Pesa' | 'Cheque';
  referenceNumber: string;
  status: 'verified' | 'pending_verification' | 'rejected' | 'reversed';
  recordedBy: string;
  reversalReason?: string;
  reversedBy?: string;
  reversalDate?: string;
  notes?: string;
  evidenceFileName?: string;
}

// Payment Reversal and Reconciliation Models
export interface PaymentReversalRequest {
  id: string;
  paymentId: string;
  receiptNumber: string;
  studentName: string;
  amount: number;
  requestedBy: string;
  requestDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  decisionBy?: string;
  decisionDate?: string;
}

export interface BankReconciliationRecord {
  id: string;
  statementDate: string;
  bankAccount: string;
  transactionRef: string;
  statementAmount: number;
  matchedPaymentId?: string;
  reconciliationStatus: 'Matched' | 'Unallocated' | 'Discrepancy';
  investigationNotes?: string;
}

// Teacher & Staff Models
export interface Teacher {
  id: string;
  fullName: string;
  employeeNumber: string;
  email: string;
  phone: string;
  qualifications: string[];
  assignedClasses: string[];
  assignedSubjects: string[];
  section?: SchoolSection; // 'pre_primary' | 'primary' | 'secondary'
  additionalRoles: UserRole[];
  currentPoints: number;
  status: 'Active' | 'On Leave';
  avatar?: string;
}

export interface LearningMaterial {
  id: string;
  teacherId: string;
  teacherName: string;
  title: string;
  subject: string;
  classGrade: string;
  topic: string;
  fileType: 'pdf' | 'doc' | 'image' | 'worksheet';
  fileName: string;
  fileSize: string;
  uploadDate: string;
  downloadCount: number;
}

export interface StaffTask {
  id: string;
  title: string;
  description: string;
  assignedToTeacherId: string;
  assignedToTeacherName: string;
  assignedBy: string;
  priority: 'High' | 'Medium' | 'Low';
  deadline: string;
  status: 'Pending' | 'In Progress' | 'Submitted' | 'Approved' | 'Rejected';
  evidenceFileName?: string;
  evidenceNotes?: string;
  supervisorComments?: string;
}

export interface StaffPointsAdjustment {
  id: string;
  teacherId: string;
  teacherName: string;
  points: number; // positive for award, negative for deduction
  reason: string;
  adjustedBy: string;
  date: string;
  category: 'Attendance' | 'Curriculum Delivery' | 'Extracurricular' | 'Conduct' | 'Student Referral';
}

export interface StudentReferral {
  id: string;
  referringTeacherId: string;
  referringTeacherName: string;
  studentName: string;
  parentName: string;
  parentPhone: string;
  appliedClass: string;
  dateReferred: string;
  status: 'Submitted' | 'Verified' | 'Enrolled' | 'Rejected';
  evidenceNotes?: string;
  pointsAwarded: number;
  verifiedBy?: string;
  decisionDate?: string;
}

export interface DailyDutyReport {
  id: string;
  date: string;
  teacherId: string;
  teacherName: string;
  assemblyStatus: 'Smooth' | 'Minor Issues' | 'Delayed' | 'Rained Out';
  assemblyNotes: string;
  lessonsConductedPlanned: boolean;
  lessonsNotes: string;
  studentAttendancePresent: number;
  studentAttendanceTotal: number;
  teachersAbsent: string[];
  mealsQuality: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  mealsNotes: string;
  itemsReceivedOrPurchased: string;
  eventsOrActivities: string;
  incidentsOrConcerns: string;
  actionsTaken: string;
  mattersForFollowUp: string;
  overallSummary: string;
  photoEvidenceUrl?: string;
  status: 'Draft' | 'Submitted' | 'Reviewed';
  reviewedBy?: string;
  reviewComments?: string;
}

// Procurement & Stock Models
export interface UniformItem {
  id: string;
  category: 'Shirt' | 'Skirt' | 'Trousers' | 'Shorts' | 'Tie' | 'Regular Socks' | 'Primary Socks' | 'Sports Attire' | 'Sweater';
  name: string;
  size: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'Universal';
  quantityInStock: number;
  unit: string;
  purchaseCost: number;
  sellingPrice: number;
  supplier: string;
  reorderThreshold: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export interface UniformTransaction {
  id: string;
  receiptNumber: string;
  itemId: string;
  itemName: string;
  size: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  recipientType: 'Student' | 'Staff' | 'Parent';
  recipientName: string;
  studentAdmissionNo?: string;
  transactionDate: string;
  paymentMethod: 'Cash' | 'Bank/M-Pesa' | 'Invoiced to Fees';
  paymentStatus: 'Paid' | 'Pending Cash Handover' | 'Invoiced';
  issuedBy: string;
  cashHandedOverTo?: string;
  cashHandoverConfirmed: boolean;
}

export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  requisitionId?: string;
  requestedBy: string;
  department?: string;
  justification?: string;
  supplierName: string;
  orderDate: string;
  expectedDeliveryDate: string;
  items: {
    description: string;
    quantityRequested: number;
    quantityReceived?: number;
    quantityDamaged?: number;
    unitPrice: number;
    total: number;
  }[];
  totalAmount: number;
  status: 'Requisition' | 'Requested' | 'Approved' | 'Ordered' | 'Received' | 'Verified' | 'Payment Recorded';
  approvedBy?: string;
  verifiedBy?: string;
  deliveryNotes?: string;
  invoiceNumber?: string;
  paymentReference?: string;
  notes?: string;
}

// Inventory Movement Models
export type StockMovementType = 'DELIVERY_IN' | 'INTERNAL_ISSUE' | 'UNIFORM_SALE' | 'CUSTOMER_RETURN' | 'DAMAGED_LOSS' | 'PHYSICAL_ADJUSTMENT';

export interface StockMovementRecord {
  id: string;
  itemCategory: 'Uniform' | 'Food' | 'General Store';
  itemId: string;
  itemName: string;
  movementType: StockMovementType;
  quantityChanged: number;
  resultingBalance: number;
  referenceDocument: string;
  recordedBy: string;
  authorizedBy?: string;
  date: string;
  remarks?: string;
}

// Cash Handover Models
export interface CashHandoverVoucher {
  id: string;
  voucherNumber: string;
  date: string;
  storekeeperId: string;
  storekeeperName: string;
  totalUniformCashCollected: number;
  physicalCashCounted: number;
  discrepancyAmount: number;
  status: 'Pending Verification' | 'Confirmed & Deposited' | 'Discrepancy Escalated';
  verifiedByBursarId?: string;
  verifiedByBursarName?: string;
  verificationDate?: string;
  escalationNotes?: string;
}

export interface FoodDailyLog {
  id: string;
  date: string;
  itemName: string;
  unit: string;
  openingStock: number;
  receivedToday: number;
  issuedToday: number;
  spoiledWasted: number;
  closingStock: number;
  supplier?: string;
  notes?: string;
  recordedBy: string;
}

export interface GeneralStoreItem {
  id: string;
  name: string;
  category: 'Stationery' | 'Teaching Materials' | 'Cleaning Supplies' | 'Maintenance' | 'First Aid';
  quantityInStock: number;
  unit: string;
  minimumThreshold: number;
  lastRestockedDate: string;
}

export interface GeneralStoreIssueLog {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  issuedTo: string;
  purpose: string;
  date: string;
  authorizedBy: string;
}

// Academic Models
export interface CurriculumTopic {
  id: string;
  classGrade: string;
  subject: string;
  term: string;
  topicTitle: string;
  plannedCompletionDate: string;
  actualCompletionDate?: string;
  status: 'Planned' | 'In Progress' | 'Completed' | 'Delayed';
  delayReason?: string;
  teacherRemarks?: string;
  teacherName: string;
}

export interface AcademicAward {
  id: string;
  academicYear: string;
  category: 'Best Overall' | 'Best in Subject' | 'Best in Grade' | 'Inter-School Winner';
  studentId: string;
  studentName: string;
  classGrade: string;
  subject?: string;
  averageScore: number;
  awardTitle: string;
  calculationMethodNotes: string;
}

// Financial & Accounting Models
export interface ExpenseRecord {
  id: string;
  date: string;
  category: 'Food Supplies' | 'Utilities' | 'Maintenance' | 'Staff Salaries' | 'Transport Fuel' | 'Teaching Materials' | 'Administrative';
  description: string;
  amount: number;
  paidTo: string;
  paymentMethod: 'Bank Transfer' | 'M-Pesa' | 'Cash' | 'Cheque';
  approvedBy: string;
  status: 'Approved' | 'Pending Approval';
  linkedPurchaseOrderId?: string;
  receiptNumber?: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  reference: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  sourceModule: 'Fees' | 'Procurement' | 'Expense' | 'Uniform Sales' | 'General';
}

// Communications
export interface CommunicationMessage {
  id: string;
  subject: string;
  content: string;
  channel: 'SMS' | 'Email' | 'In-App Notice';
  targetAudience: 'All Parents' | 'Class Specific' | 'All Staff' | 'Transport Parents' | 'Fee Defaulters' | 'Custom Phone Numbers';
  targetClass?: string;
  customRecipients?: string; // Comma or newline separated phone numbers / contacts
  recipientCount: number;
  sentDate: string;
  senderName: string;
  status: 'Sent' | 'Delivered' | 'Failed';
  templateName?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  read: boolean;
  linkModule?: string;
}

// Parent Chat & Guardian Communications
export interface ParentChatMessage {
  id: string;
  studentId: string;
  senderId: string;
  senderName: string;
  senderRole: 'School Admin' | 'Class Teacher' | 'Academic Officer' | 'Finance Officer' | 'Parent';
  message: string;
  timestamp: string;
  isFromSchool: boolean;
  status: 'sent' | 'delivered' | 'read';
  attachmentName?: string;
  attachmentUrl?: string;
}

export interface ParentGuardianDetails {
  primaryName: string;
  primaryRelationship: 'Father' | 'Mother' | 'Guardian' | 'Sponsor';
  primaryPhone: string;
  primaryEmail?: string;
  primaryOccupation?: string;
  secondaryName?: string;
  secondaryRelationship?: 'Father' | 'Mother' | 'Guardian' | 'Other';
  secondaryPhone?: string;
  secondaryEmail?: string;
  emergencyContact: string;
  residentialAddress: string;
}

// Store & Inventory Stock Requests & Approvals
export interface StockRequest {
  id: string;
  itemId: string;
  itemName: string;
  category: string;
  requestedQuantity: number;
  unit: string;
  reason: string;
  requestedBy: string;
  requestedByRole: string;
  requestDate: string;
  status: 'Pending Procurement Approval' | 'Approved' | 'Rejected';
  reviewedBy?: string;
  reviewDate?: string;
  reviewNotes?: string;
}

// Lesson Plans & Teaching Aids
export interface TeachingAid {
  id: string;
  title: string;
  type: 'Document' | 'Presentation' | 'Worksheet' | 'Reference Link' | 'Visual Aid';
  urlOrFilename: string;
  description?: string;
}

export interface LessonPlan {
  id: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  classGrade: string;
  term: string;
  weekNumber: number;
  topic: string;
  subTopic?: string;
  durationMinutes: number;
  competencies: string;
  learningObjectives: string;
  teachingActivities: string;
  assessmentMethods: string;
  teachingAids: TeachingAid[];
  status: 'Draft' | 'Submitted' | 'Approved' | 'Requires Revision';
  submissionDate: string;
  reviewedBy?: string;
  reviewDate?: string;
  reviewRemarks?: string;
}

// Examination Management & Templates
export interface ExamSectionTemplate {
  sectionId: 'section_1' | 'section_2' | 'section_3' | 'coursework';
  title: string;
  instructions: string;
  maxMarks: number;
  questionCount?: number;
}

export interface ExaminationTemplate {
  id: string;
  title: string;
  code: string;
  academicYear: string;
  term: string;
  applicableSection: SchoolSection;
  applicableClasses: string[];
  applicableSubjects: string[];
  totalMarks: number;
  sections: ExamSectionTemplate[];
  status: 'Draft' | 'Pending Review' | 'Approved' | 'Archived';
  createdBy: string;
  createdDate: string;
  reviewedBy?: string;
  reviewDate?: string;
  reviewNotes?: string;
}

// Student Attendance & Welfare Operations
export interface StudentDailyAttendance {
  id: string;
  studentId: string;
  studentName: string;
  classGrade: string;
  date: string;
  status: 'Present' | 'Late' | 'Excused' | 'Unexcused';
  arrivalTime?: string;
  excuseReason?: string;
  guardianNotified: boolean;
  recordedByTeacherId: string;
}

export interface DormitoryAttendanceRecord {
  id: string;
  dormitoryName: string;
  date: string;
  session: 'Evening Roll Call' | 'Morning Inspection';
  presentStudentIds: string[];
  absentStudentIds: string[];
  matronId: string;
  remarks?: string;
}

export interface MedicalIncident {
  id: string;
  studentId: string;
  studentName: string;
  classGrade: string;
  date: string;
  time: string;
  symptoms: string;
  actionTaken: string;
  temperature?: string;
  medicationAdministered?: string;
  guardianContacted: boolean;
  recordedBy: string;
}

export interface MarksSubmissionVerification {
  id: string;
  subject: string;
  classGrade: string;
  term: string;
  academicYear: string;
  submittedByTeacherId: string;
  submittedByTeacherName: string;
  submissionDate: string;
  status: 'Draft' | 'Submitted' | 'Verified' | 'Approved for Publication';
  verifiedByAcademicOfficer?: string;
  verificationDate?: string;
  approvedByPrincipal?: string;
  approvalDate?: string;
  correctionRequests?: {
    id: string;
    studentId: string;
    studentName: string;
    originalScore: number;
    requestedScore: number;
    reason: string;
    requestedBy: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    approvedBy?: string;
  }[];
}


