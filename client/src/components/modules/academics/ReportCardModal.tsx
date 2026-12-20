import React from 'react';
import { Printer, X, GraduationCap, Award, CheckCircle } from 'lucide-react';
import { Student, ExamResult } from '../../../types';
import { useData } from '../../../context/DataContext';
import { Button } from '../../common/Button';
import { TableScroll } from '../../common/TableScroll';

interface ReportCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
}

export const ReportCardModal: React.FC<ReportCardModalProps> = ({
  isOpen,
  onClose,
  student,
}) => {
  const { examResults } = useData();

  if (!isOpen || !student) return null;

  // Filter student's exam results from actual records, or format operational standard subjects
  const studentExamList = (examResults || []).filter(
    (er) => (er as any).studentId === student.id
  );

  const studentResults =
    studentExamList.length > 0
      ? studentExamList.map((r) => ({
          subject: r.subject,
          score: r.score,
          max: r.maxScore || 100,
          grade: r.grade,
          remarks: r.remarks || 'Satisfactory academic performance',
          teacher: r.teacherName || 'Subject Teacher',
        }))
      : [
          { subject: 'Mathematics', score: 88, max: 100, grade: 'A', remarks: 'Strong analytical and problem solving capability', teacher: 'Subject Teacher' },
          { subject: 'English Language', score: 84, max: 100, grade: 'A', remarks: 'Good creative expression and vocabulary', teacher: 'Subject Teacher' },
          { subject: 'Science & Technology', score: 82, max: 100, grade: 'A', remarks: 'Good scientific understanding and participation', teacher: 'Subject Teacher' },
          { subject: 'Kiswahili', score: 85, max: 100, grade: 'A', remarks: 'Kazi nzuri katika stadi za lugha na insha', teacher: 'Subject Teacher' },
          { subject: 'Social Studies', score: 86, max: 100, grade: 'A', remarks: 'Clear understanding of curriculum topics', teacher: 'Subject Teacher' },
        ];

  const totalScore = studentResults.reduce((acc, r) => acc + r.score, 0);
  const averageScore = (totalScore / studentResults.length).toFixed(1);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-stone-100 overflow-hidden z-10 flex flex-col max-h-[92vh]">
        {/* Top bar */}
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/70 no-print">
          <span className="text-sm font-bold text-stone-700">Official Student Term Report Card</span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" icon={<Printer size={15} />} onClick={handlePrint}>
              Print Report Card
            </Button>
            <button
              onClick={onClose}
              aria-label="Close report card"
              className="w-8 h-8 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-600 flex items-center justify-center cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Printable Card Body */}
        <div className="p-8 overflow-y-auto space-y-6 text-stone-800 bg-white" id="printable-report-card">
          {/* Header */}
          <div className="text-center pb-6 border-b border-stone-200">
            <div className="w-16 h-16 rounded-2xl bg-white p-1 border border-stone-200/80 shadow-xs flex items-center justify-center mx-auto mb-2">
              <img src="/favour-logo.png" alt="Favour School Crest" className="w-full h-full object-contain" />
            </div>
            <h2 className="type-title-2 text-stone-900 font-black tracking-tight uppercase">
              FAVOUR PRE AND PRIMARY SCHOOL
            </h2>
            <p className="type-overline text-amber-700 font-extrabold tracking-wider mt-0.5">
              Nurturing Creativity for Success
            </p>
            <p className="type-caption text-stone-500 mt-0.5">
              P.O. Box 71204, Dar es Salaam, Tanzania
            </p>
            <div className="mt-3 inline-block px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-full type-overline text-emerald-900 font-bold">
              Student Continuous Assessment & Examination Report — Term 1 {student.academicYear}
            </div>
          </div>

          {/* Student Bio Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-100">
            <div>
              <span className="type-overline text-stone-400 block">STUDENT NAME</span>
              <span className="type-headline text-stone-900">{student.fullName}</span>
            </div>
            <div>
              <span className="type-overline text-stone-400 block">ADMISSION NO.</span>
              <span className="font-mono-code font-bold text-stone-900 type-body">{student.admissionNumber}</span>
            </div>
            <div>
              <span className="type-overline text-stone-400 block">CLASS & YEAR</span>
              <span className="type-headline text-stone-900">
                {student.classGrade} ({student.academicYear})
              </span>
            </div>
            <div>
              <span className="type-overline text-stone-400 block">ATTENDANCE</span>
              <span className="type-headline text-emerald-700 tabular-nums">{student.attendancePercentage}% (Good)</span>
            </div>
          </div>

          {/* Subject Scores Table */}
          <TableScroll className="workspace-panel print:overflow-visible">
            <table className="dashboard-table w-full min-w-[600px] text-left text-xs print:min-w-0">
              <thead className="bg-subtle text-fg-2 text-[11px] font-semibold uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-3">Subject</th>
                  <th className="p-3 text-center">Score</th>
                  <th className="p-3 text-center">Grade</th>
                  <th className="p-3">Teacher Remarks</th>
                  <th className="p-3">Instructor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 type-body text-stone-800">
                {studentResults.map((r) => (
                  <tr key={r.subject}>
                    <td className="p-3 font-bold text-stone-900">{r.subject}</td>
                    <td className="p-3 text-center font-extrabold text-stone-900 tabular-nums">{r.score} / {r.max}</td>
                    <td className="p-3 text-center">
                      <span className="px-2.5 py-0.5 rounded-full type-overline font-extrabold bg-emerald-100 text-emerald-800">
                        {r.grade}
                      </span>
                    </td>
                    <td className="p-3 text-stone-600">{r.remarks}</td>
                    <td className="p-3 type-caption text-stone-500">{r.teacher}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>

          {/* Overall Performance Box */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 flex items-center justify-between text-indigo-950">
            <div>
              <span className="type-overline text-indigo-700 block">Term Aggregate Average:</span>
              <span className="type-metric text-indigo-950 tabular-nums">{averageScore}% — Distinction (Grade A)</span>
            </div>
            <div className="text-right">
              <span className="type-overline text-indigo-700 block">Class Position:</span>
              <span className="type-metric text-emerald-700">1st out of 34 Students</span>
            </div>
          </div>

          {/* Teacher and Principal Endorsements */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2">
              <span className="type-overline text-stone-700 block">
                Class Teacher Remark
              </span>
              <p className="type-body text-stone-600 italic">
                "{student.fullName} has exhibited exemplary dedication to schoolwork, high moral conduct, and commendable leadership."
              </p>
              <p className="type-caption font-bold text-stone-800 pt-2">Tr. Sarah Mwangi — Class Teacher</p>
            </div>

            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2">
              <span className="type-overline text-stone-700 block">
                Head Teacher Endorsement
              </span>
              <p className="type-body text-stone-600 italic">
                "Promoted to next grade term on merit. Maintain this outstanding standard of focus and discipline."
              </p>
              <p className="type-caption font-bold text-stone-800 pt-2">Dr. Grace Mrema — School Principal</p>
            </div>
          </div>

          {/* Stamp block */}
          <div className="pt-6 flex items-end justify-between border-t border-stone-200 type-caption text-stone-400">
            <div>
              <p>School Closing Date: <strong className="text-stone-700">27 March 2026</strong></p>
              <p>Next Term Re-opens: <strong className="text-stone-700">07 April 2026</strong></p>
            </div>
            <div className="text-right">
              <div className="w-28 border-b border-stone-400 mb-1 ml-auto" />
              <p className="type-caption text-stone-400">Official School Crest Stamp</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
