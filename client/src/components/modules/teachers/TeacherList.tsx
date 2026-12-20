import { EmptyState } from '../../common/EmptyState';
import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  DollarSign,
  Download,
  Mail,
  Phone,
  Upload,
  Users,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { LearningMaterial, Teacher } from '../../../types';
import { Button } from '../../common/Button';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { recordFilterOptions } from '../../common/recordFilterOptions';
import { FormField } from '../../common/FormField';
import { ChoiceSwitcher } from '../../common/FormLayout';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { SelectMenu } from '../../common/SelectMenu';
import { PointsAdjustmentModal } from './PointsAdjustmentModal';
import { AttachmentUpload, formatFileSize } from '../../common/AttachmentUpload';
import { DetailDrawer } from '../../common/DetailDrawer';
import { StaffPayrollRegister } from './StaffPayrollRegister';

const staffInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? ''}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`.toUpperCase();
};

export const TeacherList: React.FC = () => {
  const { teachers, learningMaterials, pointsAdjustments, uploadLearningMaterial } = useData();
  const { currentUser, activeRole } = useAuth();

  const [activeTab, setActiveTab] = useState<'directory' | 'payroll' | 'materials' | 'points_history'>('directory');
  const [query, setQuery] = useState('');
  const [firstFilter, setFirstFilter] = useState('all');
  const [secondFilter, setSecondFilter] = useState('all');
  const [isPointsModalOpen, setIsPointsModalOpen] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [viewTeacher, setViewTeacher] = useState<Teacher | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Upload Material state
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialSubject, setMaterialSubject] = useState('Mathematics');
  const [materialClass, setMaterialClass] = useState('Grade 4 Blue');
  const [materialTopic, setMaterialTopic] = useState('');
  const [materialFileName, setMaterialFileName] = useState('');
  const [materialFileSize, setMaterialFileSize] = useState('1.2 MB');
  const [materialType, setMaterialType] = useState<LearningMaterial['fileType']>('pdf');

  const search = query.trim().toLowerCase();
  const matches = (...values: string[]) => !search || values.some((value) => value.toLowerCase().includes(search));
  const visibleTeachers = teachers.filter((teacher) => matches(teacher.fullName, teacher.email, teacher.employeeNumber, ...teacher.assignedSubjects, ...teacher.assignedClasses, ...teacher.qualifications) && (firstFilter === 'all' || teacher.status === firstFilter) && (secondFilter === 'all' || teacher.assignedSubjects.includes(secondFilter)));
  const visibleMaterials = learningMaterials.filter((material) => matches(material.title, material.topic, material.teacherName, material.fileName, material.subject, material.classGrade) && (firstFilter === 'all' || material.subject === firstFilter) && (secondFilter === 'all' || material.classGrade === secondFilter));
  const visibleAdjustments = pointsAdjustments.filter((item) => matches(item.teacherName, item.category, item.reason, item.adjustedBy, item.date) && (firstFilter === 'all' || item.category === firstFilter) && (secondFilter === 'all' || item.teacherName === secondFilter));

  const isSupervisor =
    activeRole === 'school_admin' ||
    activeRole === 'head_teacher' ||
    activeRole === 'academic_officer';

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialTitle || !materialTopic || !materialFileName) return;

    uploadLearningMaterial({
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      title: materialTitle,
      subject: materialSubject,
      classGrade: materialClass,
      topic: materialTopic,
      fileType: materialType,
      fileName: materialFileName,
      fileSize: materialFileSize,
    });

    setIsUploadModalOpen(false);
    setMaterialTitle('');
    setMaterialTopic('');
    setMaterialFileName('');
    setMaterialFileSize('1.2 MB');
  };

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <div className="workspace-page-header">
        <div>
          <h2 className="workspace-page-title">Staff directory</h2>
          <p className="workspace-page-description">Review staff identities, learning resources and access-related activity.</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            icon={<Upload size={14} />}
            onClick={() => setIsUploadModalOpen(true)}
          >
            Upload
          </Button>
          {isSupervisor && (
            <Button
              variant="primary"
              size="sm"
              icon={<Award size={14} />}
              onClick={() => {
                setSelectedTeacherId(teachers[0]?.id || '');
                setIsPointsModalOpen(true);
              }}
            >
              Points
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <ChoiceSwitcher label="Staff views" value={activeTab} onChange={(value) => { setActiveTab(value as any); setQuery(''); setFirstFilter('all'); setSecondFilter('all'); }} options={[
        { value: 'directory', label: `Directory (${teachers.length})` },
        { value: 'payroll', label: `Salaries & Payroll` },
        { value: 'materials', label: `Materials (${learningMaterials.length})` },
        { value: 'points_history', label: `Performance Points Audit Log (${pointsAdjustments.length})` },
      ]} />

      <DataExplorerToolbar searchValue={query} onSearchChange={setQuery} searchPlaceholder={activeTab === 'directory' ? 'Search staff, assignments or qualifications...' : activeTab === 'materials' ? 'Search resources, topic or teacher...' : 'Search staff, reason, reviewer or date...'} searchAriaLabel="Search staff records" filterOptions={[
        { value: firstFilter, onChange: setFirstFilter, ariaLabel: activeTab === 'directory' ? 'Status' : activeTab === 'materials' ? 'Subject' : 'Category', defaultValue: 'all', options: activeTab === 'directory' ? recordFilterOptions(teachers.map((teacher) => teacher.status), 'All statuses') : activeTab === 'materials' ? recordFilterOptions(learningMaterials.map((material) => material.subject), 'All subjects') : recordFilterOptions(pointsAdjustments.map((item) => item.category), 'All categories') },
        { value: secondFilter, onChange: setSecondFilter, ariaLabel: activeTab === 'directory' ? 'Subject' : activeTab === 'materials' ? 'Class' : 'Staff member', defaultValue: 'all', options: activeTab === 'directory' ? recordFilterOptions(teachers.flatMap((teacher) => teacher.assignedSubjects), 'All subjects') : activeTab === 'materials' ? recordFilterOptions(learningMaterials.map((material) => material.classGrade), 'All classes') : recordFilterOptions(pointsAdjustments.map((item) => item.teacherName), 'All staff') },
      ]} />

      {/* TAB 1: TEACHER DIRECTORY */}
      {activeTab === 'directory' && (
        <div className="workspace-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#e8e8f2] px-5 py-4">
            <div>
              <h3 className="dashboard-heading">Staff register</h3>
              <p className="dashboard-meta mt-1">Active teaching staff, subject assignments and performance points.</p>
            </div>
            <span className="dashboard-meta font-semibold">{teachers.length} staff members</span>
          </div>
          {visibleTeachers.length === 0 ? <EmptyState embedded icon={Users} title={teachers.length ? 'No matching staff members' : 'No staff members yet'} description={teachers.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={teachers.length ? <Button variant="secondary" onClick={() => { setQuery(''); setFirstFilter('all'); setSecondFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <div className="overflow-x-auto">
            <table className="dashboard-table w-full min-w-[820px] border-0 text-left">
              <thead><tr><th className="px-4 py-3">Staff member</th><th className="px-3 py-3">Employee no.</th><th className="px-3 py-3">Assignments</th><th className="px-3 py-3">Qualifications</th><th className="px-3 py-3 text-right">Points</th><th className="px-4 py-3 text-right">Status / action</th></tr></thead>
              <tbody>{visibleTeachers.map((t) => (
                <DrawerTableRow key={t.id} onOpen={() => setViewTeacher(t)} label={'Open teacher ' + t.id} className="text-xs text-[#45434f]">
                  <td className="px-4 py-3"><span className="flex items-center gap-2.5"><span className="dashboard-avatar shrink-0">{staffInitials(t.fullName)}</span><span className="min-w-0"><b className="block font-semibold text-[#25232e]">{t.fullName}</b><span className="dashboard-meta block truncate">{t.email}</span></span></span></td>
                  <td className="px-3 py-3 font-mono text-[11px] font-semibold text-[#6f6d78]">{t.employeeNumber}</td>
                  <td className="px-3 py-3"><b className="block font-medium text-[#45434f]">{t.assignedSubjects.join(', ')}</b><span className="dashboard-meta">{t.assignedClasses.join(', ')}</span></td>
                  <td className="max-w-[13rem] truncate px-3 py-3 text-[#6f6d78]">{t.qualifications.join(' • ')}</td>
                  <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-[#5c4e98]">{t.currentPoints} pts</td>
                  <td className="px-4 py-3"><span className="flex items-center justify-end gap-2"><Badge variant="success" size="sm">{t.status}</Badge>{isSupervisor && <Button variant="ghost" size="sm" icon={<Award size={13} />} onClick={(event) => { event.stopPropagation(); setSelectedTeacherId(t.id); setIsPointsModalOpen(true); }}>Points</Button>}</span></td>
                </DrawerTableRow>
              ))}</tbody>
            </table>
          </div>}
        </div>
      )}

      <DetailDrawer isOpen={!!viewTeacher} onClose={() => setViewTeacher(null)} ariaLabel="Staff record" title="Staff record">
        {viewTeacher && <div className="space-y-5">
          <div className="student-record-hero"><div className="flex min-w-0 items-center gap-3"><span className="dashboard-avatar h-12 w-12 shrink-0 text-sm">{staffInitials(viewTeacher.fullName)}</span><div className="min-w-0"><div className="flex items-center gap-2"><h2 className="truncate text-xl font-semibold tracking-[-0.03em] text-[#25232e]">{viewTeacher.fullName}</h2><Badge variant={viewTeacher.status === 'Active' ? 'success' : 'warning'} size="sm">{viewTeacher.status}</Badge></div><p className="mt-1 font-mono text-[11px] text-[#6f6d78]">{viewTeacher.employeeNumber}</p></div></div></div>
          <div className="grid grid-cols-3 gap-3"><div className="dashboard-metric-lilac relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Performance points</span><strong className="relative z-10 mt-1 block font-mono text-2xl tracking-[-0.04em]">{viewTeacher.currentPoints}</strong><Award aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div><div className="dashboard-metric-blue relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Assigned classes</span><strong className="relative z-10 mt-1 block font-mono text-2xl tracking-[-0.04em]">{viewTeacher.assignedClasses.length}</strong><Users aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div><div className="dashboard-metric-yellow relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Subjects</span><strong className="relative z-10 mt-1 block font-mono text-2xl tracking-[-0.04em]">{viewTeacher.assignedSubjects.length}</strong><BookOpen aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div></div>
          <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><Mail size={14} /></span>Contact and role</h3><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Email address</dt><dd><Mail size={13} className="mr-1.5 shrink-0 text-[#888692]" />{viewTeacher.email}</dd></div><div className="student-record-data-item"><dt>Phone number</dt><dd><Phone size={13} className="mr-1.5 shrink-0 text-[#888692]" />{viewTeacher.phone}</dd></div><div className="student-record-data-item"><dt>School section</dt><dd>{viewTeacher.section?.replace('_', ' ') || 'All school'}</dd></div><div className="student-record-data-item"><dt>Additional roles</dt><dd>{viewTeacher.additionalRoles.length ? viewTeacher.additionalRoles.join(', ').replaceAll('_', ' ') : 'None assigned'}</dd></div></dl></section>
          <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><BookOpen size={14} /></span>Teaching assignment</h3><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Assigned classes</dt><dd>{viewTeacher.assignedClasses.join(', ')}</dd></div><div className="student-record-data-item"><dt>Subjects</dt><dd>{viewTeacher.assignedSubjects.join(', ')}</dd></div><div className="student-record-data-item sm:col-span-2"><dt>Qualifications</dt><dd>{viewTeacher.qualifications.join(' • ')}</dd></div></dl><div className="mt-4 flex items-center justify-between border-t border-[#e8e8f2] pt-3"><span className="dashboard-meta font-semibold">Performance points</span><span className="font-mono text-lg font-semibold text-[#5c4e98]">{viewTeacher.currentPoints} pts</span></div></section>
        </div>}
      </DetailDrawer>

      {/* TAB 2: LEARNING MATERIALS */}
      {activeTab === 'materials' && (
        <div className="workspace-panel overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-[#e8e8f2] px-5 py-4">
            <div><h3 className="dashboard-heading">Curriculum Materials &amp; Lesson Guides</h3><p className="dashboard-meta mt-1">Shared teaching resources by subject and class.</p></div>
            <Button
              variant="primary"
              size="sm"
              icon={<Upload size={14} />}
              onClick={() => setIsUploadModalOpen(true)}
            >
              Upload Material
            </Button>
          </div>

          {visibleMaterials.length === 0 ? <EmptyState embedded icon={BookOpen} title={learningMaterials.length ? 'No matching teaching resources' : 'No teaching resources yet'} description={learningMaterials.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={learningMaterials.length ? <Button variant="secondary" onClick={() => { setQuery(''); setFirstFilter('all'); setSecondFilter('all'); }}>Clear search and filters</Button> : <Button variant="primary" onClick={() => setIsUploadModalOpen(true)}>Upload material</Button>} /> : <div className="grid grid-cols-1 gap-px bg-[#e8e8f2] md:grid-cols-3">
            {visibleMaterials.map((mat) => (
              <div
                key={mat.id}
                className="flex flex-col justify-between space-y-3 bg-white px-5 py-4 transition-colors hover:bg-[#fafaff]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#f1efff] px-2 py-1 text-[10px] font-semibold text-[#5c4e98]">
                      {mat.subject}
                    </span>
                    <span className="dashboard-meta">{mat.classGrade}</span>
                  </div>
                  <h4 className="mt-3 text-sm font-semibold text-[#25232e]">{mat.title}</h4>
                  <p className="mt-1 text-xs font-medium text-[#45434f]">{mat.topic}</p>
                  <p className="mt-1.5 text-[10px] text-[#888692]">
                    Uploaded by {mat.teacherName} • {mat.fileSize}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[#e8e8f2] pt-3">
                  <span className="truncate font-mono text-[10px] text-[#888692]">{mat.fileName}</span>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      alert(`Downloading resource: ${mat.fileName}`);
                    }}
                    className="ml-3 flex shrink-0 items-center gap-1 text-xs font-semibold text-[#5c4e98] hover:underline"
                  >
                    <Download size={13} /> Download
                  </a>
                </div>
              </div>
            ))}
          </div>}
        </div>
      )}

      {/* TAB 2: SALARIES & PAYROLL */}
      {activeTab === 'payroll' && (
        <StaffPayrollRegister />
      )}

      {/* TAB 3: POINTS AUDIT LOG */}
      {activeTab === 'points_history' && (
        <div className="workspace-panel overflow-hidden">
          <div className="border-b border-[#e8e8f2] px-5 py-4"><h3 className="dashboard-heading">Performance Points Adjustment History</h3><p className="dashboard-meta mt-1">Supervisor-issued recognition and corrective adjustments.</p></div>
          {visibleAdjustments.length === 0 ? <EmptyState embedded icon={Award} title={pointsAdjustments.length ? 'No matching performance point adjustments' : 'No performance point adjustments yet'} description={pointsAdjustments.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={pointsAdjustments.length ? <Button variant="secondary" onClick={() => { setQuery(''); setFirstFilter('all'); setSecondFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <div className="overflow-x-auto">
            <table className="dashboard-table w-full min-w-[780px] border-0 text-left text-xs sm:text-sm">
              <thead className="workspace-table-head">
                <tr>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Staff Member</th>
                  <th className="p-3.5 text-center">Adjustment</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Mandatory Reason / Justification</th>
                  <th className="p-3.5">Adjusted By</th>
                </tr>
              </thead>
              <tbody className="text-[#45434f]">
                {visibleAdjustments.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3.5 text-[#6f6d78]">{p.date}</td>
                    <td className="p-3.5 font-semibold text-[#25232e]">{p.teacherName}</td>
                    <td className="p-3.5 text-center font-semibold tabular-nums">
                      <span className={p.points > 0 ? 'text-emerald-700' : 'text-rose-600'}>
                        {p.points > 0 ? `+${p.points}` : p.points} Pts
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="rounded-full bg-[#f6f5ff] px-2 py-1 text-[10px] font-semibold text-[#5c4e98]">
                        {p.category}
                      </span>
                    </td>
                    <td className="p-3.5 text-[#45434f]">{p.reason}</td>
                    <td className="p-3.5 font-medium text-[#6f6d78]">{p.adjustedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>}
        </div>
      )}

      {/* Points Adjustment Modal */}
      <PointsAdjustmentModal
        isOpen={isPointsModalOpen}
        onClose={() => setIsPointsModalOpen(false)}
        preselectedTeacherId={selectedTeacherId}
      />

      {/* Upload Material Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload Teaching Resource"
        subtitle="Share lesson guides, worksheets, and study notes with staff and students"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <FormField label="Resource Title" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><input
              type="text"
              required
              placeholder="e.g. Fractions & Decimal Visual Study Guide"
              value={materialTitle}
              onChange={(e) => setMaterialTitle(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            /></FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Subject</label>
              <SelectMenu
                value={materialSubject}
                onChange={setMaterialSubject}
                ariaLabel="Subject"
                className="w-full"
                options={[
                  { value: 'Mathematics', label: 'Mathematics' },
                  { value: 'English Language', label: 'English Language' },
                  { value: 'Science & Tech', label: 'Science & Tech' },
                  { value: 'Kiswahili', label: 'Kiswahili' },
                  { value: 'Social Studies', label: 'Social Studies' },
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Class / Grade</label>
              <SelectMenu
                value={materialClass}
                onChange={setMaterialClass}
                ariaLabel="Class or grade"
                className="w-full"
                options={[
                  { value: 'Grade 4 Blue', label: 'Grade 4 Blue' },
                  { value: 'Grade 5 Green', label: 'Grade 5 Green' },
                  { value: 'Grade 6 Gold', label: 'Grade 6 Gold' },
                ]}
              />
            </div>
          </div>

          <FormField label="Curriculum Topic" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><input
              type="text"
              required
              placeholder="e.g. Fractions and Equivalent Forms"
              value={materialTopic}
              onChange={(e) => setMaterialTopic(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            /></FormField>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">File Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Grade4_Math_Fractions_Guide.pdf"
              value={materialFileName}
              onChange={(e) => setMaterialFileName(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm font-mono focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <Button type="button" variant="outline" onClick={() => setIsUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Upload Resource
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
