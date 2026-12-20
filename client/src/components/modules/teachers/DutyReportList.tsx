import { ClipboardList as EmptyIcon } from 'lucide-react';
import { EmptyState } from '../../common/EmptyState';
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  ClipboardCheck,
  ClipboardList,
  Coffee,
  GraduationCap,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { DailyDutyReport } from '../../../types';
import { Button } from '../../common/Button';
import { FormField } from '../../common/FormField';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { Badge } from '../../common/Badge';
import { DetailDrawer } from '../../common/DetailDrawer';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { recordFilterOptions } from '../../common/recordFilterOptions';
import { Modal } from '../../common/Modal';
import { PageMetric } from '../../common/PageMetric';
import { DutyReportFormModal } from './DutyReportFormModal';

const reportStatus = (status: DailyDutyReport['status']) => (
  status === 'Reviewed' ? 'success' : status === 'Submitted' ? 'info' : 'neutral'
);

const initials = (name: string) => name.trim().split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join('').toUpperCase();

const DetailMetric = ({ label, value, icon, accent }: { label: string; value: React.ReactNode; icon: React.ReactNode; accent: 'blue' | 'yellow' | 'lilac' }) => (
  <div className={`dashboard-metric-${accent} relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4`}>
    <span className="relative z-10 block text-[11px] font-semibold">{label}</span>
    <strong className="relative z-10 mt-1 block text-base">{value}</strong>
    {icon}
  </div>
);

