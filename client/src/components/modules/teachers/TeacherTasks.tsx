import { EmptyState } from '../../common/EmptyState';
import React, { useState } from 'react';
import { CheckSquare, Plus, CheckCircle, Clock, AlertTriangle, FileText, UserCheck, ClipboardCheck, UserRound } from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { StaffTask } from '../../../types';
import { Button } from '../../common/Button';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { recordFilterOptions } from '../../common/recordFilterOptions';
import { FormField } from '../../common/FormField';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { DetailDrawer } from '../../common/DetailDrawer';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { AttachmentUpload } from '../../common/AttachmentUpload';

export const TeacherTasks: React.FC = () => {
  const { staffTasks, teachers, addStaffTask, updateStaffTaskStatus } = useData();
  const { currentUser, activeRole } = useAuth();

  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [assignedTeacherId, setAssignedTeacherId] = useState(teachers[0]?.id || '');
  const [priority, setPriority] = useState<StaffTask['priority']>('High');
  const [deadline, setDeadline] = useState('2026-03-25');

  // Evidence / Submission state
  const [selectedTask, setSelectedTask] = useState<StaffTask | null>(null);
  const [viewTask, setViewTask] = useState<StaffTask | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [evidenceFileName, setEvidenceFileName] = useState('');
  const [evidenceNotes, setEvidenceNotes] = useState('');

  const isSupervisor =
    activeRole === 'school_admin' ||
    activeRole === 'head_teacher' ||
    activeRole === 'academic_officer';

  const visibleTasks = staffTasks.filter((task) => {
    const search = query.trim().toLowerCase();
    return (!search || [task.title, task.description, task.assignedToTeacherName, task.assignedBy, task.deadline, task.evidenceFileName ?? ''].some((value) => value.toLowerCase().includes(search))) && (statusFilter === 'all' || task.status === statusFilter) && (priorityFilter === 'all' || task.priority === priorityFilter) && (assigneeFilter === 'all' || task.assignedToTeacherName === assigneeFilter);
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const t = teachers.find((tch) => tch.id === assignedTeacherId);
    if (!taskTitle || !t) return;

    addStaffTask({
      title: taskTitle,
      description: taskDesc,
      assignedToTeacherId: t.id,
      assignedToTeacherName: t.fullName,
      assignedBy: currentUser.name,
      priority,
      deadline,
    });

    setIsAssignModalOpen(false);
    setTaskTitle('');
    setTaskDesc('');
  };

  const handleSubmitEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;

    updateStaffTaskStatus(
      selectedTask.id,
      'Submitted',
      evidenceFileName || 'Task_Evidence_Report.pdf',
      evidenceNotes || 'Task completed as requested with deliverables attached.'
    );

    setIsSubmitModalOpen(false);
    alert('Task evidence submitted for supervisor approval.');
  };

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <div className="workspace-page-header">
        <div>
          <h2 className="workspace-page-title">Staff tasks</h2>
          <p className="workspace-page-description">Assign duties, review supporting evidence and close approved work.</p>
        </div>

        {isSupervisor && (
          <Button
            variant="primary"
            size="md"
            icon={<Plus size={16} />}
            onClick={() => {
              setAssignedTeacherId(teachers[0]?.id || '');
              setIsAssignModalOpen(true);
            }}
          >
            New Task
          </Button>
        )}
      </div>

      <DataExplorerToolbar searchValue={query} onSearchChange={setQuery} searchPlaceholder="Search task, staff, deadline or evidence..." searchAriaLabel="Search staff tasks" filterOptions={[
        { value: statusFilter, onChange: setStatusFilter, ariaLabel: 'Status', defaultValue: 'all', options: recordFilterOptions(staffTasks.map((task) => task.status), 'All statuses') },
        { value: priorityFilter, onChange: setPriorityFilter, ariaLabel: 'Priority', defaultValue: 'all', options: recordFilterOptions(staffTasks.map((task) => task.priority), 'All priorities') },
        { value: assigneeFilter, onChange: setAssigneeFilter, ariaLabel: 'Assigned staff', defaultValue: 'all', options: recordFilterOptions(staffTasks.map((task) => task.assignedToTeacherName), 'All staff') },
      ]} />

      <div className="workspace-panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#e8e8f2] px-5 py-4"><div><h3 className="dashboard-heading">Task register</h3><p className="dashboard-meta mt-1">{staffTasks.length} active task{staffTasks.length === 1 ? '' : 's'} across the staff team.</p></div></div>

        {visibleTasks.length === 0 ? <EmptyState embedded icon={CheckSquare} title={staffTasks.length ? 'No matching tasks' : 'No tasks yet'} description={staffTasks.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={staffTasks.length ? <Button variant="secondary" onClick={() => { setQuery(''); setStatusFilter('all'); setPriorityFilter('all'); setAssigneeFilter('all'); }}>Clear search and filters</Button> : isSupervisor ? <Button variant="primary" onClick={() => setIsAssignModalOpen(true)}>Assign task</Button> : undefined} /> : <div className="overflow-x-auto">
          <table className="dashboard-table w-full min-w-[940px] border-0 text-left">
            <thead><tr><th className="px-4 py-3">Task</th><th className="px-3 py-3 text-center">Priority</th><th className="px-3 py-3">Assigned to</th><th className="px-3 py-3">Deadline</th><th className="px-3 py-3">Evidence / feedback</th><th className="px-3 py-3 text-center">Status</th><th className="px-4 py-3 text-right">Action</th></tr></thead>
            <tbody>{visibleTasks.map((task) => (
              <DrawerTableRow key={task.id} onOpen={() => setViewTask(task)} label={'Open task ' + task.id} className="align-top text-xs text-[#45434f]">
                <td className="px-4 py-3"><b className="block font-semibold text-[#25232e]">{task.title}</b><p className="mt-1 max-w-[18rem] leading-relaxed text-[#6f6d78]">{task.description}</p></td>
                <td className="px-3 py-3 text-center"><Badge variant={task.priority === 'High' ? 'danger' : task.priority === 'Medium' ? 'warning' : 'neutral'} size="sm">{task.priority}</Badge></td>
                <td className="px-3 py-3"><b className="block font-medium">{task.assignedToTeacherName}</b><span className="dashboard-meta">By {task.assignedBy}</span></td>
                <td className="px-3 py-3 font-mono text-[11px] font-semibold text-[#6f6d78]">{task.deadline}</td>
                <td className="max-w-[15rem] px-3 py-3">{task.evidenceFileName ? <><span className="flex items-center gap-1 font-medium text-[#5c4e98]"><FileText size={13} />{task.evidenceFileName}</span>{task.evidenceNotes && <p className="mt-1 leading-relaxed text-[#6f6d78]">{task.evidenceNotes}</p>}{task.supervisorComments && <p className="mt-1 leading-relaxed text-[#21845f]">{task.supervisorComments}</p>}</> : <span className="dashboard-meta">No evidence submitted</span>}</td>
                <td className="px-3 py-3 text-center"><Badge variant={task.status === 'Approved' ? 'success' : task.status === 'Submitted' ? 'info' : 'warning'} size="sm">{task.status}</Badge></td>
                <td className="px-4 py-3"><span className="flex justify-end">{task.status !== 'Approved' && task.status !== 'Submitted' && <Button variant="ghost" size="sm" icon={<FileText size={14} />} onClick={(event) => { event.stopPropagation(); setSelectedTask(task); setIsSubmitModalOpen(true); }}>Submit</Button>}{isSupervisor && task.status === 'Submitted' && <Button variant="success" size="sm" icon={<CheckCircle size={14} />} onClick={(event) => { event.stopPropagation(); const comments = prompt('Enter supervisor sign-off feedback:') || 'Deliverables verified and accepted.'; updateStaffTaskStatus(task.id, 'Approved', undefined, undefined, comments); }}>Approve</Button>}</span></td>
              </DrawerTableRow>
            ))}</tbody>
          </table>
        </div>}
      </div>

      <DetailDrawer isOpen={!!viewTask} onClose={() => setViewTask(null)} ariaLabel="Task details" title="Task details">
        {viewTask && <div className="space-y-5">
          <div className="student-record-hero">
            <div className="min-w-0"><div className="flex items-center gap-2"><h2 className="truncate text-xl font-semibold tracking-[-0.03em] text-[#25232e]">{viewTask.title}</h2><Badge variant={viewTask.status === 'Approved' ? 'success' : viewTask.status === 'Submitted' ? 'info' : 'warning'} size="sm">{viewTask.status}</Badge></div><p className="mt-2 text-sm leading-relaxed text-[#6f6d78]">{viewTask.description}</p></div>
          </div>
          <div className="grid grid-cols-3 gap-3"><div className="dashboard-metric-pink relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Priority</span><strong className="relative z-10 mt-1 block text-base">{viewTask.priority}</strong><AlertTriangle aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div><div className="dashboard-metric-yellow relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Deadline</span><strong className="relative z-10 mt-1 block font-mono text-[13px]">{viewTask.deadline}</strong><Clock aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div><div className="dashboard-metric-blue relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Progress</span><strong className="relative z-10 mt-1 block text-base">{viewTask.status}</strong><ClipboardCheck aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div></div>
          <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><UserRound size={14} /></span>Assignment details</h3><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Assigned to</dt><dd>{viewTask.assignedToTeacherName}</dd></div><div className="student-record-data-item"><dt>Assigned by</dt><dd>{viewTask.assignedBy}</dd></div><div className="student-record-data-item"><dt>Priority</dt><dd><Badge variant={viewTask.priority === 'High' ? 'danger' : viewTask.priority === 'Medium' ? 'warning' : 'neutral'} size="sm">{viewTask.priority}</Badge></dd></div><div className="student-record-data-item"><dt>Deadline</dt><dd className="font-mono"><Clock size={13} className="mr-1.5 text-[#888692]" />{viewTask.deadline}</dd></div></dl></section>
          <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><ClipboardCheck size={14} /></span>Evidence and review</h3><div className="pt-3 text-sm">{viewTask.evidenceFileName ? <><p className="flex items-center gap-1.5 font-medium text-[#5c4e98]"><FileText size={15} />{viewTask.evidenceFileName}</p>{viewTask.evidenceNotes && <p className="mt-2 text-[#6f6d78]">{viewTask.evidenceNotes}</p>}{viewTask.supervisorComments && <p className="mt-3 border-t border-[#e8e8f2] pt-3 text-[#21845f]">{viewTask.supervisorComments}</p>}</> : <p className="text-[#888692]">No supporting evidence has been submitted.</p>}</div></section>
        </div>}
      </DetailDrawer>

      {/* Assign Task Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="Assign Staff Task"
        subtitle="Set task description, deadline, priority, and designated staff member"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <FormField label="Task Title" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><input
              type="text"
              required
              placeholder="e.g. Prepare Class 4 Mid-Term Assessment Papers"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            /></FormField>

          <FormField label="Description &amp; Deliverables" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><textarea
              required
              rows={3}
              placeholder="Detail required work and expectations..."
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            /></FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Assign to Staff Member" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><select
                value={assignedTeacherId}
                onChange={(e) => setAssignedTeacherId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName} ({t.assignedSubjects.join(', ')})
                  </option>
                ))}
              </select></FormField>

            <FormField label="Priority" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select></FormField>
          </div>

          <FormField label="Deadline Date" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            /></FormField>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <Button type="button" variant="outline" onClick={() => setIsAssignModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Assign Task
            </Button>
          </div>
        </form>
      </Modal>

      {/* Submit Evidence Modal */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Submit Task Deliverable"
        subtitle="Attach supporting work files and notes for supervisor review"
      >
        <form onSubmit={handleSubmitEvidence} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Supporting Document File</label>
            <input
              type="text"
              required
              placeholder="e.g. Assessment_Marks_Class4.xlsx"
              value={evidenceFileName}
              onChange={(e) => setEvidenceFileName(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm font-mono focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <FormField label="Submission Notes" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><textarea
              rows={3}
              placeholder="Explain how the deliverables were achieved..."
              value={evidenceNotes}
              onChange={(e) => setEvidenceNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            /></FormField>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <Button type="button" variant="outline" onClick={() => setIsSubmitModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit for Review
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
