import { EmptyState } from '../../common/EmptyState';
import React, { useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, CheckCircle2, Clock3, GraduationCap, Pencil, UserRound } from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { CurriculumTopic } from '../../../types';
import { Button } from '../../common/Button';
import { FormField } from '../../common/FormField';
import { FormChoiceGroup } from '../../common/FormLayout';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { Badge } from '../../common/Badge';
import { DetailDrawer } from '../../common/DetailDrawer';
import { Modal } from '../../common/Modal';
import { PageMetric } from '../../common/PageMetric';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { recordFilterOptions } from '../../common/recordFilterOptions';

const statusVariant = (status: CurriculumTopic['status']) => status === 'Completed' ? 'success' : status === 'Delayed' ? 'danger' : status === 'In Progress' ? 'info' : 'neutral';

const DetailMetric = ({ label, value, accent, icon }: { label: string; value: React.ReactNode; accent: 'blue' | 'yellow' | 'lilac'; icon: React.ReactNode }) => (
  <div className={`dashboard-metric-${accent} relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4`}>
    <span className="relative z-10 block text-[11px] font-semibold">{label}</span>
    <strong className="relative z-10 mt-1 block text-base">{value}</strong>
    {icon}
  </div>
);

export const CurriculumTracking: React.FC = () => {
  const { curriculumTopics, updateCurriculumTopic } = useData();
  const [selectedClass, setSelectedClass] = useState('Grade 4 Blue');
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [termFilter, setTermFilter] = useState('all');
  const [teacherFilter, setTeacherFilter] = useState('all');
  const [selectedTopic, setSelectedTopic] = useState<CurriculumTopic | null>(null);
  const [editingTopic, setEditingTopic] = useState<CurriculumTopic | null>(null);
  const [newStatus, setNewStatus] = useState<CurriculumTopic['status']>('Completed');
  const [delayReason, setDelayReason] = useState('');
  const [remarks, setRemarks] = useState('');

  const filteredTopics = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return curriculumTopics.filter((topic) => (selectedClass === 'all' || topic.classGrade === selectedClass) && (selectedSubject === 'all' || topic.subject === selectedSubject) && (statusFilter === 'all' || topic.status === statusFilter) && (termFilter === 'all' || topic.term === termFilter) && (teacherFilter === 'all' || topic.teacherName === teacherFilter) && (!query || [topic.topicTitle, topic.teacherName, topic.term, topic.status, topic.plannedCompletionDate, topic.actualCompletionDate ?? ''].some((value) => value.toLowerCase().includes(query))));
  }, [curriculumTopics, selectedClass, selectedSubject, searchQuery, statusFilter, termFilter, teacherFilter]);
  const metrics = useMemo(() => {
    const completed = filteredTopics.filter((topic) => topic.status === 'Completed').length;
    const delayed = filteredTopics.filter((topic) => topic.status === 'Delayed').length;
    const inProgress = filteredTopics.filter((topic) => topic.status === 'In Progress').length;
    return { completed, delayed, inProgress, completion: filteredTopics.length ? Math.round((completed / filteredTopics.length) * 100) : 0 };
  }, [filteredTopics]);

  const beginEdit = (topic: CurriculumTopic) => {
    setEditingTopic(topic);
    setNewStatus(topic.status);
    setDelayReason(topic.delayReason || '');
    setRemarks(topic.teacherRemarks || '');
  };

  const handleUpdate = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingTopic) return;
    updateCurriculumTopic(editingTopic.id, newStatus, delayReason || undefined, remarks || undefined);
    setEditingTopic(null);
  };

  return <div className="workspace-page space-y-5 animate-fadeIn">
    <header className="workspace-page-header">
      <div><h2 className="workspace-page-title">Curriculum tracking</h2><p className="workspace-page-description">Keep syllabus coverage visible, identify delays early, and record each teacher’s recovery plan.</p></div>
    </header>

    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Curriculum summary">
      <PageMetric label="Topics planned" value={filteredTopics.length} accent="blue" icon={<BookOpen aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      <PageMetric label="Completed" value={metrics.completed} accent="lilac" icon={<CheckCircle2 aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      <PageMetric label="In progress" value={metrics.inProgress} accent="yellow" icon={<Clock3 aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      <PageMetric label="Delayed" value={metrics.delayed} accent="lilac" icon={<AlertTriangle aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
    </section>

    <DataExplorerToolbar searchValue={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder="Search topic, teacher, term or date..." searchAriaLabel="Search curriculum" filterOptions={[
      { value: selectedClass, onChange: setSelectedClass, ariaLabel: 'Class', defaultValue: 'all', options: recordFilterOptions([...curriculumTopics.map((topic) => topic.classGrade), selectedClass === 'all' ? null : selectedClass], 'All classes') },
      { value: selectedSubject, onChange: setSelectedSubject, ariaLabel: 'Subject', defaultValue: 'all', options: recordFilterOptions([...curriculumTopics.map((topic) => topic.subject), selectedSubject === 'all' ? null : selectedSubject], 'All subjects') },
      { value: termFilter, onChange: setTermFilter, ariaLabel: 'Term', defaultValue: 'all', options: recordFilterOptions(curriculumTopics.map((topic) => topic.term), 'All terms') },
      { value: teacherFilter, onChange: setTeacherFilter, ariaLabel: 'Teacher', defaultValue: 'all', options: recordFilterOptions(curriculumTopics.map((topic) => topic.teacherName), 'All teachers') },
      { value: statusFilter, onChange: setStatusFilter, ariaLabel: 'Status', defaultValue: 'all', options: recordFilterOptions(curriculumTopics.map((topic) => topic.status), 'All statuses') },
    ]} />
    <section className="dashboard-surface-muted p-4" aria-label="Syllabus coverage"><div className="flex items-start justify-between gap-4"><div><span className="block text-xs font-semibold text-fg-2">Syllabus coverage</span><p className="mt-1 text-xs text-fg-3">{metrics.completed} of {filteredTopics.length} planned topics completed</p></div><strong className="font-mono text-xl font-bold leading-none text-fg tabular-nums">{metrics.completion}%</strong></div><div className="mt-3 h-2.5 overflow-hidden rounded-md border border-[#c6d4fa] bg-[#dbe5ff] p-[2px]"><div className="h-full rounded-[3px] bg-[#464d76] transition-[width] duration-300" style={{ width: `${metrics.completion}%` }} /></div></section>

    <section className="workspace-panel overflow-hidden">
      <div className="flex flex-col gap-1 border-b border-[#e8e8f2] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="dashboard-heading">Syllabus register</h3><p className="dashboard-meta mt-1">{selectedClass === 'all' ? 'All classes' : selectedClass} · {selectedSubject === 'all' ? 'All subjects' : selectedSubject} · select a topic to inspect its delivery record.</p></div>{metrics.delayed > 0 && <span className="w-fit text-xs font-semibold text-[#a34a50]">{metrics.delayed} topic{metrics.delayed === 1 ? '' : 's'} need support</span>}</div>
      {filteredTopics.length === 0 ? <EmptyState embedded icon={BookOpen} title={curriculumTopics.length ? 'No matching curriculum topics' : 'No curriculum topics yet'} description={curriculumTopics.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={curriculumTopics.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setStatusFilter('all'); setTermFilter('all'); setTeacherFilter('all'); setSelectedClass('all'); setSelectedSubject('all'); }}>Clear search and filters</Button> : undefined} /> : <div className="overflow-x-auto"><table className="dashboard-table w-full min-w-[870px] border-0 text-left text-xs sm:text-sm"><thead><tr><th className="p-3.5">Topic</th><th className="p-3.5">Term</th><th className="p-3.5">Teacher</th><th className="p-3.5">Planned completion</th><th className="p-3.5">Actual completion</th><th className="p-3.5 text-center">Status</th><th className="p-3.5 text-center">Action</th></tr></thead><tbody className="text-[#45434f]">{filteredTopics.map((topic) => <DrawerTableRow key={topic.id} onOpen={() => setSelectedTopic(topic)} label={'Open curriculum topic ' + topic.id}><td className="p-3.5 font-semibold text-[#25232e]">{topic.topicTitle}</td><td className="p-3.5">{topic.term}</td><td className="p-3.5">{topic.teacherName}</td><td className="p-3.5 font-mono text-xs tabular-nums">{topic.plannedCompletionDate}</td><td className="p-3.5 font-mono text-xs tabular-nums text-[#6f6d78]">{topic.actualCompletionDate || '—'}</td><td className="p-3.5 text-center"><Badge variant={statusVariant(topic.status)}>{topic.status}</Badge></td><td className="p-3.5 text-center"><Button variant="secondary" size="sm" icon={<Pencil size={14} />} onClick={(event) => { event.stopPropagation(); beginEdit(topic); }}>Update</Button></td></DrawerTableRow>)}</tbody></table></div>}
    </section>

    <DetailDrawer isOpen={!!selectedTopic && !editingTopic} onClose={() => setSelectedTopic(null)} ariaLabel="Curriculum topic details" title="Curriculum topic details">
      {selectedTopic && <div className="space-y-5">
        <div className="student-record-hero"><div className="flex min-w-0 items-center gap-3"><span className="student-section-icon h-12 w-12 shrink-0"><BookOpen size={21} /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-semibold tracking-[-0.03em] text-[#25232e]">{selectedTopic.topicTitle}</h2><Badge variant={statusVariant(selectedTopic.status)} size="sm">{selectedTopic.status}</Badge></div><p className="mt-2 text-sm text-[#6f6d78]">{selectedTopic.classGrade} · {selectedTopic.subject} · {selectedTopic.term}</p></div></div></div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><DetailMetric label="Planned date" value={selectedTopic.plannedCompletionDate} accent="blue" icon={<Clock3 aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /><DetailMetric label="Delivery status" value={selectedTopic.status} accent="yellow" icon={<GraduationCap aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /><DetailMetric label="Completed on" value={selectedTopic.actualCompletionDate || 'Not recorded'} accent="lilac" icon={<CheckCircle2 aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /></div>
        <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><UserRound size={14} /></span>Teaching assignment</h3><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Class / grade</dt><dd>{selectedTopic.classGrade}</dd></div><div className="student-record-data-item"><dt>Subject</dt><dd>{selectedTopic.subject}</dd></div><div className="student-record-data-item"><dt>Term</dt><dd>{selectedTopic.term}</dd></div><div className="student-record-data-item"><dt>Teacher</dt><dd>{selectedTopic.teacherName}</dd></div></dl></section>
        <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><AlertTriangle size={14} /></span>Delivery and recovery</h3><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Planned completion</dt><dd className="font-mono">{selectedTopic.plannedCompletionDate}</dd></div><div className="student-record-data-item"><dt>Actual completion</dt><dd className="font-mono">{selectedTopic.actualCompletionDate || 'Not recorded'}</dd></div>{selectedTopic.delayReason && <div className="student-record-data-item"><dt>Delay reason</dt><dd className="font-medium text-[#a34a50]">{selectedTopic.delayReason}</dd></div>}{selectedTopic.teacherRemarks && <div className="student-record-data-item"><dt>Recovery action</dt><dd>{selectedTopic.teacherRemarks}</dd></div>}</dl></section>
        <div className="flex justify-end"><Button variant="primary" size="md" icon={<Pencil size={16} />} onClick={() => beginEdit(selectedTopic)}>Update status</Button></div>
      </div>}
    </DetailDrawer>

    <Modal isOpen={!!editingTopic} onClose={() => setEditingTopic(null)} title="Update syllabus status" subtitle={editingTopic?.topicTitle}><form onSubmit={handleUpdate} className="space-y-4"><FormChoiceGroup label="Status" value={newStatus} onChange={setNewStatus} options={(['Completed', 'In Progress', 'Delayed', 'Planned'] as CurriculumTopic['status'][]).map((value) => ({ value, label: value }))} />{newStatus === 'Delayed' && <div><label className="mb-1 block text-xs font-semibold text-rose-700">Reason for delay <span className="text-rose-500">*</span></label><textarea rows={2} required placeholder="Explain the delay and the support needed..." value={delayReason} onChange={(event) => setDelayReason(event.target.value)} className="w-full rounded-xl border border-rose-200 bg-rose-50/20 p-2.5 text-xs focus:ring-2 focus:ring-rose-500" /></div>}<FormField label="Teacher remarks / recovery action" labelClassName="mb-1 block text-xs font-semibold text-stone-700"><input type="text" placeholder="e.g. Rescheduled practical session for next Tuesday" value={remarks} onChange={(event) => setRemarks(event.target.value)} className="w-full rounded-xl border border-stone-200 p-2.5 text-xs focus:ring-2 focus:ring-indigo-500" /></FormField><div className="flex justify-end gap-2 border-t border-stone-100 pt-3"><Button type="button" variant="outline" onClick={() => setEditingTopic(null)}>Cancel</Button><Button type="submit" variant="primary">Save status</Button></div></form></Modal>
  </div>;
};
