import { EmptyState } from '../../common/EmptyState';
import React, { useState } from 'react';
import {
  Calendar,
  Send,
  FileText,
  UserCheck,
  Clock,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { Student } from '../../../types';
import { Button } from '../../common/Button';
import { PageMetric } from '../../common/PageMetric';
import { RegisterSurface } from '../../common/RegisterSurface';
import { WorkspacePageHeader } from '../../common/WorkspacePageHeader';
import { Modal } from '../../common/Modal';
import { FormField } from '../../common/FormField';
import { ReportCardModal } from '../academics/ReportCardModal';

interface ClassTeacherDashboardProps {
  onSelectStudent: (student: Student) => void;
  onNavigate?: (module: string) => void;
}

type AttendanceStatus = 'Present' | 'Late' | 'Excused' | 'Unexcused';

interface AttendanceRecord {
  status: AttendanceStatus;
  arrivalTime?: string;
  reason?: string;
}

export const ClassTeacherDashboard: React.FC<ClassTeacherDashboardProps> = ({
  onSelectStudent,
  onNavigate: _onNavigate,
}) => {
  const { students, sendMessage } = useData();
  const { currentUser } = useAuth();

  const assignedClass = currentUser.assignedClass || 'Grade 4 Blue';
  const classStudents = students.filter((s) => s.classGrade === assignedClass);

  const [selectedStudentForReport, setSelectedStudentForReport] = useState<Student | null>(null);
  
  // Granular Attendance States
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, AttendanceRecord>>({
    'std-101': { status: 'Present' },
    'std-102': { status: 'Present' },
    'std-104': { status: 'Late', arrivalTime: '08:25 AM' },
  });

  // Late Arrival / Incident Modal
  const [incidentModalStudent, setIncidentModalStudent] = useState<Student | null>(null);
  const [modalArrivalTime, setModalArrivalTime] = useState('08:30');
  const [modalAbsenceReason, setModalAbsenceReason] = useState('Medical appointment');
  const [modalIncidentType, setModalIncidentType] = useState<'Late' | 'Excused' | 'Unexcused'>('Late');

  const presentCount = Object.values(attendanceRecords).filter((r) => r.status === 'Present' || r.status === 'Late').length;
  const lateCount = Object.values(attendanceRecords).filter((r) => r.status === 'Late').length;
  const unexcusedCount = Object.values(attendanceRecords).filter((r) => r.status === 'Unexcused').length;
  const defaulters = classStudents.filter((s) => s.outstandingBalance > 0);

  const setStatus = (id: string, status: AttendanceStatus) => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        status,
      },
    }));
  };

  const handleOpenIncidentModal = (student: Student, type: 'Late' | 'Excused' | 'Unexcused') => {
    setIncidentModalStudent(student);
    setModalIncidentType(type);
  };

  const handleSaveIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentModalStudent) return;

    setAttendanceRecords((prev) => ({
      ...prev,
      [incidentModalStudent.id]: {
        status: modalIncidentType,
        arrivalTime: modalIncidentType === 'Late' ? modalArrivalTime : undefined,
        reason: modalAbsenceReason,
      },
    }));

    if (modalIncidentType === 'Unexcused') {
      sendMessage({
        subject: `Absence Alert: ${incidentModalStudent.fullName}`,
        content: `Dear Parent, your child ${incidentModalStudent.fullName} was marked absent today (${new Date().toLocaleDateString()}) without prior notification. Please contact the school office.`,
        channel: 'SMS',
        targetAudience: 'Class Specific',
        targetClass: assignedClass,
        recipientCount: 1,
        senderName: `${currentUser.name} (Class Teacher)`,
      });
      alert(`Unexcused absence recorded. Notification alert dispatched to ${incidentModalStudent.parentName}.`);
    }

    setIncidentModalStudent(null);
  };

  const handleSendClassReminder = () => {
    if (defaulters.length === 0) {
      alert('All students in your assigned class have fully cleared their school fees!');
      return;
    }

    sendMessage({
      subject: `Kind Fee Reminder: ${assignedClass} Term 1 Fees`,
      content: `Dear Parent of ${assignedClass}, please be reminded to clear the remaining school fee balance for your child. Thank you for your cooperation.`,
      channel: 'SMS',
      targetAudience: 'Class Specific',
      targetClass: assignedClass,
      recipientCount: defaulters.length,
      senderName: `${currentUser.name} (Class Teacher)`,
      templateName: 'Fee Payment Reminder',
    });

    alert(`Dispatched friendly SMS fee reminder to ${defaulters.length} parents in ${assignedClass}.`);
  };

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <WorkspacePageHeader title="Class Register" description={`${assignedClass} · Tr. ${currentUser.name}`} actions={<div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="secondary"
            size="md"
            icon={<Send size={14} />}
            onClick={handleSendClassReminder}
          >
            Remind ({defaulters.length})
          </Button>
          <Button
            variant="success"
            size="md"
            icon={<Calendar size={14} />}
            onClick={() => alert("Attendance saved.")}
          >
            Save Attendance
          </Button>
        </div>} />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Class summary">
        <PageMetric label="Enrollment" value={classStudents.length} detail="Students" accent="pink" icon={<UserCheck aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Present" value={`${presentCount} / ${classStudents.length}`} detail={lateCount > 0 ? `${lateCount} Late Arrivals` : 'All On Time'} accent="blue" icon={<Calendar aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Unexcused Absence" value={unexcusedCount} detail={unexcusedCount > 0 ? 'Guardian Alert Sent' : 'None'} accent="yellow" icon={<AlertTriangle aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Fee Defaulters" value={defaulters.length} detail="Balance Due" accent="lilac" icon={<FileText aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      </section>

      {/* Assigned Students Roster */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Daily Attendance &amp; Welfare Register
          </h3>
        </div>

        {classStudents.length === 0 ? <EmptyState icon={UserCheck} title="No students in this class yet" description="Students assigned to this class will appear in the register." /> : <RegisterSurface minWidth="840px">
          <table className="dashboard-table w-full text-left text-xs">
            <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
              <tr>
                <th className="p-3 text-center w-36">Attendance Status</th>
                <th className="p-3">Admission #</th>
                <th className="p-3">Student Full Name</th>
                <th className="p-3">Arrival / Welfare Note</th>
                <th className="p-3">Parent Contact</th>
                <th className="p-3 text-right">Fee Balance</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
              {classStudents.map((s) => {
                const record = attendanceRecords[s.id] || { status: 'Present' };

                return (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => setStatus(s.id, 'Present')}
                          className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer border ${
                            record.status === 'Present'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          P
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenIncidentModal(s, 'Late')}
                          className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer border ${
                            record.status === 'Late'
                              ? 'bg-amber-500 text-white border-amber-500'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          L
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenIncidentModal(s, 'Excused')}
                          className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer border ${
                            record.status === 'Excused'
                              ? 'bg-sky-500 text-white border-sky-500'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          E
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenIncidentModal(s, 'Unexcused')}
                          className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer border ${
                            record.status === 'Unexcused'
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          U
                        </button>
                      </div>
                    </td>
                    <td className="p-3 font-mono text-slate-600 font-semibold">{s.admissionNumber}</td>
                    <td className="p-3">
                      <div
                        onClick={() => onSelectStudent(s)}
                        className="font-bold text-slate-900 hover:text-emerald-800 cursor-pointer"
                      >
                        {s.fullName}
                      </div>
                      <div className="text-[11px] text-slate-400">Attendance: {s.attendancePercentage}%</div>
                    </td>
                    <td className="p-3 text-slate-600">
                      {record.status === 'Late' && (
                        <span className="flex items-center gap-1 text-amber-700 font-medium">
                          <Clock size={12} /> In at {record.arrivalTime || '08:20 AM'}
                        </span>
                      )}
                      {record.status === 'Excused' && (
                        <span className="text-sky-700 font-medium">{record.reason || 'Medical note'}</span>
                      )}
                      {record.status === 'Unexcused' && (
                        <span className="text-rose-700 font-semibold flex items-center gap-1">
                          <AlertTriangle size={12} /> Parent alerted via SMS
                        </span>
                      )}
                      {record.status === 'Present' && (
                        <span className="text-emerald-700 flex items-center gap-1">
                          <CheckCircle size={12} /> On time
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-700">{s.parentName}</div>
                      <div className="text-[11px] text-slate-400">{s.parentPhone}</div>
                    </td>
                    <td className="p-3 text-right font-mono font-bold tabular-nums">
                      {s.outstandingBalance === 0 ? (
                        <span className="text-emerald-700">Cleared</span>
                      ) : (
                        <span className="text-rose-700 font-black">
                          TZS {s.outstandingBalance.toLocaleString()}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={<FileText size={12} />}
                          onClick={() => setSelectedStudentForReport(s)}
                        >
                          Report Card
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onSelectStudent(s)}
                        >
                          Profile
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </RegisterSurface>}
      </div>

      {/* Incident / Late Arrival Modal */}
      {incidentModalStudent && (
        <Modal
          isOpen={true}
          onClose={() => setIncidentModalStudent(null)}
          title={`Attendance Incident: ${incidentModalStudent.fullName}`}
          subtitle={`Class: ${assignedClass} • Status: ${modalIncidentType}`}
        >
          <form onSubmit={handleSaveIncident} className="space-y-4">
            {modalIncidentType === 'Late' && (
              <FormField label="Arrival Time">
                <input
                  type="time"
                  required
                  value={modalArrivalTime}
                  onChange={(e) => setModalArrivalTime(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-mono font-bold"
                />
              </FormField>
            )}

            <FormField label={modalIncidentType === 'Late' ? 'Reason for Delay' : 'Reason for Absence'}>
              <textarea
                required
                rows={3}
                placeholder="Describe reason (e.g. Bus breakdown, verified medical clinic visit)..."
                value={modalAbsenceReason}
                onChange={(e) => setModalAbsenceReason(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </FormField>

            {modalIncidentType === 'Unexcused' && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                Saving will trigger an automatic SMS notification to <strong>{incidentModalStudent.parentName} ({incidentModalStudent.parentPhone})</strong>.
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setIncidentModalStudent(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Record Incident
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Printable Report Card Modal */}
      <ReportCardModal
        isOpen={!!selectedStudentForReport}
        onClose={() => setSelectedStudentForReport(null)}
        student={selectedStudentForReport}
      />
    </div>
  );
};