export const DutyReportList: React.FC = () => {
  const { dutyReports, reviewDutyReport } = useData();
  const { currentUser, activeRole } = useAuth();
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<DailyDutyReport | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewComments, setReviewComments] = useState('Reviewed and approved. Follow-up noted for maintenance.');
  const [searchQuery, setSearchQuery] = useState('');
  const [teacherFilter, setTeacherFilter] = useState('all');
  const [assemblyFilter, setAssemblyFilter] = useState('all');
  const [mealsFilter, setMealsFilter] = useState('all');
  const [followUpFilter, setFollowUpFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<DailyDutyReport['status'] | 'all'>('all');

  const isSupervisor = activeRole === 'school_admin' || activeRole === 'head_teacher' || activeRole === 'academic_officer';
  const metrics = useMemo(() => {
    const submitted = dutyReports.filter((report) => report.status === 'Submitted').length;
    const reviewed = dutyReports.filter((report) => report.status === 'Reviewed').length;
    const followUps = dutyReports.filter((report) => Boolean(report.mattersForFollowUp)).length;
    const attendance = dutyReports.length
      ? Math.round(dutyReports.reduce((sum, report) => sum + (report.studentAttendancePresent / report.studentAttendanceTotal) * 100, 0) / dutyReports.length)
      : 0;
    return { submitted, reviewed, followUps, attendance };
  }, [dutyReports]);
  const visibleReports = useMemo(() => dutyReports.filter((report) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = !query || [report.teacherName, report.date, report.overallSummary, report.assemblyStatus, report.mealsQuality, report.mattersForFollowUp ?? ''].some((value) => value.toLowerCase().includes(query));
    return matchesSearch && (statusFilter === 'all' || report.status === statusFilter) && (teacherFilter === 'all' || report.teacherName === teacherFilter) && (assemblyFilter === 'all' || report.assemblyStatus === assemblyFilter) && (mealsFilter === 'all' || report.mealsQuality === mealsFilter) && (followUpFilter === 'all' || (followUpFilter === 'required' ? Boolean(report.mattersForFollowUp) : !report.mattersForFollowUp));
  }), [dutyReports, searchQuery, statusFilter, teacherFilter, assemblyFilter, mealsFilter, followUpFilter]);

  const openReview = (report: DailyDutyReport) => {
    setSelectedReport(report);
    setIsReviewModalOpen(true);
  };

  const handleReviewSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedReport) return;
    reviewDutyReport(selectedReport.id, `${currentUser.name} (${activeRole.replace('_', ' ')})`, reviewComments);
    setIsReviewModalOpen(false);
    alert('Duty report reviewed and approved.');
  };

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <header className="workspace-page-header">
        <div>
          <h2 className="workspace-page-title">Duty reports</h2>
          <p className="workspace-page-description">Review each duty day, spot issues early, and keep supervisors’ actions on record.</p>
        </div>
        <Button variant="primary" size="md" icon={<Plus size={16} />} onClick={() => setIsFormModalOpen(true)}>New report</Button>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Duty report summary">
        <PageMetric label="Reports logged" value={dutyReports.length} accent="blue" icon={<ClipboardList aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Awaiting review" value={metrics.submitted} accent="yellow" icon={<UserCheck aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Follow-ups raised" value={metrics.followUps} accent="lilac" icon={<AlertTriangle aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Average attendance" value={`${metrics.attendance}%`} accent="blue" icon={<Users aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      </section>

      <DataExplorerToolbar searchValue={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder="Search teacher, date, or report note..." searchAriaLabel="Search duty reports" filterOptions={[
        { value: statusFilter, onChange: (value) => setStatusFilter(value as DailyDutyReport['status'] | 'all'), ariaLabel: 'Report status', defaultValue: 'all', options: recordFilterOptions(dutyReports.map((report) => report.status), 'All statuses') },
        { value: teacherFilter, onChange: setTeacherFilter, ariaLabel: 'Duty teacher', defaultValue: 'all', options: recordFilterOptions(dutyReports.map((report) => report.teacherName), 'All teachers') },
        { value: assemblyFilter, onChange: setAssemblyFilter, ariaLabel: 'Assembly', defaultValue: 'all', options: recordFilterOptions(dutyReports.map((report) => report.assemblyStatus), 'All assembly outcomes') },
        { value: mealsFilter, onChange: setMealsFilter, ariaLabel: 'Meals', defaultValue: 'all', options: recordFilterOptions(dutyReports.map((report) => report.mealsQuality), 'All meal ratings') },
        { value: followUpFilter, onChange: setFollowUpFilter, ariaLabel: 'Follow-up', defaultValue: 'all', options: [{ value: 'all', label: 'All follow-ups' }, { value: 'required', label: 'Action required' }, { value: 'none', label: 'None raised' }] },
      ]} />

      <section className="workspace-panel overflow-hidden">
        <div className="flex flex-col gap-1 border-b border-[#e8e8f2] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="dashboard-heading">Daily duty register</h3>
            <p className="dashboard-meta mt-1">{metrics.reviewed} reviewed report{metrics.reviewed === 1 ? '' : 's'} · select a report to read the full duty record.</p>
          </div>
          {metrics.submitted > 0 && <span className="dashboard-status w-fit">{metrics.submitted} pending supervisor review</span>}
        </div>

        {visibleReports.length === 0 ? <EmptyState embedded icon={EmptyIcon} title={dutyReports.length ? 'No matching duty reports' : 'No duty reports yet'} description={dutyReports.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={dutyReports.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setTeacherFilter('all'); setAssemblyFilter('all'); setMealsFilter('all'); setFollowUpFilter('all'); setStatusFilter('all'); }}>Clear search and filters</Button> : <Button variant="primary" onClick={() => setIsFormModalOpen(true)}>New report</Button>} /> : <div className="overflow-x-auto">
          <table className="dashboard-table w-full min-w-[910px] border-0 text-left text-xs sm:text-sm">
            <thead><tr><th className="p-3.5">Duty date</th><th className="p-3.5">Duty teacher</th><th className="p-3.5">Assembly</th><th className="p-3.5 text-right">Attendance</th><th className="p-3.5">Meals</th><th className="p-3.5">Follow-up</th><th className="p-3.5 text-center">Status</th>{isSupervisor && <th className="p-3.5 text-center">Action</th>}</tr></thead>
            <tbody className="text-[#45434f]">
              {visibleReports.map((report) => {
                const attendance = Math.round((report.studentAttendancePresent / report.studentAttendanceTotal) * 100);
                return <DrawerTableRow key={report.id} onOpen={() => setSelectedReport(report)} label={'Open duty report ' + report.id}>
                  <td className="p-3.5 font-mono text-xs text-[#45434f] tabular-nums">{report.date}</td>
                  <td className="p-3.5"><span className="flex items-center gap-2.5"><span className="dashboard-avatar shrink-0">{initials(report.teacherName)}</span><span className="font-semibold text-[#25232e]">{report.teacherName}</span></span></td>
                  <td className="p-3.5 font-medium">{report.assemblyStatus}</td>
                  <td className="p-3.5 text-right"><span className="font-mono font-semibold tabular-nums text-[#21845f]">{attendance}%</span><span className="ml-1 text-xs text-[#888692]">({report.studentAttendancePresent}/{report.studentAttendanceTotal})</span></td>
                  <td className="p-3.5">{report.mealsQuality}</td>
                  <td className="p-3.5"><span className={report.mattersForFollowUp ? 'font-medium text-[#9a6510]' : 'text-[#888692]'}>{report.mattersForFollowUp ? 'Action required' : 'None raised'}</span></td>
                  <td className="p-3.5 text-center"><Badge variant={reportStatus(report.status)}>{report.status}</Badge></td>
                  {isSupervisor && <td className="p-3.5 text-center">{report.status === 'Submitted' && <Button variant="secondary" size="sm" icon={<UserCheck size={14} />} onClick={(event) => { event.stopPropagation(); openReview(report); }}>Review</Button>}</td>}
                </DrawerTableRow>;
              })}
            </tbody>
          </table>
        </div>}
      </section>

      <DetailDrawer isOpen={!!selectedReport && !isReviewModalOpen} onClose={() => setSelectedReport(null)} ariaLabel="Duty report details" title="Duty report details">
        {selectedReport && (() => {
          const attendance = Math.round((selectedReport.studentAttendancePresent / selectedReport.studentAttendanceTotal) * 100);
          return <div className="space-y-5">
            <div className="student-record-hero"><div className="flex min-w-0 items-center gap-3"><span className="dashboard-avatar h-12 w-12 shrink-0 text-sm">{initials(selectedReport.teacherName)}</span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-semibold tracking-[-0.03em] text-[#25232e]">{selectedReport.date}</h2><Badge variant={reportStatus(selectedReport.status)} size="sm">{selectedReport.status}</Badge></div><p className="mt-2 text-sm text-[#6f6d78]">Submitted by {selectedReport.teacherName}</p></div></div></div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><DetailMetric label="Student attendance" value={`${attendance}%`} accent="blue" icon={<Users aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /><DetailMetric label="Assembly" value={selectedReport.assemblyStatus} accent="yellow" icon={<ClipboardCheck aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /><DetailMetric label="Meal service" value={selectedReport.mealsQuality} accent="lilac" icon={<Coffee aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /></div>
            <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><ClipboardCheck size={14} /></span>Daily observations</h3><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Assembly notes</dt><dd>{selectedReport.assemblyNotes}</dd></div><div className="student-record-data-item"><dt>Lessons</dt><dd>{selectedReport.lessonsConductedPlanned ? 'Conducted as planned' : 'Variations reported'} — {selectedReport.lessonsNotes}</dd></div><div className="student-record-data-item"><dt>Attendance</dt><dd className="font-mono">{selectedReport.studentAttendancePresent} present / {selectedReport.studentAttendanceTotal} total</dd></div><div className="student-record-data-item"><dt>Teachers absent</dt><dd>{selectedReport.teachersAbsent.length ? selectedReport.teachersAbsent.join(', ') : 'None reported'}</dd></div><div className="student-record-data-item"><dt>Meal service</dt><dd>{selectedReport.mealsNotes}</dd></div></dl></section>
            <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><GraduationCap size={14} /></span>Operations and follow-up</h3><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Deliveries received</dt><dd>{selectedReport.itemsReceivedOrPurchased || 'None reported'}</dd></div><div className="student-record-data-item"><dt>Events and activities</dt><dd>{selectedReport.eventsOrActivities || 'None reported'}</dd></div><div className="student-record-data-item"><dt>Incidents or concerns</dt><dd>{selectedReport.incidentsOrConcerns || 'None reported'}</dd></div><div className="student-record-data-item"><dt>Action taken</dt><dd>{selectedReport.actionsTaken || 'None reported'}</dd></div><div className="student-record-data-item"><dt>Matters for follow-up</dt><dd className={selectedReport.mattersForFollowUp ? 'font-medium text-[#9a6510]' : ''}>{selectedReport.mattersForFollowUp || 'None raised'}</dd></div></dl><p className="mt-4 border-t border-[#e8e8f2] pt-4 text-sm leading-relaxed text-[#45434f]"><span className="font-semibold text-[#25232e]">Overall summary: </span>{selectedReport.overallSummary}</p></section>
            {selectedReport.reviewedBy && <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><ShieldCheck size={14} /></span>Supervisor endorsement</h3><p className="mt-3 text-sm font-semibold text-[#25232e]">Reviewed by {selectedReport.reviewedBy}</p><p className="mt-1 text-sm leading-relaxed text-[#6f6d78]">{selectedReport.reviewComments}</p></section>}
            {isSupervisor && selectedReport.status === 'Submitted' && <div className="flex justify-end"><Button variant="primary" size="md" icon={<UserCheck size={16} />} onClick={() => setIsReviewModalOpen(true)}>Review this report</Button></div>}
          </div>;
        })()}
      </DetailDrawer>

      <DutyReportFormModal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} />
      <Modal isOpen={isReviewModalOpen} onClose={() => setIsReviewModalOpen(false)} title="Supervisor review" subtitle="Endorse observations and record any follow-up direction."><form onSubmit={handleReviewSubmit} className="space-y-4"><FormField label="Supervisor comments and directives" labelClassName="mb-1 block text-xs font-semibold text-stone-700"><textarea required rows={4} value={reviewComments} onChange={(event) => setReviewComments(event.target.value)} className="w-full rounded-xl border border-stone-200 p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></FormField><div className="flex justify-end gap-2 border-t border-stone-100 pt-3"><Button type="button" variant="outline" onClick={() => setIsReviewModalOpen(false)}>Cancel</Button><Button type="submit" variant="primary" icon={<CheckCircle size={15} />}>Approve and endorse</Button></div></form></Modal>
    </div>
  );
};
