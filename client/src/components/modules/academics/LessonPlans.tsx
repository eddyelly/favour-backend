import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Paperclip,
  Download,
  Users,
  Award,
  Calendar,
  Layers,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { WorkspacePageHeader } from '../../common/WorkspacePageHeader';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { ChoiceSwitcher } from '../../common/FormLayout';
import { EmptyState } from '../../common/EmptyState';
import { TableScroll } from '../../common/TableScroll';
import { AttachmentUpload } from '../../common/AttachmentUpload';
import { LessonPlan, TeachingAid, Teacher } from '../../../types';

export const LessonPlans: React.FC = () => {
  const {
    lessonPlans,
    addLessonPlan,
    updateLessonPlan,
    reviewLessonPlan,
    teachers,
  } = useData();
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'plans' | 'assignments'>('plans');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedTeacher, setSelectedTeacher] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'Approved' | 'Submitted' | 'Draft' | 'Requires Revision'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Create / Upload Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPlanForReview, setSelectedPlanForReview] = useState<LessonPlan | null>(null);
  const [reviewRemarks, setReviewRemarks] = useState('');

  // Form State
  const [formSubject, setFormSubject] = useState('Mathematics');
  const [formClass, setFormClass] = useState('Grade 4 Blue');
  const [formTeacherId, setFormTeacherId] = useState(teachers[0]?.id || 'usr-3');
  const [formTerm, setFormTerm] = useState('Term 1');
  const [formWeek, setFormWeek] = useState(3);
  const [formTopic, setFormTopic] = useState('');
  const [formSubTopic, setFormSubTopic] = useState('');
  const [formDuration, setFormDuration] = useState(40);
  const [formCompetencies, setFormCompetencies] = useState('');
  const [formObjectives, setFormObjectives] = useState('');
  const [formActivities, setFormActivities] = useState('');
  const [formAssessment, setFormAssessment] = useState('');

  // Teaching Aids in Form
  const [formAids, setFormAids] = useState<TeachingAid[]>([]);
  const [newAidTitle, setNewAidTitle] = useState('');
  const [newAidType, setNewAidType] = useState<TeachingAid['type']>('Worksheet');
  const [newAidFile, setNewAidFile] = useState('');

  const isReviewer =
    currentUser.roles.includes('academic_officer') ||
    currentUser.roles.includes('head_teacher') ||
    currentUser.roles.includes('school_admin');

  // Existing Standard Subjects (No duplicates)
  const existingSubjects = [
    'Mathematics',
    'English Language',
    'Kiswahili',
    'Science & Technology',
    'Social Studies',
    'Civic & Moral Education',
    'Early Literacy',
    'Numeracy Activities',
    'Biology',
    'Physics',
    'Chemistry',
    'History',
    'Geography',
  ];

  // Existing Classes and Streams
  const existingClasses = [
    'Baby Class Stars',
    'Middle Class Sun',
    'Pre-Unit Moon',
    'Grade 1 Red',
    'Grade 2 Blue',
    'Grade 3 Yellow',
    'Grade 4 Blue',
    'Grade 5 Green',
    'Grade 6 Gold',
    'Grade 7 Purple',
    'Form 1 East',
    'Form 2 West',
    'Form 3 Arts',
    'Form 4 Science',
  ];

  // Filtered Lesson Plans
  const filteredPlans = lessonPlans.filter((plan) => {
    const matchSubject = selectedSubject === 'all' || plan.subject === selectedSubject;
    const matchClass = selectedClass === 'all' || plan.classGrade === selectedClass;
    const matchTeacher = selectedTeacher === 'all' || plan.teacherName.toLowerCase().includes(selectedTeacher.toLowerCase());
    const matchStatus = selectedStatus === 'all' || plan.status === selectedStatus;
    const matchQuery =
      !searchQuery ||
      plan.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (plan.subTopic && plan.subTopic.toLowerCase().includes(searchQuery.toLowerCase())) ||
      plan.teacherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plan.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSubject && matchClass && matchTeacher && matchStatus && matchQuery;
  });

  const handleAddAid = () => {
    if (!newAidTitle.trim() || !newAidFile.trim()) return;
    const aid: TeachingAid = {
      id: `ta-${Date.now()}`,
      title: newAidTitle.trim(),
      type: newAidType,
      urlOrFilename: newAidFile.trim(),
    };
    setFormAids([...formAids, aid]);
    setNewAidTitle('');
    setNewAidFile('');
  };

  const handleRemoveAid = (id: string) => {
    setFormAids(formAids.filter((a) => a.id !== id));
  };

  const handleSaveLessonPlan = (status: 'Draft' | 'Submitted') => {
    if (!formTopic.trim() || !formObjectives.trim()) {
      alert('Please fill in Topic and Learning Objectives.');
      return;
    }

    const assignedTeacher = teachers.find((t) => t.id === formTeacherId) || {
      fullName: currentUser.name,
      id: currentUser.id,
    };

    addLessonPlan({
      teacherId: assignedTeacher.id,
      teacherName: assignedTeacher.fullName,
      subject: formSubject,
      classGrade: formClass,
      term: formTerm,
      weekNumber: Number(formWeek),
      topic: formTopic.trim(),
      subTopic: formSubTopic.trim() || undefined,
      durationMinutes: Number(formDuration),
      competencies: formCompetencies.trim() || 'Core competency aligned with syllabus.',
      learningObjectives: formObjectives.trim(),
      teachingActivities: formActivities.trim() || 'Interactive class demonstration, guided practice, and evaluation.',
      assessmentMethods: formAssessment.trim() || 'Oral questioning and class exercise.',
      teachingAids: formAids,
      status,
    });

    setIsCreateModalOpen(false);
    setFormTopic('');
    setFormSubTopic('');
    setFormObjectives('');
    setFormActivities('');
    setFormAids([]);
    alert(`Lesson plan saved successfully (${status}).`);
  };

  const handleReviewSubmit = (status: 'Approved' | 'Requires Revision') => {
    if (!selectedPlanForReview) return;
    reviewLessonPlan(selectedPlanForReview.id, status, currentUser.name, reviewRemarks);
    setSelectedPlanForReview(null);
    setReviewRemarks('');
    alert(`Lesson plan marked as ${status}.`);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      <WorkspacePageHeader title="Lesson plans & teaching aids" description="Manage curriculum delivery, lesson plans and teacher assignments." actions={<Button variant="primary" icon={<Plus size={14} />} onClick={() => { setFormAids([]); setIsCreateModalOpen(true); }}>Upload lesson plan</Button>} />
      <ChoiceSwitcher label="Lesson planning views" value={activeTab} onChange={setActiveTab} options={[
        { value: 'plans', label: `Lesson plans (${lessonPlans.length})` },
        { value: 'assignments', label: `Teacher assignments (${teachers.length})` },
      ]} />

      {/* TAB 1: LESSON PLANS DIRECTORY */}
      {activeTab === 'plans' && (
        <div className="space-y-4">
          <DataExplorerToolbar searchValue={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder="Search topic, teacher or subject..." searchAriaLabel="Search lesson plans" filterOptions={[
            { value: selectedStatus, onChange: (value) => setSelectedStatus(value as typeof selectedStatus), ariaLabel: 'Status', defaultValue: 'all', options: ['all', 'Approved', 'Submitted', 'Requires Revision', 'Draft'].map((value) => ({ value, label: value === 'all' ? 'All statuses' : value })) },
            { value: selectedSubject, onChange: setSelectedSubject, ariaLabel: 'Subject', defaultValue: 'all', options: [{ value: 'all', label: 'All subjects' }, ...existingSubjects.map((value) => ({ value, label: value }))] },
            { value: selectedClass, onChange: setSelectedClass, ariaLabel: 'Class', defaultValue: 'all', options: [{ value: 'all', label: 'All classes' }, ...existingClasses.map((value) => ({ value, label: value }))] },
            { value: selectedTeacher, onChange: setSelectedTeacher, ariaLabel: 'Teacher', defaultValue: 'all', options: [{ value: 'all', label: 'All teachers' }, ...teachers.map((teacher) => ({ value: teacher.fullName, label: teacher.fullName }))] },
          ]} />

          {/* Lesson Plans Grid */}
          <div className="space-y-4">
            {filteredPlans.length === 0 ? (
              <EmptyState icon={BookOpen} title={lessonPlans.length ? 'No matching lesson plans' : 'No lesson plans yet'} description={lessonPlans.length ? 'Try a different search or clear the filters.' : 'Upload a lesson plan to start the register.'} action={lessonPlans.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedSubject('all'); setSelectedClass('all'); setSelectedTeacher('all'); setSelectedStatus('all'); }}>Clear search and filters</Button> : <Button variant="primary" icon={<Plus size={14} />} onClick={() => { setFormAids([]); setIsCreateModalOpen(true); }}>Upload lesson plan</Button>} />
            ) : (
              filteredPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs space-y-4 hover:border-stone-300 transition-colors"
                >
                  {/* Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-stone-100">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {plan.subject}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-stone-700">
                          {plan.classGrade}
                        </span>
                        <span className="text-[11px] font-bold text-stone-500">
                          {plan.term} • Week {plan.weekNumber} ({plan.durationMinutes} mins)
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-stone-900">{plan.topic}</h3>
                      {plan.subTopic && (
                        <p className="text-xs text-stone-600 mt-0.5 font-medium">Subtopic: {plan.subTopic}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-start">
                      {plan.status === 'Approved' ? (
                        <Badge variant="success">Approved</Badge>
                      ) : plan.status === 'Submitted' ? (
                        <Badge variant="info">Pending Review</Badge>
                      ) : plan.status === 'Requires Revision' ? (
                        <Badge variant="warning">Requires Revision</Badge>
                      ) : (
                        <Badge variant="neutral">Draft</Badge>
                      )}

                      {isReviewer && plan.status === 'Submitted' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={<CheckCircle2 size={13} />}
                          onClick={() => {
                            setSelectedPlanForReview(plan);
                            setReviewRemarks('');
                          }}
                        >
                          Review
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1.5 p-3.5 rounded-xl bg-stone-50/70 border border-stone-200/60">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                        Learning Objectives &amp; Competencies
                      </span>
                      <p className="text-stone-800 leading-relaxed">{plan.learningObjectives}</p>
                      <p className="text-[11px] text-stone-500 pt-1">
                        <strong>Competency:</strong> {plan.competencies}
                      </p>
                    </div>

                    <div className="space-y-1.5 p-3.5 rounded-xl bg-stone-50/70 border border-stone-200/60">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                        Activities &amp; Assessment Strategy
                      </span>
                      <p className="text-stone-800 leading-relaxed">{plan.teachingActivities}</p>
                      <p className="text-[11px] text-stone-500 pt-1">
                        <strong>Assessment:</strong> {plan.assessmentMethods}
                      </p>
                    </div>
                  </div>

                  {/* Teaching Aids & Learning Materials Section */}
                  <div className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/70 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                        <Paperclip size={12} />
                        Supporting Teaching Aids &amp; Materials ({plan.teachingAids.length})
                      </span>
                      <span className="text-[10px] text-amber-700 font-medium">Digital resources</span>
                    </div>

                    {plan.teachingAids.length === 0 ? (
                      <p className="text-xs text-stone-400 italic">No teaching aids attached to this lesson plan.</p>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap">
                        {plan.teachingAids.map((aid) => (
                          <div
                            key={aid.id}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-amber-200 text-xs shadow-2xs"
                          >
                            <FileText size={13} className="text-amber-700" />
                            <div>
                              <span className="font-bold text-stone-900 block">{aid.title}</span>
                              <span className="text-[9px] text-stone-500 block">
                                {aid.type} • {aid.urlOrFilename}
                              </span>
                            </div>
                            <span className="ml-1 text-[10px] font-bold text-indigo-700 hover:underline cursor-pointer">
                              View
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer Info */}
                  <div className="flex items-center justify-between text-[11px] text-stone-500 pt-2 border-t border-stone-100 flex-wrap gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-[#161938] text-white flex items-center justify-center text-[10px] font-bold">
                        {plan.teacherName.charAt(0)}
                      </span>
                      <span>Prepared by: <strong className="text-stone-800">{plan.teacherName}</strong></span>
                      <span>• Submitted {plan.submissionDate}</span>
                    </div>

                    {plan.reviewedBy && (
                      <div className="text-emerald-700 font-semibold">
                        Approved by {plan.reviewedBy} on {plan.reviewDate}
                        {plan.reviewRemarks && <span className="text-stone-600 block text-[10px]">"{plan.reviewRemarks}"</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TEACHER CLASS & STREAM ASSIGNMENTS */}
      {activeTab === 'assignments' && (
        <div className="workspace-panel overflow-hidden p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-stone-900">Teacher Class &amp; Stream Assignment Register</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Teachers assigned to respective classes, streams, and subjects for lesson planning and curriculum accountability.
            </p>
          </div>

          {teachers.length === 0 ? <EmptyState embedded icon={Users} title="No teacher assignments yet" description="Teacher assignments will appear here when staff records are available." /> : <TableScroll>
            <table className="dashboard-table w-full min-w-[760px] text-left text-xs">
              <thead className="bg-stone-50 text-stone-700 font-bold uppercase tracking-wider text-[10px] border-b border-stone-200">
                <tr>
                  <th className="p-3">Staff ID</th>
                  <th className="p-3">Teacher Name</th>
                  <th className="p-3">Assigned Classes &amp; Streams</th>
                  <th className="p-3">Assigned Subjects</th>
                  <th className="p-3">Section</th>
                  <th className="p-3 text-center">Lesson Plans Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {teachers.map((t) => {
                  const teacherPlansCount = lessonPlans.filter((p) => p.teacherName.includes(t.fullName)).length;
                  return (
                    <tr key={t.id} className="hover:bg-stone-50/70">
                      <td className="p-3 font-mono font-bold text-[#161938]">{t.employeeNumber}</td>
                      <td className="p-3">
                        <span className="font-bold text-stone-900 block">{t.fullName}</span>
                        <span className="text-[10px] text-stone-400">{t.email}</span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1 flex-wrap">
                          {t.assignedClasses.map((cls) => (
                            <span key={cls} className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 text-stone-700 border border-stone-200">
                              {cls}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1 flex-wrap">
                          {t.assignedSubjects.map((sub) => (
                            <span key={sub} className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                              {sub}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3 font-semibold capitalize text-stone-600">
                        {t.section ? t.section.replace('_', ' ') : 'Primary'}
                      </td>
                      <td className="p-3 text-center font-bold font-mono text-stone-900">
                        {teacherPlansCount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableScroll>}
        </div>
      )}

      {/* CREATE / UPLOAD LESSON PLAN MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Upload / Create Lesson Plan"
        subtitle="Prepare weekly lesson outline with competencies, activities and attached teaching aids"
      >
        <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Subject</label>
              <select
                value={formSubject}
                onChange={(e) => setFormSubject(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938] bg-white font-bold"
              >
                {existingSubjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Class &amp; Stream</label>
              <select
                value={formClass}
                onChange={(e) => setFormClass(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938] bg-white font-bold"
              >
                {existingClasses.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Teacher</label>
              <select
                value={formTeacherId}
                onChange={(e) => setFormTeacherId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938] bg-white"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.fullName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Week Number</label>
              <input
                type="number"
                min={1}
                max={16}
                value={formWeek}
                onChange={(e) => setFormWeek(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-mono font-bold focus:ring-2 focus:ring-[#161938]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Duration (Minutes)</label>
              <input
                type="number"
                step={5}
                min={20}
                value={formDuration}
                onChange={(e) => setFormDuration(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-mono font-bold focus:ring-2 focus:ring-[#161938]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Main Topic</label>
            <input
              type="text"
              required
              placeholder="e.g. Fractions and Decimals, Descriptive Writing..."
              value={formTopic}
              onChange={(e) => setFormTopic(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Subtopic (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Equivalent Fractions using Visual Strips"
              value={formSubTopic}
              onChange={(e) => setFormSubTopic(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Learning Objectives (SMART)</label>
            <textarea
              required
              rows={2}
              placeholder="By the end of this lesson, pupils will be able to..."
              value={formObjectives}
              onChange={(e) => setFormObjectives(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Teaching &amp; Learning Activities</label>
            <textarea
              required
              rows={3}
              placeholder="Step 1: Introduction (5m)... Step 2: Demonstration (15m)... Step 3: Pupil Practice (15m)..."
              value={formActivities}
              onChange={(e) => setFormActivities(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938]"
            />
          </div>

          {/* Teaching Aids Section */}
          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5">
            <span className="text-xs font-bold text-stone-800 block">
              Attach Teaching Aids &amp; Learning Materials
            </span>

            {formAids.length > 0 && (
              <div className="space-y-1.5">
                {formAids.map((aid) => (
                  <div
                    key={aid.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-white border border-stone-200 text-xs"
                  >
                    <div>
                      <strong className="text-stone-900">{aid.title}</strong>
                      <span className="text-stone-500 ml-2">({aid.type} • {aid.urlOrFilename})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAid(aid.id)}
                      className="text-rose-600 hover:text-rose-800 text-[11px] font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <input
                type="text"
                placeholder="Aid Title (e.g. Fraction Strips)"
                value={newAidTitle}
                onChange={(e) => setNewAidTitle(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs bg-white"
              />
              <select
                value={newAidType}
                onChange={(e) => setNewAidType(e.target.value as any)}
                className="px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs bg-white"
              >
                <option value="Worksheet">Worksheet</option>
                <option value="Visual Aid">Visual Aid / Chart</option>
                <option value="Document">Lesson Guide Document</option>
                <option value="Presentation">Slide Presentation</option>
                <option value="Reference Link">Online Link / Video</option>
              </select>
            </div>

            <AttachmentUpload
              label="Attach Document or Chart (PNG, JPG, JPEG, PDF)"
              helperText="Allowed formats: PNG, JPG, JPEG, PDF"
              value={newAidFile}
              onChange={(name: string) => {
                setNewAidFile(name);
                if (!newAidTitle && name) {
                  setNewAidTitle(name.replace(/\.[^/.]+$/, ''));
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddAid}
              className="px-3 py-1 text-xs font-bold bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-lg cursor-pointer"
            >
              + Add Teaching Aid
            </button>
          </div>

          {/* Modal Actions */}
          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => handleSaveLessonPlan('Draft')}>
              Save Draft
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={() => handleSaveLessonPlan('Submitted')}>
              Submit for Approval
            </Button>
          </div>
        </div>
      </Modal>

      {/* REVIEW MODAL */}
      <Modal
        isOpen={!!selectedPlanForReview}
        onClose={() => setSelectedPlanForReview(null)}
        title="Review Lesson Plan"
        subtitle={selectedPlanForReview ? `${selectedPlanForReview.topic} (${selectedPlanForReview.subject} - ${selectedPlanForReview.classGrade})` : ''}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Reviewer Pedagogical Remarks &amp; Feedback
            </label>
            <textarea
              rows={3}
              placeholder="Add feedback for the teacher regarding timing, competencies, or resources..."
              value={reviewRemarks}
              onChange={(e) => setReviewRemarks(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <Button type="button" variant="outline" size="sm" onClick={() => setSelectedPlanForReview(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => handleReviewSubmit('Requires Revision')}
            >
              Request Changes
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => handleReviewSubmit('Approved')}
            >
              Approve Lesson Plan
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
