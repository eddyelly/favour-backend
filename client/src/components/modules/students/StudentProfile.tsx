import React, { useState } from 'react';
import {
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  CreditCard,
  Award,
  Bus,
  Home as HomeIcon,
  Upload,
  Download,
  Trash2,
  AlertCircle,
  Plus,
  Receipt,
  Edit,
  ArrowLeft,
  Camera,
  ShieldCheck,
  CalendarCheck,
  Wallet,
  Tag,
  Users,
  MessageSquare,
  Send,
  CheckCheck,
  Paperclip,
  X,
} from 'lucide-react';
import { Student, PaymentRecord, StudentDocument } from '../../../types';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../common/Button';
import { FormField } from '../../common/FormField';
import { Badge } from '../../common/Badge';
import { StudentFeeReceiptModal } from './StudentFeeReceiptModal';
import { StudentFormModal } from './StudentFormModal';
import { Modal } from '../../common/Modal';
import { SelectMenu } from '../../common/SelectMenu';
import { DrawerMetric } from '../../common/RecordDetailDrawer';

const studentInitials = (name: string) => {
  const nameParts = name.trim().split(/\s+/).filter(Boolean);
  const first = nameParts[0]?.[0] ?? '';
  const last = nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : '';
  return `${first}${last}`.toUpperCase();
};

interface StudentProfileProps {
  student: Student;
  onBack: () => void;
  onOpenPaymentModal: (studentId: string) => void;
  inDrawer?: boolean;
}

