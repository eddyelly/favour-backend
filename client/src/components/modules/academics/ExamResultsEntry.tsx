import { EmptyState } from '../../common/EmptyState';
import React, { useMemo, useState } from 'react';
import { Award, BookOpenCheck, CheckCircle2, Clock, FileText, GraduationCap, Lock, RotateCcw, Save, Send, TrendingUp, TriangleAlert, UserRound, Users } from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { Student } from '../../../types';
import { Button } from '../../common/Button';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { Badge } from '../../common/Badge';
import { DetailDrawer } from '../../common/DetailDrawer';
import { PageMetric } from '../../common/PageMetric';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { Modal } from '../../common/Modal';
import { FormField } from '../../common/FormField';
import { ReportCardModal } from './ReportCardModal';

const classes = ['Grade 4 Blue', 'Grade 5 Green', 'Grade 6 Gold'];
const subjects = ['Mathematics', 'English Language', 'Science & Tech', 'Kiswahili', 'Social Studies'];
const assessments = ['Mid-Term Assessment 1', 'Terminal Examination', 'Annual Examination'];

type MarksStatus = 'Draft' | 'Submitted' | 'Verified' | 'Approved for Publication';

export const ExamResultsEntry: React.FC = () => {
  const { students } = useData();
  const { currentUser, activeRole } = useAuth();
  const [selectedClass, setSelectedClass] = useState('Grade 4 Blue');
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  const [selectedExam, setSelectedExam] = useState('Mid-Term Assessment 1');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentForReport, setSelectedStudentForReport] = useState<Student | null>(null);
  const [selectedMark, setSelectedMark] = useState<Student | null>(null);

  // Marks lifecycle state per sheet
  const [sheetStatus, setSheetStatus] = useState<MarksStatus>('Draft');
  const [isCorrectionModalOpen, setIsCorrectionModalOpen] = useState(false);
  const [correctionTargetStudent, setCorrectionTargetStudent] = useState<Student | null>(null);
  const [requestedScore, setRequestedScore] = useState<number>(85);
  const [correctionReason, setCorrectionReason] = useState<string>('');
  const [correctionAudits, setCorrectionAudits] = useState<
    Array<{ id: string; studentName: string; originalScore: number; requestedScore: number; reason: string; status: string; date: string }>
  >([]);

  const [marksState, setMarksState] = useState<Record<string, { score: number; remarks: string }>>({
    'std-101': { score: 94, remarks: 'Outstanding analytical capability.' },
    'std-102': { score: 72, remarks: 'Good progress; needs practice in long division.' },
    'std-104': { score: 58, remarks: 'Needs remedial practice on word problems.' },
  });

  const canEdit = sheetStatus === 'Draft' || activeRole === 'system_admin';
  const isAcademicOfficerOrPrincipal =
    activeRole === 'academic_officer' || activeRole === 'school_admin' || activeRole === 'head_teacher' || activeRole === 'system_admin';

  const classStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return students.filter((student) => student.classGrade === selectedClass && (!query || student.fullName.toLowerCase().includes(query) || student.admissionNumber.toLowerCase().includes(query)));
  }, [students, selectedClass, searchQuery]);
  const summary = useMemo(() => {
    const scores = classStudents.map((student) => marksState[student.id]?.score ?? 75);
    const average = scores.length ? Math.round(scores.reduce((total, score) => total + score, 0) / scores.length) : 0;
    const supportNeeded = scores.filter((score) => score < 50).length;
    const entered = classStudents.filter((student) => marksState[student.id] !== undefined).length;
    return { average, supportNeeded, entered };
  }, [classStudents, marksState]);

  const getGrade = (score: number): { grade: 'A' | 'B' | 'C' | 'D' | 'F'; color: string } => {
    if (score >= 81) return { grade: 'A', color: 'success' };
    if (score >= 65) return { grade: 'B', color: 'info' };
    if (score >= 50) return { grade: 'C', color: 'warning' };
    if (score >= 35) return { grade: 'D', color: 'warning' };
    return { grade: 'F', color: 'danger' };
  };

  const handleScoreChange = (studentId: string, score: number) => {
    if (!canEdit) return;
    setMarksState((previous) => ({ ...previous, [studentId]: { score, remarks: previous[studentId]?.remarks || 'Good effort.' } }));
  };

  const handleRemarksChange = (studentId: string, remarks: string) => {
    if (!canEdit) return;
    setMarksState((previous) => ({ ...previous, [studentId]: { score: previous[studentId]?.score ?? 75, remarks } }));
  };

  const handleSaveDraft = () => {
    setSheetStatus('Draft');
    alert(`Draft saved for ${selectedSubject} (${selectedClass}). Teachers can continue updating.`);
  };

  const handleSubmitForVerification = () => {
    setSheetStatus('Submitted');
    alert(`Marks submitted to Academic Officer for moderation and verification.`);
  };

  const handleVerify = () => {
    setSheetStatus('Verified');
    alert(`Academic Officer verified marks for ${selectedSubject}. Ready for Principal publication.`);
  };

  const handlePublish = () => {
    setSheetStatus('Approved for Publication');
    alert(`Marks published officially. Terminal report cards are now accessible to parents and students.`);
  };

  const handleRequestCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionTargetStudent) return;
    const originalScore = marksState[correctionTargetStudent.id]?.score ?? 75;
    const newAudit = {
      id: `corr-${Date.now()}`,
      studentName: correctionTargetStudent.fullName,
      originalScore,
      requestedScore,
      reason: correctionReason,
      status: 'Logged & Approved with Audit',
      date: new Date().toISOString().split('T')[0],
    };
    setCorrectionAudits((prev) => [newAudit, ...prev]);
    setMarksState((prev) => ({
      ...prev,
      [correctionTargetStudent.id]: {
        score: requestedScore,
        remarks: `[Corrected on ${newAudit.date}]: ${prev[correctionTargetStudent.id]?.remarks || ''}`,
      },
    }));
    setIsCorrectionModalOpen(false);
    setCorrectionTargetStudent(null);
    setCorrectionReason('');
    alert(`Correction executed and recorded in the audit register.`);
  };

  return <div className="workspace-page space-y-5 animate-fadeIn">
    <header className="workspace-page-header">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h2 className="workspace-page-title">Exams and marks</h2>
          <Badge
            variant={
              sheetStatus === 'Approved for Publication'
                ? 'success'
                : sheetStatus === 'Verified'
                ? 'info'
                : sheetStatus === 'Submitted'
                ? 'warning'
                : 'neutral'
            }
            size="sm"
          >
            {sheetStatus}
          </Badge>
        </div>
        <p className="workspace-page-description">Standardized continuous assessment marks, verification moderation, and published registers.</p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {sheetStatus === 'Draft' && (
          <>
            <Button variant="outline" size="md" icon={<Save size={15} />} onClick={handleSaveDraft}>
              Save Draft
            </Button>
            <Button variant="primary" size="md" icon={<Send size={15} />} onClick={handleSubmitForVerification}>
              Submit for Verification
            </Button>
          </>
        )}

        {sheetStatus === 'Submitted' && isAcademicOfficerOrPrincipal && (
          <Button variant="secondary" size="md" icon={<CheckCircle2 size={15} />} onClick={handleVerify}>
            Verify Marks
          </Button>
        )}

        {sheetStatus === 'Verified' && (activeRole === 'school_admin' || activeRole === 'system_admin') && (
          <Button variant="success" size="md" icon={<CheckCircle2 size={15} />} onClick={handlePublish}>
            Approve &amp; Publish
          </Button>
        )}

        {sheetStatus === 'Approved for Publication' && (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
            <Lock size={13} /> Published (Locked)
          </span>
        )}
      </div>
    </header>

    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Assessment summary">
      <PageMetric label="Learners in class" value={classStudents.length} accent="blue" icon={<Users aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      <PageMetric label="Marks entered" value={summary.entered} accent="lilac" icon={<BookOpenCheck aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      <PageMetric label="Class average" value={`${summary.average}%`} accent="yellow" icon={<TrendingUp aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      <PageMetric label="Need support" value={summary.supportNeeded} accent="pink" icon={<TriangleAlert aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
    </section>

    <DataExplorerToolbar searchValue={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder="Search name or admission number..." searchAriaLabel="Search learners" filterOptions={[
      { value: selectedClass, onChange: setSelectedClass, ariaLabel: 'Class or grade', menuTitle: 'Choose a class', options: Array.from(new Set([...classes, ...students.map((student) => student.classGrade)])).sort().map((value) => ({ value, label: value })) },
      { value: selectedSubject, onChange: setSelectedSubject, ariaLabel: 'Subject', menuTitle: 'Choose a subject', options: subjects.map((value) => ({ value, label: value })) },
      { value: selectedExam, onChange: setSelectedExam, ariaLabel: 'Assessment series', menuTitle: 'Choose an assessment', options: assessments.map((value) => ({ value, label: value })) },
    ]} />
    <p className="text-xs text-fg-3">Grades: A 81–100 · B 65–80 · C 50–64 · D 35–49 · F below 35</p>

    <section className="workspace-panel overflow-hidden"><div className="flex flex-col gap-1 border-b border-[#e8e8f2] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="dashboard-heading">Marks register</h3><p className="dashboard-meta mt-1">{selectedSubject} · {selectedClass} · {selectedExam}</p></div><span className="font-mono text-xs font-semibold text-[#45434f] tabular-nums">{classStudents.length} learner{classStudents.length === 1 ? '' : 's'}</span></div>{classStudents.length === 0 ? <EmptyState embedded icon={Users} title={students.length ? 'No matching learners' : 'No learners yet'} description={students.length ? 'Choose another class or change your search.' : 'Student records will appear here once students are registered.'} action={searchQuery ? <Button variant="secondary" onClick={() => setSearchQuery('')}>Clear search</Button> : undefined} /> : <div className="overflow-x-auto"><table className="dashboard-table w-full min-w-[980px] border-0 text-left text-xs sm:text-sm"><thead><tr><th className="p-3.5">Admission no.</th><th className="p-3.5">Learner</th><th className="w-28 p-3.5 text-center">Score</th><th className="w-20 p-3.5 text-center">Grade</th><th className="p-3.5">Teacher observation</th><th className="p-3.5 text-center">Action</th></tr></thead><tbody className="text-[#45434f]">{classStudents.map((student) => { const currentScore = marksState[student.id]?.score ?? 75; const currentRemarks = marksState[student.id]?.remarks ?? 'Good performance in tests.'; const { grade, color } = getGrade(currentScore); return <DrawerTableRow key={student.id} onOpen={() => setSelectedMark(student)} label={'Open student result ' + student.id}><td className="p-3.5 font-mono text-xs font-semibold tabular-nums text-[#45434f]">{student.admissionNumber}</td><td className="p-3.5 font-semibold text-[#25232e]">{student.fullName}</td><td className="p-3.5 text-center"><input type="number" min={0} max={100} disabled={!canEdit} value={currentScore} onClick={(event) => event.stopPropagation()} onChange={(event) => handleScoreChange(student.id, Number(event.target.value))} aria-label={`Score for ${student.fullName}`} className={`w-20 rounded-lg border p-2 text-center font-mono text-sm font-bold tabular-nums focus:border-[#9cacde] focus:ring-2 focus:ring-[#dbe5ff] ${!canEdit ? 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed' : 'bg-white text-[#25232e] border-[#d7dbe7]'}`} /></td><td className="p-3.5 text-center"><Badge variant={color as 'success' | 'info' | 'warning' | 'danger'} size="sm" dot={false}>{grade}</Badge></td><td className="p-3.5"><input type="text" disabled={!canEdit} value={currentRemarks} onClick={(event) => event.stopPropagation()} onChange={(event) => handleRemarksChange(student.id, event.target.value)} aria-label={`Remarks for ${student.fullName}`} className={`w-full rounded-lg border p-2 text-xs focus:border-[#9cacde] focus:ring-2 focus:ring-[#dbe5ff] ${!canEdit ? 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed' : 'bg-white text-[#45434f] border-[#e8e8f2]'}`} /></td><td className="p-3.5 text-center"><div className="flex items-center justify-center gap-1.5"><Button variant="secondary" size="sm" icon={<FileText size={13} />} onClick={(event) => { event.stopPropagation(); setSelectedStudentForReport(student); }}>Report card</Button>{!canEdit && <Button variant="outline" size="sm" icon={<RotateCcw size={13} />} onClick={(event) => { event.stopPropagation(); setCorrectionTargetStudent(student); setRequestedScore(currentScore); setIsCorrectionModalOpen(true); }}>Correct</Button>}</div></td></DrawerTableRow>; })}</tbody></table></div>}</section>

    {/* Correction Audits Register */}
    {correctionAudits.length > 0 && (
      <section className="workspace-panel p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Audit Trail: Post-Approval Corrections</h4>
        <div className="divide-y divide-slate-100 text-xs">
          {correctionAudits.map((audit) => (
            <div key={audit.id} className="py-2.5 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900">{audit.studentName}</span>: Score adjusted from {audit.originalScore} to {audit.requestedScore}
                <p className="text-[11px] text-slate-500">Reason: {audit.reason}</p>
              </div>
              <Badge variant="success" size="sm">{audit.status}</Badge>
            </div>
          ))}
        </div>
      </section>
    )}

    {/* Post-Approval Mark Correction Modal */}
    <Modal
      isOpen={isCorrectionModalOpen}
      onClose={() => setIsCorrectionModalOpen(false)}
      title="Request Post-Approval Mark Correction"
      subtitle="Authorized correction ticket with audit justification"
    >
      <form onSubmit={handleRequestCorrection} className="space-y-4">
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          This marksheet is published and locked. Making modifications requires a recorded reason and creates an immutable audit trail.
        </div>
        <FormField label="Learner Name">
          <input disabled value={correctionTargetStudent?.fullName || ''} className="w-full bg-slate-100 p-2.5 rounded-xl border border-slate-200 text-sm font-semibold" />
        </FormField>
        <FormField label="Corrected Score (0–100)">
          <input type="number" min={0} max={100} required value={requestedScore} onChange={(e) => setRequestedScore(Number(e.target.value))} className="w-full bg-white p-2.5 rounded-xl border border-slate-200 text-sm font-mono font-bold" />
        </FormField>
        <FormField label="Justification / Auditor Reason">
          <textarea required rows={3} placeholder="e.g. Script recount; Question 3 Section B was omitted in first moderation." value={correctionReason} onChange={(e) => setCorrectionReason(e.target.value)} className="w-full bg-white p-2.5 rounded-xl border border-slate-200 text-xs" />
        </FormField>
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={() => setIsCorrectionModalOpen(false)}>Cancel</Button>
          <Button type="submit" variant="primary" size="sm">Submit Correction</Button>
        </div>
      </form>
    </Modal>

    <DetailDrawer isOpen={!!selectedMark} onClose={() => setSelectedMark(null)} ariaLabel="Mark details" title="Mark details">{selectedMark && (() => { const score = marksState[selectedMark.id]?.score ?? 75; const remarks = marksState[selectedMark.id]?.remarks ?? 'Good performance in tests.'; const { grade, color } = getGrade(score); return <div className="space-y-5"><div className="student-record-hero"><div className="flex min-w-0 items-center gap-3"><span className="dashboard-avatar h-12 w-12 shrink-0 text-sm">{selectedMark.fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}</span><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-semibold tracking-[-0.03em] text-[#25232e]">{selectedMark.fullName}</h2><Badge variant={color as 'success' | 'info' | 'warning' | 'danger'} size="sm">Grade {grade}</Badge></div><p className="mt-2 font-mono text-xs text-[#6f6d78]">{selectedMark.admissionNumber}</p></div></div></div><div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><div className="dashboard-metric-blue relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Score</span><strong className="relative z-10 mt-1 block font-mono text-base">{score}%</strong><Award aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div><div className="dashboard-metric-yellow relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Subject</span><strong className="relative z-10 mt-1 block text-base">{selectedSubject}</strong><GraduationCap aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div><div className="dashboard-metric-lilac relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Assessment</span><strong className="relative z-10 mt-1 block text-base">{selectedExam}</strong><BookOpenCheck aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div></div><section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><UserRound size={14} /></span>Learner and assessment</h3><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Class / grade</dt><dd>{selectedClass}</dd></div><div className="student-record-data-item"><dt>Subject</dt><dd>{selectedSubject}</dd></div><div className="student-record-data-item"><dt>Assessment series</dt><dd>{selectedExam}</dd></div><div className="student-record-data-item"><dt>Grade</dt><dd>{grade}</dd></div></dl></section><section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><FileText size={14} /></span>Teacher observation</h3><p className="mt-3 text-sm leading-relaxed text-[#6f6d78]">{remarks}</p></section></div>; })()}</DetailDrawer>

    <ReportCardModal isOpen={!!selectedStudentForReport} onClose={() => setSelectedStudentForReport(null)} student={selectedStudentForReport} />
  </div>;
};