export const StudentProfile: React.FC<StudentProfileProps> = ({
  student,
  onBack,
  onOpenPaymentModal,
  inDrawer = false,
}) => {
  const {
    payments,
    updateStudent,
    uploadStudentDocument,
    deleteStudentDocument,
    addStudentActivity,
    parentChats,
    sendParentChatMessage,
  } = useData();
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'academics' | 'guardians' | 'finance' | 'documents' | 'extracurricular'>('overview');
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUploadDocOpen, setIsUploadDocOpen] = useState(false);
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);

  // Parent & Guardian Chat State
  const [chatMessageText, setChatMessageText] = useState('');
  const [chatAttachmentName, setChatAttachmentName] = useState('');
  const [simulateParentMode, setSimulateParentMode] = useState(false);
  const [isEditGuardianOpen, setIsEditGuardianOpen] = useState(false);
  const [guardianForm, setGuardianForm] = useState({
    parentName: student.parentName,
    parentPhone: student.parentPhone,
    parentEmail: student.parentEmail,
    emergencyContact: student.emergencyContact,
    residentialAddress: student.residentialAddress,
  });

  const studentChats = parentChats.filter((c) => c.studentId === student.id);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessageText.trim() && !chatAttachmentName) return;

    if (simulateParentMode) {
      sendParentChatMessage(
        student.id,
        chatMessageText.trim() || 'Sent an attachment',
        student.parentName || 'Parent / Guardian',
        'Parent',
        false,
        chatAttachmentName || undefined
      );
    } else {
      const senderRole =
        currentUser.roles.includes('class_teacher')
          ? 'Class Teacher'
          : currentUser.roles.includes('school_admin')
          ? 'School Admin'
          : currentUser.roles.includes('academic_officer')
          ? 'Academic Officer'
          : currentUser.roles.includes('finance_officer')
          ? 'Finance Officer'
          : 'School Admin';

      sendParentChatMessage(
        student.id,
        chatMessageText.trim() || 'Sent an attachment',
        currentUser.name || 'School Staff',
        senderRole as any,
        true,
        chatAttachmentName || undefined
      );
    }
    setChatMessageText('');
    setChatAttachmentName('');
  };

  const handleSaveGuardian = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudent(student.id, {
      parentName: guardianForm.parentName,
      parentPhone: guardianForm.parentPhone,
      parentEmail: guardianForm.parentEmail,
      emergencyContact: guardianForm.emergencyContact,
      residentialAddress: guardianForm.residentialAddress,
    });
    setIsEditGuardianOpen(false);
  };

  // New Doc Form
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState<StudentDocument['type']>('birth_certificate');
  const [docFileName, setDocFileName] = useState('');
  const [docFileSize, setDocFileSize] = useState('1.4 MB');

  // New Activity Form
  const [actTitle, setActTitle] = useState('');
  const [actCategory, setActCategory] = useState<'Sports' | 'Clubs' | 'Arts' | 'Competition' | 'Field Trip'>('Sports');
  const [actDesc, setActDesc] = useState('');
  const [actRemarks, setActRemarks] = useState('');

  const studentPayments = payments.filter((p) => p.studentId === student.id);

  // Check required documents
  const hasBirthCert = student.documents.some((d) => d.type === 'birth_certificate');
  const hasAdmissionForm = student.documents.some((d) => d.type === 'admission_form');
  const sectionDetail = {
    overview: { title: 'Student overview', description: 'Attendance, family contacts and school arrangement.', icon: <User size={16} /> },
    academics: { title: 'Academic progress', description: 'Assessments, results and teacher observations.', icon: <Award size={16} /> },
    guardians: { title: 'Parents and guardians', description: 'Family contacts and direct school messages.', icon: <Users size={16} /> },
    finance: { title: 'Fees and payments', description: 'Billing, collection history and balance status.', icon: <CreditCard size={16} /> },
    documents: { title: 'Student documents', description: 'Verified records and required enrolment files.', icon: <FileText size={16} /> },
    extracurricular: { title: 'Activities', description: 'Achievements, clubs and extracurricular progress.', icon: <Camera size={16} /> },
  }[activeTab];

  const handleUploadDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle || !docFileName) return;
    uploadStudentDocument(student.id, {
      title: docTitle,
      type: docType,
      fileName: docFileName,
      verified: true,
      fileSize: docFileSize,
    });
    setIsUploadDocOpen(false);
    setDocTitle('');
    setDocFileName('');
    setDocFileSize('1.4 MB');
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitle || !actDesc) return;
    addStudentActivity(student.id, {
      title: actTitle,
      date: new Date().toISOString().split('T')[0],
      category: actCategory,
      description: actDesc,
      teacherRemarks: actRemarks || undefined,
      consentObtained: true,
    });
    setIsAddActivityOpen(false);
    setActTitle('');
    setActDesc('');
    setActRemarks('');
  };

  return (
    <div className={`workspace-page animate-fadeIn ${inDrawer ? 'detail-drawer-record flex h-full min-h-0 flex-col gap-5' : ''}`}>
      <div className="student-record-hero">
        <div className="student-record-identity flex min-w-0 items-center gap-3">
          {!inDrawer && <button
            onClick={onBack}
            className="dashboard-action h-10 w-10 justify-center p-0"
            title="Go Back"
          >
            <ArrowLeft size={18} />
          </button>}
          <span className="dashboard-avatar h-11 w-11 shrink-0 text-sm">{studentInitials(student.fullName)}</span>
          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <h1 className="truncate whitespace-nowrap text-[22px] font-semibold tracking-[-0.03em] text-[#25232e]">{student.fullName}</h1>
              <span className="dashboard-status">{student.enrollmentStatus}</span>
            </div>
          </div>
        </div>

        <div className="student-record-actions flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<Edit size={14} />}
            onClick={() => setIsEditModalOpen(true)}
          >
            Edit
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<CreditCard size={14} />}
            onClick={() => onOpenPaymentModal(student.id)}
          >
            Pay
          </Button>
        </div>
        <div className="student-record-summary">
          <div className="student-record-metadata">
            <span className="student-record-chip font-mono">{student.admissionNumber}</span>
            <span className="student-record-chip">{student.classGrade}</span>
            <span className="student-record-chip">{student.academicYear}</span>
            <span className="student-record-chip">{student.gender}</span>
          </div>
          {(!hasBirthCert || !hasAdmissionForm) && (
            <div className="student-record-warning">
              <div className="flex min-w-0 items-center gap-1.5 text-xs">
                <AlertCircle size={15} className="shrink-0" />
                <span className="font-semibold">Missing:</span>
                <span className="truncate">{[!hasBirthCert && 'Birth Certificate', !hasAdmissionForm && 'Admission Form'].filter(Boolean).join(', ')}</span>
              </div>
              <button
                type="button"
                className="student-record-warning-action"
                onClick={() => { setActiveTab('documents'); setIsUploadDocOpen(true); }}
              >
                <Upload size={13} />
                Upload document
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Missing Documents Alert Banner */}

      {/* Tabs Navigation */}
      <div className="workspace-tabs student-detail-tabs">
        {[
          { id: 'overview', label: 'Overview', icon: <User size={14} /> },
          { id: 'academics', label: 'Academics', icon: <Award size={14} /> },
          { id: 'guardians', label: 'Parents/Guardians', icon: <Users size={14} /> },
          { id: 'finance', label: 'Fees', icon: <CreditCard size={14} /> },
          { id: 'documents', label: 'Documents', icon: <FileText size={14} /> },
          { id: 'extracurricular', label: 'Activities', icon: <Camera size={14} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`workspace-tab flex items-center gap-1.5 ${
              activeTab === tab.id
                ? 'workspace-tab-active'
                : ''
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className={`student-record-tab-content ${inDrawer ? 'min-h-0 flex-1 space-y-5 overflow-y-auto pt-1' : 'mt-5 space-y-5'}`}>
      {/* TAB CONTENT */}
      <div className="student-section-header">
        <span className="student-section-icon">{sectionDetail.icon}</span>
        <div><h2>{sectionDetail.title}</h2><p>{sectionDetail.description}</p></div>
      </div>

      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-3 md:col-span-3 sm:grid-cols-4">
            <DrawerMetric label="Attendance" value={`${student.attendancePercentage}%`} detail="Regular" accent="pink" icon={<CalendarCheck aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  />
            <DrawerMetric label="Total billed" value={`TZS ${student.totalFeesCharged.toLocaleString()}`} detail={student.academicYear} accent="yellow" icon={<FileText aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  />
            <DrawerMetric label="Paid" value={`TZS ${student.totalFeesPaid.toLocaleString()}`} detail="Collections" accent="blue" icon={<Wallet aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  />
            <DrawerMetric label="Balance" value={<span className={student.outstandingBalance > 0 ? 'text-neg' : 'text-pos'}>TZS {student.outstandingBalance.toLocaleString()}</span>} detail={student.outstandingBalance > 0 ? 'Due' : 'Cleared'} accent="lilac" icon={<CreditCard aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  />
          </div>

          {/* Guardian and student support details */}
          <div className="dashboard-surface p-5 md:col-span-2">
            <h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-2.5">
              <User size={16} className="text-[#7568b6]" /> Guardian
            </h3>
            <dl className="student-record-data-list">
              <div className="student-record-data-item">
                <dt>Primary guardian</dt>
                <dd>{student.parentName}</dd>
              </div>
              <div className="student-record-data-item">
                <dt>Phone number</dt>
                <dd><a href={`tel:${student.parentPhone}`} className="student-record-link">
                  <Phone size={14} /> {student.parentPhone}
                </a></dd>
              </div>
              <div className="student-record-data-item">
                <dt>Email address</dt>
                <dd className="flex items-center gap-1.5">
                  <Mail size={14} className="text-[#888692]" /> {student.parentEmail || 'Not recorded'}
                </dd>
              </div>
              <div className="student-record-data-item">
                <dt>Emergency contact</dt>
                <dd>{student.emergencyContact || 'None provided'}</dd>
              </div>
              <div className="student-record-data-item sm:col-span-2">
                <dt>Residential address</dt>
                <dd className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#888692]" /> {student.residentialAddress || 'Not recorded'}
                </dd>
              </div>
            </dl>

            <div className="student-record-remarks">
              <h4>Teacher academic remarks</h4>
              <div>
                {student.academicStrengths && (
                  <div className="student-record-remark">
                    <strong>Strengths</strong><p>{student.academicStrengths}</p>
                  </div>
                )}
                {student.areasNeedingImprovement && (
                  <div className="student-record-remark">
                    <strong>Areas for growth</strong><p>{student.areasNeedingImprovement}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Transport & Boarding Arrangement Card (CONDITIONAL DISPLAY) */}
          <div className="dashboard-surface p-5">
            <h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3">
              {student.arrangement === 'Transport' ? (
                <Bus size={18} className="text-sky-600" />
              ) : student.arrangement === 'Boarding' ? (
                <HomeIcon size={18} className="text-amber-600" />
              ) : (
                <User size={18} className="text-stone-500" />
              )}
              School Arrangement
            </h3>

            {student.arrangement === 'Transport' && (
              <dl className="student-record-data-list student-arrangement-list">
                <div className="student-record-data-item">
                  <dt>Assigned route</dt>
                  <dd className="student-record-data-stack">{student.transportRoute}<span>{student.busNumber}</span></dd>
                </div>
                <div className="student-record-data-item">
                  <dt>Transport term fee</dt>
                  <dd className="font-mono">TZS {student.transportFee?.toLocaleString()}</dd>
                </div>
                <div className="student-arrangement-note">
                  Student is on the morning pickup list and evening drop-off roster.
                </div>
              </dl>
            )}

            {student.arrangement === 'Boarding' && (
              <dl className="student-record-data-list student-arrangement-list">
                <div className="student-record-data-item">
                  <dt>Hostel & cubicle</dt>
                  <dd className="student-record-data-stack">{student.dormitoryName}<span>{student.bedNumber}</span></dd>
                </div>
                <div className="student-record-data-item">
                  <dt>Boarding term fee</dt>
                  <dd className="font-mono">TZS {student.boardingFee?.toLocaleString()}</dd>
                </div>
                {student.matronContact && (
                  <div className="student-arrangement-note">
                    Hostel patron / matron: {student.matronContact}
                  </div>
                )}
              </dl>
            )}

            {student.arrangement === 'Neither' && (
              <div className="text-center py-6 text-stone-500 space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center mx-auto text-stone-400">
                  <User size={24} />
                </div>
                <h4 className="font-bold text-stone-700 text-sm">Day Scholar (Self Transport)</h4>
                <p className="text-xs text-stone-400 max-w-xs mx-auto">
                  Student is brought to and picked from school daily by parent or designated guardian. No hostel or bus arrangements apply.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. ACADEMIC PROGRESS */}
      {activeTab === 'academics' && (
          <section className="dashboard-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#e8e8f2] px-5 py-4">
              <div>
                <h3 className="dashboard-heading">Continuous Assessment &amp; Exam Results</h3>
                <p className="dashboard-meta mt-1">Subject-by-subject assessment scores for {student.academicYear}</p>
              </div>
            </div>

            <div className="overflow-x-hidden">
              <table className="dashboard-table w-full table-fixed border-0 text-left text-xs sm:text-sm">
                <colgroup>
                  <col className="w-[18%]" />
                  <col className="w-[16%]" />
                  <col className="w-[12%]" />
                  <col className="w-[9%]" />
                  <col className="w-[27%]" />
                  <col className="w-[18%]" />
                </colgroup>
                <thead className="workspace-table-head">
                  <tr>
                    <th className="p-3.5">Assessment</th>
                    <th className="p-3.5">Subject</th>
                    <th className="p-3.5 text-center">Score</th>
                    <th className="p-3.5 text-center">Grade</th>
                    <th className="p-3.5">Teacher Remarks</th>
                    <th className="p-3.5">Instructor</th>
                  </tr>
                </thead>
                <tbody className="text-[#45434f]">
                  {/* Results will be displayed */}
                  <tr>
                    <td className="p-3.5 font-medium">Mid-Term Assessment 1</td>
                    <td className="p-3.5 font-semibold text-[#25232e]">Mathematics</td>
                    <td className="p-3.5 text-center font-semibold tabular-nums">94 / 100</td>
                    <td className="p-3.5 text-center">
                      <span className="dashboard-status">A</span>
                    </td>
                    <td className="p-3.5 text-xs text-[#6f6d78]">Outstanding analytical capability</td>
                    <td className="p-3.5 text-xs font-medium text-[#6f6d78]">James Otieno</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium">Mid-Term Assessment 1</td>
                    <td className="p-3.5 font-semibold text-[#25232e]">English Language</td>
                    <td className="p-3.5 text-center font-semibold tabular-nums">88 / 100</td>
                    <td className="p-3.5 text-center">
                      <span className="dashboard-status">A</span>
                    </td>
                    <td className="p-3.5 text-xs text-[#6f6d78]">Very expressive grammar and vocabulary</td>
                    <td className="p-3.5 text-xs font-medium text-[#6f6d78]">Sarah Mwangi</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium">Mid-Term Assessment 1</td>
                    <td className="p-3.5 font-semibold text-[#25232e]">Science &amp; Technology</td>
                    <td className="p-3.5 text-center font-semibold tabular-nums">85 / 100</td>
                    <td className="p-3.5 text-center">
                      <span className="dashboard-status">A</span>
                    </td>
                    <td className="p-3.5 text-xs text-[#6f6d78]">Strong grasp of experimental systems</td>
                    <td className="p-3.5 text-xs font-medium text-[#6f6d78]">James Otieno</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium">Mid-Term Assessment 1</td>
                    <td className="p-3.5 font-semibold text-[#25232e]">Kiswahili</td>
                    <td className="p-3.5 text-center font-semibold tabular-nums">82 / 100</td>
                    <td className="p-3.5 text-center">
                      <span className="dashboard-status">A</span>
                    </td>
                    <td className="p-3.5 text-xs text-[#6f6d78]">Kazi nzuri sana katika sarufi</td>
                    <td className="p-3.5 text-xs font-medium text-[#6f6d78]">Sarah Mwangi</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium">Mid-Term Assessment 1</td>
                    <td className="p-3.5 font-semibold text-[#25232e]">Social Studies</td>
                    <td className="p-3.5 text-center font-semibold tabular-nums">90 / 100</td>
                    <td className="p-3.5 text-center">
                      <span className="dashboard-status">A</span>
                    </td>
                    <td className="p-3.5 text-xs text-[#6f6d78]">Excellent grasp of regional maps</td>
                    <td className="p-3.5 text-xs font-medium text-[#6f6d78]">Sarah Mwangi</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[#e8e8f2] px-5 py-3 text-xs sm:text-sm">
              <span className="dashboard-meta font-semibold">Term 1 assessment aggregate average</span>
              <span className="font-semibold text-[#25232e] tabular-nums">87.8% <span className="text-[#6f6d78]">(Grade A — Distinction)</span></span>
            </div>
          </section>
      )}

      {/* 2b. PARENTS & GUARDIANS TAB */}
      {activeTab === 'guardians' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
          {/* Left Column: Guardian Information Card */}
          <div className="lg:col-span-5 space-y-5">
            <div className="workspace-panel p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-700 flex items-center justify-center font-bold">
                    <Users size={18} />
                  </span>
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm">Parent & Guardian Profile</h3>
                    <p className="text-[11px] text-stone-500">Primary family and emergency contacts</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Edit size={12} />}
                  onClick={() => {
                    setGuardianForm({
                      parentName: student.parentName,
                      parentPhone: student.parentPhone,
                      parentEmail: student.parentEmail,
                      emergencyContact: student.emergencyContact,
                      residentialAddress: student.residentialAddress,
                    });
                    setIsEditGuardianOpen(true);
                  }}
                >
                  Edit
                </Button>
              </div>

              {/* Primary Contact Info */}
              <div className="p-4 rounded-2xl bg-stone-50/70 border border-stone-200/70 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2 py-0.5 rounded">
                    Primary Guardian
                  </span>
                  <span className="text-[11px] font-semibold text-stone-500">Authorized for Pupil</span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-stone-900">{student.parentName || 'Not recorded'}</h4>
                  <p className="text-xs text-stone-500 mt-0.5">Parent / Legal Guardian of {student.fullName}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-stone-200/60 text-xs">
                  <div className="flex items-center gap-2.5 text-stone-700">
                    <Phone size={14} className="text-stone-400 shrink-0" />
                    <span className="font-mono font-medium">{student.parentPhone || '—'}</span>
                  </div>
                  {student.parentEmail && (
                    <div className="flex items-center gap-2.5 text-stone-700">
                      <Mail size={14} className="text-stone-400 shrink-0" />
                      <span className="truncate">{student.parentEmail}</span>
                    </div>
                  )}
                  <div className="flex items-start gap-2.5 text-stone-700">
                    <MapPin size={14} className="text-stone-400 shrink-0 mt-0.5" />
                    <span>{student.residentialAddress || 'Address not recorded'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <a
                    href={`tel:${student.parentPhone}`}
                    className="flex-1 py-1.5 px-2 rounded-xl text-center text-xs font-bold bg-white hover:bg-stone-100 border border-stone-200 text-stone-800 transition-colors shadow-2xs"
                  >
                    Call
                  </a>
                  <a
                    href={`https://wa.me/${(student.parentPhone || '').replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-1.5 px-2 rounded-xl text-center text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-2xs"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block">
                  Emergency Contact
                </span>
                <p className="text-xs font-bold text-stone-900">{student.emergencyContact || 'No emergency contact on file'}</p>
                <p className="text-[11px] text-stone-500">Notified in event of immediate health or welfare alerts.</p>
              </div>

              {/* Secondary Guardian (if present) */}
              {student.guardians && student.guardians.length > 1 && (
                <div className="p-4 rounded-2xl bg-stone-50/70 border border-stone-200/70 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded">
                      Secondary Guardian
                    </span>
                    <span className="text-[10px] font-semibold text-stone-500">{student.guardians[1].relationship}</span>
                  </div>
                  <h5 className="font-bold text-stone-900">{student.guardians[1].name}</h5>
                  <p className="font-mono text-stone-600">{student.guardians[1].phone}</p>
                </div>
              )}

              {/* Transfer & Previous School History */}
              {student.previousSchool && (
                <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/60 space-y-1 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                    Transfer History
                  </span>
                  <p className="font-semibold text-stone-900">From: {student.previousSchool}</p>
                  {student.transferReason && (
                    <p className="text-stone-600 text-[11px]">Reason: {student.transferReason}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Direct School <-> Parent Chat System */}
          <div className="lg:col-span-7 space-y-3">
            <div className="workspace-panel p-5 flex flex-col h-[580px]">
              {/* Chat Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-stone-200">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <span className="dashboard-avatar w-10 h-10 flex items-center justify-center font-bold text-sm">
                      {student.parentName?.charAt(0) || 'P'}
                    </span>
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm">{student.parentName}</h3>
                    <p className="text-[11px] text-stone-500">
                      Parent Portal Chat • Ref: {student.fullName} ({student.admissionNumber})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSimulateParentMode(!simulateParentMode)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      simulateParentMode
                        ? 'bg-purple-700 text-white shadow-xs'
                        : 'bg-stone-100 text-stone-700 hover:text-stone-900 border border-stone-200'
                    }`}
                    title="Toggle to simulate parent writing back"
                  >
                    {simulateParentMode ? 'Replying as Parent' : 'Sending as School Staff'}
                  </button>
                </div>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
                {studentChats.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-400">
                    <MessageSquare size={36} className="text-stone-300 mb-2" />
                    <p className="text-xs font-semibold text-stone-800">No direct messages yet</p>
                    <p className="text-[11px] text-stone-500 mt-1 max-w-xs">
                      Start a direct chat with {student.parentName} regarding attendance, fee schedules, or academic progress.
                    </p>
                  </div>
                ) : (
                  studentChats.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.isFromSchool ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 px-1">
                        <span className="text-[10px] font-bold text-stone-500">
                          {msg.senderName} ({msg.senderRole})
                        </span>
                        <span className="text-[10px] text-stone-400">• {msg.timestamp}</span>
                      </div>
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs shadow-2xs ${
                          msg.isFromSchool
                            ? 'bg-[#161938] text-white rounded-tr-xs'
                            : 'bg-stone-100 text-stone-900 border border-stone-200 rounded-tl-xs'
                        }`}
                      >
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                        {msg.attachmentName && (
                          <div
                            onClick={() => alert(`Opening attachment: ${msg.attachmentName}`)}
                            className={`mt-2 flex items-center gap-2 p-2 rounded-xl text-xs cursor-pointer border ${
                              msg.isFromSchool
                                ? 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                                : 'bg-white border-stone-200 text-stone-800 hover:bg-stone-50'
                            }`}
                          >
                            <Paperclip size={13} className="shrink-0" />
                            <span className="truncate font-mono text-[11px] font-medium">{msg.attachmentName}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5 px-1 text-[9px] text-stone-400">
                        <CheckCheck size={12} className="text-emerald-600" />
                        <span>{msg.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Quick Canned Prompts */}
              <div className="py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-stone-100">
                <span className="text-[10px] font-bold text-stone-400 shrink-0">Quick:</span>
                {[
                  'Term 1 fee reminder balance update.',
                  'Upcoming parent-teacher consultation.',
                  'Commendation on excellent class participation!',
                  'Routine attendance follow-up.',
                ].map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setChatMessageText(promptText)}
                    className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-700 shrink-0 cursor-pointer transition-colors"
                  >
                    {promptText}
                  </button>
                ))}
              </div>

              {/* Attachment Preview if selected */}
              {chatAttachmentName && (
                <div className="flex items-center justify-between p-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <Paperclip size={13} className="text-indigo-600 shrink-0" />
                    <span className="truncate font-mono text-[11px] text-indigo-900 font-semibold">{chatAttachmentName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setChatAttachmentName('')}
                    className="p-1 text-stone-400 hover:text-rose-600 rounded cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}

              {/* Chat Input Bar */}
              <form onSubmit={handleSendMessage} className="pt-2 flex items-center gap-2">
                <label className="p-2.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-600 hover:text-stone-900 cursor-pointer transition-colors" title="Attach PNG, JPG, JPEG, or PDF">
                  <Paperclip size={15} />
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setChatAttachmentName(file.name);
                    }}
                  />
                </label>
                <input
                  type="text"
                  placeholder={
                    simulateParentMode
                      ? `Type message as ${student.parentName}...`
                      : `Type message to ${student.parentName} as School Staff...`
                  }
                  value={chatMessageText}
                  onChange={(e) => setChatMessageText(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-xs focus:outline-none focus:ring-2 focus:ring-[#161938] text-stone-900"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  icon={<Send size={13} />}
                  disabled={!chatMessageText.trim() && !chatAttachmentName}
                >
                  Send
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 3. FEES & PAYMENTS */}
      {activeTab === 'finance' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <DrawerMetric label="Total invoiced" value={`TZS ${student.totalFeesCharged.toLocaleString()}`} accent="yellow" icon={<FileText aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  />
            <DrawerMetric label="Discounts / bursary" value={`TZS ${student.discountAmount.toLocaleString()}`} detail={student.discountReason} accent="lilac" icon={<Tag aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  />
            <DrawerMetric label="Paid to date" value={`TZS ${student.totalFeesPaid.toLocaleString()}`} accent="blue" icon={<Wallet aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  />
            <DrawerMetric label="Balance due" value={<span className={student.outstandingBalance > 0 ? 'text-neg' : 'text-pos'}>TZS {student.outstandingBalance.toLocaleString()}</span>} accent="pink" icon={<CreditCard aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  />
          </div>

          <section className="dashboard-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#e8e8f2] px-5 py-4">
              <h3 className="dashboard-heading">Termly Installment Records</h3>
              <span className="dashboard-meta font-semibold">
                Academic Year {student.academicYear}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-px bg-[#e8e8f2] sm:grid-cols-4">
              <div className="bg-[#f9c8e2] px-4 py-3.5">
                <span className="block text-[11px] font-semibold text-[#25232e]">Term 1 (Dec/Jan)</span>
                <span className="mt-1.5 block font-mono text-sm font-semibold text-[#25232e]">
                  TZS {(student.installmentsPaid?.term1Jan ?? Math.min(student.totalFeesPaid, Math.round(student.totalFeesCharged * 0.35))).toLocaleString()}
                </span>
              </div>
              <div className="bg-[#d9e3fb] px-4 py-3.5">
                <span className="block text-[11px] font-semibold text-[#25232e]">Term 2 (Apr/May)</span>
                <span className="mt-1.5 block font-mono text-sm font-semibold text-[#25232e]">
                  TZS {(student.installmentsPaid?.term2Apr ?? Math.max(0, Math.min(student.totalFeesPaid - Math.round(student.totalFeesCharged * 0.35), Math.round(student.totalFeesCharged * 0.25)))).toLocaleString()}
                </span>
              </div>
              <div className="bg-[#f9e995] px-4 py-3.5">
                <span className="block text-[11px] font-semibold text-[#25232e]">Term 3 (Jul/Aug)</span>
                <span className="mt-1.5 block font-mono text-sm font-semibold text-[#25232e]">
                  TZS {(student.installmentsPaid?.term3Jul ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="bg-[#e5b5f2] px-4 py-3.5">
                <span className="block text-[11px] font-semibold text-[#25232e]">Term 4 (Sep/Oct)</span>
                <span className="mt-1.5 block font-mono text-sm font-semibold text-[#25232e]">
                  TZS {(student.installmentsPaid?.term4Sep ?? 0).toLocaleString()}
                </span>
              </div>
            </div>
            {student.graduationContribution && (
              <div className="flex items-center justify-between border-t border-[#e8e8f2] px-5 py-3 text-xs">
                <span className="font-semibold text-[#25232e]">Graduation contribution</span>
                <span className="font-mono font-semibold text-[#25232e]">
                  TZS {student.graduationContribution.toLocaleString()} (Paid)
                </span>
              </div>
            )}
          </section>

          <section className="dashboard-surface overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-[#e8e8f2] px-5 py-4">
              <div>
                <h3 className="dashboard-heading">Payment Receipts History</h3>
                <p className="dashboard-meta mt-1">Every recorded payment generates an official verified receipt</p>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={<CreditCard size={14} />}
                onClick={() => onOpenPaymentModal(student.id)}
              >
                Record Payment
              </Button>
            </div>

            {studentPayments.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-10 text-center">
                <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#f6f5ff] text-[#7568b6]"><Receipt size={18} /></span>
                <p className="text-sm font-semibold text-[#25232e]">No payment receipts yet</p>
                <p className="mt-1 max-w-sm text-xs text-[#6f6d78]">Record a payment to create the student’s first verified receipt.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="dashboard-table w-full min-w-[680px] border-0 text-left text-xs sm:text-sm">
                  <thead className="workspace-table-head">
                    <tr>
                      <th className="p-3.5">Receipt #</th>
                      <th className="p-3.5">Date</th>
                      <th className="p-3.5">Payment Method</th>
                      <th className="p-3.5">Reference #</th>
                      <th className="p-3.5 text-right">Amount</th>
                      <th className="p-3.5 text-center">Status</th>
                      <th className="p-3.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="text-[#45434f]">
                    {studentPayments.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3.5 font-mono font-semibold text-[#5c4e98]">{p.receiptNumber}</td>
                        <td className="p-3.5 text-[#6f6d78]">{p.paymentDate}</td>
                        <td className="p-3.5 font-medium">{p.paymentMethod}</td>
                        <td className="p-3.5 font-mono text-xs text-[#6f6d78]">{p.referenceNumber}</td>
                        <td className="p-3.5 text-right font-semibold text-[#25232e] tabular-nums">
                          TZS {p.amount.toLocaleString()}
                        </td>
                        <td className="p-3.5 text-center">
                          <Badge variant="success">Verified</Badge>
                        </td>
                        <td className="p-3.5 text-center">
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={<Receipt size={13} />}
                            onClick={() => setSelectedReceipt(p)}
                          >
                            View Receipt
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* 4. DOCUMENTS VAULT */}
      {activeTab === 'documents' && (
        <section className="dashboard-surface overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-[#e8e8f2] px-5 py-4">
              <div>
                <h3 className="dashboard-heading">Verified Student Document Vault</h3>
                <p className="dashboard-meta mt-1">
                  Government RITA birth certificates, signed admission forms, and medical records
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={<Upload size={14} />}
                onClick={() => setIsUploadDocOpen(true)}
              >
                Upload Document
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-px bg-[#e8e8f2] sm:grid-cols-2 lg:grid-cols-3">
              {student.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex min-w-0 flex-col justify-between bg-white px-5 py-4 transition-colors hover:bg-[#fafaff]"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="grid h-9 w-9 place-items-center rounded-full bg-[#f1efff] text-[#5c4e98]">
                        <FileText size={17} />
                      </div>
                      <Badge variant="success">Verified</Badge>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#25232e]">{doc.title}</h4>
                      <p className="mt-1 truncate font-mono text-[11px] text-[#6f6d78]">{doc.fileName}</p>
                      <p className="mt-1.5 text-[10px] text-[#888692]">
                        Uploaded on {doc.uploadDate} • {doc.fileSize}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#e8e8f2] pt-3">
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        alert(`Downloading verified copy of ${doc.fileName}...`);
                      }}
                      className="flex items-center gap-1 text-xs font-semibold text-[#5c4e98] hover:text-[#40336f]"
                    >
                      <Download size={13} /> Download
                    </a>
                    <button
                      onClick={() => {
                        if (confirm(`Remove document "${doc.title}"?`)) {
                          deleteStudentDocument(student.id, doc.id);
                        }
                      }}
                      className="cursor-pointer rounded-md p-1 text-[#888692] transition-colors hover:text-rose-600"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
        </section>
      )}

      {/* 5. ACTIVITIES & GALLERY */}
      {activeTab === 'extracurricular' && (
          <section className="dashboard-surface overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-[#e8e8f2] px-5 py-4">
              <div>
                <h3 className="dashboard-heading">Extracurricular Achievements &amp; Gallery</h3>
                <p className="dashboard-meta mt-1">
                  Approved school trips, sports, science fairs, and club participation
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={14} />}
                onClick={() => setIsAddActivityOpen(true)}
              >
                Add Activity
              </Button>
            </div>

            {student.activities.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-10 text-center">
                <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#f1efff] text-[#5c4e98]"><Camera size={18} /></span>
                <p className="text-sm font-semibold text-[#25232e]">No activities recorded yet</p>
                <p className="mt-1 text-xs text-[#6f6d78]">Add an activity to begin documenting achievements and consent.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-px bg-[#e8e8f2] sm:grid-cols-2">
                {student.activities.map((act) => (
                  <div
                    key={act.id}
                    className="space-y-3 bg-white px-5 py-4 transition-colors hover:bg-[#fafaff]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#f1efff] px-2 py-1 text-[10px] font-semibold text-[#5c4e98]">
                        {act.category}
                      </span>
                      <span className="dashboard-meta">{act.date}</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#25232e]">{act.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#6f6d78]">{act.description}</p>
                    </div>
                    {act.teacherRemarks && (
                      <div className="border-t border-[#e8e8f2] pt-3 text-xs text-[#474550]">
                        <strong className="text-[#25232e]">Teacher remark</strong><span className="ml-1">{act.teacherRemarks}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 border-t border-[#e8e8f2] pt-3 text-[11px] font-medium text-[#21845f]">
                      <ShieldCheck size={14} /> Parent Photo & Activity Consent Verified
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
      )}
      </div>

      {/* Modals */}
      <StudentFeeReceiptModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        payment={selectedReceipt}
        student={student}
      />

      <StudentFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={student}
        onSubmit={(updated) => updateStudent(student.id, updated)}
      />

      {/* Upload Document Modal */}
      <Modal
        isOpen={isUploadDocOpen}
        onClose={() => setIsUploadDocOpen(false)}
        title="Upload Student Document"
        subtitle="Secure document repository for verified records"
      >
        <form onSubmit={handleUploadDoc} className="space-y-4">
          <FormField label="Document Title" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><input
              type="text"
              required
              placeholder="e.g. Official Birth Certificate (RITA)"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            /></FormField>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Document Category</label>
            <SelectMenu
              value={docType}
              onChange={(value) => setDocType(value as typeof docType)}
              ariaLabel="Document category"
              className="w-full"
              options={[
                { value: 'birth_certificate', label: 'Birth Certificate' },
                { value: 'admission_form', label: 'Signed Admission Form' },
                { value: 'medical_report', label: 'Medical & Immunization Form' },
                { value: 'other', label: 'Other Official Document' },
              ]}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Select File</label>
            <input
              type="text"
              required
              placeholder="FileName_Scan.pdf"
              value={docFileName}
              onChange={(e) => setDocFileName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={() => setIsUploadDocOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Upload & Verify
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Activity Modal */}
      <Modal
        isOpen={isAddActivityOpen}
        onClose={() => setIsAddActivityOpen(false)}
        title="Record Extracurricular Activity"
        subtitle="Log student achievements, sports events, and club projects"
      >
        <form onSubmit={handleAddActivity} className="space-y-4">
          <FormField label="Activity Title" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><input
              type="text"
              required
              placeholder="e.g. Science Fair Hydraulic Lift Demonstration"
              value={actTitle}
              onChange={(e) => setActTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            /></FormField>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Category</label>
            <SelectMenu
              value={actCategory}
              onChange={(value) => setActCategory(value as typeof actCategory)}
              ariaLabel="Activity category"
              className="w-full"
              options={[
                { value: 'Sports', label: 'Sports' },
                { value: 'Clubs', label: 'Clubs' },
                { value: 'Arts', label: 'Arts' },
                { value: 'Competition', label: 'Competition' },
                { value: 'Field Trip', label: 'Field Trip' },
              ]}
            />
          </div>
          <FormField label="Description" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><textarea
              required
              rows={3}
              placeholder="Provide a brief summary of the student's participation..."
              value={actDesc}
              onChange={(e) => setActDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            /></FormField>
          <FormField label="Teacher Remarks (Optional)" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><input
              type="text"
              placeholder="e.g. Outstanding teamwork and articulation"
              value={actRemarks}
              onChange={(e) => setActRemarks(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            /></FormField>
          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={() => setIsAddActivityOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Activity
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Guardian Information Modal */}
      <Modal
        isOpen={isEditGuardianOpen}
        onClose={() => setIsEditGuardianOpen(false)}
        title="Edit Parent / Guardian Details"
        subtitle={`Update primary contact records for ${student.fullName}`}
      >
        <form onSubmit={handleSaveGuardian} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Primary Parent / Guardian Full Name
            </label>
            <input
              type="text"
              required
              value={guardianForm.parentName}
              onChange={(e) => setGuardianForm({ ...guardianForm, parentName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#161938]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Primary Phone Number
              </label>
              <input
                type="tel"
                required
                value={guardianForm.parentPhone}
                onChange={(e) => setGuardianForm({ ...guardianForm, parentPhone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#161938]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={guardianForm.parentEmail}
                onChange={(e) => setGuardianForm({ ...guardianForm, parentEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#161938]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Emergency Contact (Name & Telephone)
            </label>
            <input
              type="text"
              required
              value={guardianForm.emergencyContact}
              onChange={(e) => setGuardianForm({ ...guardianForm, emergencyContact: e.target.value })}
              placeholder="e.g. +255 784 990 123 (Father - Peter Baraka)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#161938]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Physical Residential Address
            </label>
            <input
              type="text"
              required
              value={guardianForm.residentialAddress}
              onChange={(e) => setGuardianForm({ ...guardianForm, residentialAddress: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#161938]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <Button type="button" variant="outline" onClick={() => setIsEditGuardianOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
