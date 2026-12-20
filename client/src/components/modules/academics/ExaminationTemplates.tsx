import React, { useState } from 'react';
import {
  FileText,
  Plus,
  CheckCircle2,
  Clock,
  Layers,
  Award,
  ChevronRight,
  BookOpen,
  Calendar,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { WorkspacePageHeader } from '../../common/WorkspacePageHeader';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { EmptyState } from '../../common/EmptyState';
import { FormField } from '../../common/FormField';
import { FormSection, FormGrid, FormSummary, FormActions } from '../../common/FormLayout';
import { ExaminationTemplate, ExamSectionTemplate, SchoolSection } from '../../../types';

export const ExaminationTemplates: React.FC = () => {
  const { examTemplates, addExamTemplate, updateExamTemplate, reviewExamTemplate } = useData();
  const { currentUser } = useAuth();

  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTemplateForReview, setSelectedTemplateForReview] = useState<ExaminationTemplate | null>(null);
  const [viewingTemplate, setViewingTemplate] = useState<ExaminationTemplate | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formAcademicYear, setFormAcademicYear] = useState('2026');
  const [formTerm, setFormTerm] = useState('Term 1');
  const [formSection, setFormSection] = useState<SchoolSection>('primary');
  const [formClasses, setFormClasses] = useState('Standard 4, Standard 5, Standard 6, Standard 7');
  const [formSubjects, setFormSubjects] = useState('Mathematics, English, Kiswahili, Science, Social Studies');
  
  // Sections configuration
  const [sections, setSections] = useState<ExamSectionTemplate[]>([
    {
      sectionId: 'section_1',
      title: 'Section I: Multiple Choice & Objective Questions',
      instructions: 'Answer all questions in this section. Each question carries equal marks.',
      maxMarks: 20,
      questionCount: 20,
    },
    {
      sectionId: 'section_2',
      title: 'Section II: Short Answer & Structured Questions',
      instructions: 'Answer all questions showing clear working and explanations where required.',
      maxMarks: 40,
      questionCount: 8,
    },
    {
      sectionId: 'section_3',
      title: 'Section III: Extended Response & Essay Questions',
      instructions: 'Choose and answer any two questions from this section.',
      maxMarks: 20,
      questionCount: 3,
    },
    {
      sectionId: 'coursework',
      title: 'Continuous Assessment & Coursework',
      instructions: 'Derived from continuous assessment tests, homework, and practical project activities.',
      maxMarks: 20,
      questionCount: 4,
    },
  ]);

  const updateSectionField = (index: number, field: keyof ExamSectionTemplate, value: any) => {
    setSections((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const calculatedTotalMarks = sections.reduce((sum, s) => sum + (Number(s.maxMarks) || 0), 0);

  const handleCreateTemplate = (e: React.FormEvent, submitForReview: boolean = false) => {
    e.preventDefault();
    if (!formTitle.trim() || !formCode.trim()) {
      alert('Please provide an examination title and unique format code.');
      return;
    }

    const newTemplate: ExaminationTemplate = {
      id: `tmpl-${Date.now()}`,
      title: formTitle,
      code: formCode.toUpperCase(),
      academicYear: formAcademicYear,
      term: formTerm,
      applicableSection: formSection,
      applicableClasses: formClasses.split(',').map((c) => c.trim()).filter(Boolean),
      applicableSubjects: formSubjects.split(',').map((s) => s.trim()).filter(Boolean),
      totalMarks: calculatedTotalMarks,
      sections,
      status: submitForReview ? 'Pending Review' : 'Draft',
      createdBy: currentUser?.name || 'Administrator',
      createdDate: new Date().toISOString().split('T')[0],
    };

    addExamTemplate(newTemplate);
    setIsCreateModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormTitle('');
    setFormCode('');
    setFormAcademicYear('2026');
    setFormTerm('Term 1');
    setFormSection('primary');
  };

  const handleReview = (status: 'Approved' | 'Draft') => {
    if (!selectedTemplateForReview) return;
    reviewExamTemplate(selectedTemplateForReview.id, status, reviewNotes);
    setSelectedTemplateForReview(null);
    setReviewNotes('');
  };

  const filteredTemplates = examTemplates.filter((t) => {
    const matchesSection = selectedSection === 'all' || t.applicableSection === selectedSection || t.applicableSection === 'all';
    const matchesStatus = selectedStatus === 'all' || t.status === selectedStatus;
    const matchesSearch =
      searchQuery === '' ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.applicableClasses.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())) ||
      t.applicableSubjects.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSection && matchesStatus && matchesSearch;
  });

  const canApprove =
    currentUser?.roles.some((r) => ['school_admin', 'system_admin', 'academic_officer', 'head_teacher'].includes(r)) || false;

  return (
    <div className="space-y-6">
      <WorkspacePageHeader title="Examination templates" description="Create and review standard examination formats for each school section." actions={<Button variant="primary" icon={<Plus size={16} />} onClick={() => setIsCreateModalOpen(true)}>New exam template</Button>} />
      <DataExplorerToolbar searchValue={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder="Search code, title, class or subject..." searchAriaLabel="Search examination templates" filterOptions={[
        { value: selectedSection, onChange: setSelectedSection, ariaLabel: 'School section', defaultValue: 'all', options: [{ value: 'all', label: 'All sections' }, { value: 'primary', label: 'Primary' }, { value: 'secondary', label: 'Secondary' }, { value: 'pre_primary', label: 'Pre-primary' }] },
        { value: selectedStatus, onChange: setSelectedStatus, ariaLabel: 'Status', defaultValue: 'all', options: ['all', 'Approved', 'Pending Review', 'Draft', 'Archived'].map((value) => ({ value, label: value === 'all' ? 'All statuses' : value })) },
      ]} />
      {filteredTemplates.length === 0 && <EmptyState icon={FileText} title={examTemplates.length ? 'No matching examination templates' : 'No examination templates yet'} description={examTemplates.length ? 'Try a different search or clear the filters.' : 'Create a template to define an examination format.'} action={examTemplates.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedSection('all'); setSelectedStatus('all'); }}>Clear search and filters</Button> : <Button variant="primary" icon={<Plus size={14} />} onClick={() => setIsCreateModalOpen(true)}>New exam template</Button>} />}

      {/* Grid of Exam Templates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredTemplates.map((template) => {
          const isApproved = template.status === 'Approved';
          const isPending = template.status === 'Pending Review';

          return (
            <div
              key={template.id}
              className="workspace-panel flex flex-col justify-between overflow-hidden"
            >
              {/* Card Header */}
              <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-white">
                        {template.code}
                      </span>
                      <span className="text-xs text-slate-500">
                        {template.applicableSection.toUpperCase()} &bull; {template.academicYear} {template.term}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{template.title}</h3>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                      isApproved
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : isPending
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {isApproved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    {template.status}
                  </span>
                </div>
              </div>

              {/* Card Body: Section Architecture Breakdown */}
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Exam Section Breakdown:</span>
                  <span className="font-bold text-slate-900 bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100">
                    Total: {template.totalMarks} Marks (100%)
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {template.sections.map((sec) => (
                    <div
                      key={sec.sectionId}
                      className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 flex flex-col justify-between"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
                        {sec.sectionId.replace('_', ' ')}
                      </span>
                      <div className="mt-1">
                        <span className="text-lg font-black text-slate-800">{sec.maxMarks}</span>
                        <span className="text-[10px] text-slate-400 ml-0.5">pts</span>
                      </div>
                      <span className="text-[11px] text-slate-600 line-clamp-1 mt-0.5" title={sec.title}>
                        {sec.title}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Scope: Classes and Subjects */}
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium">Classes: </span>
                    <span className="text-slate-700 font-medium">{template.applicableClasses.join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Subjects: </span>
                    <span className="text-slate-700 font-medium">{template.applicableSubjects.join(', ')}</span>
                  </div>
                </div>

                {/* Audit / Review Info */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Author: {template.createdBy} &bull; {template.createdDate}</span>
                  {template.reviewedBy && (
                    <span className="text-emerald-600 font-medium">Approved by: {template.reviewedBy}</span>
                  )}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs flex items-center gap-1.5 cursor-pointer"
                  onClick={() => setViewingTemplate(template)}
                >
                  <FileText className="w-3.5 h-3.5" />
                  View Specification
                </Button>

                <div className="flex items-center gap-2">
                  {isPending && canApprove && (
                    <Button
                      variant="primary"
                      size="sm"
                      className="text-xs flex items-center gap-1 cursor-pointer"
                      onClick={() => {
                        setSelectedTemplateForReview(template);
                        setReviewNotes('');
                      }}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Review & Approve
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Specification View Modal */}
      {viewingTemplate && (
        <Modal
          isOpen={true}
          onClose={() => setViewingTemplate(null)}
          title={`Exam Template: ${viewingTemplate.title}`}
        >
          <div className="space-y-5 max-h-[75vh] overflow-y-auto pr-1">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div>
                <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Format Code</span>
                <p className="font-mono font-bold text-slate-900">{viewingTemplate.code}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Total Allocation</span>
                <p className="font-bold text-indigo-600">{viewingTemplate.totalMarks} Marks</p>
              </div>
              <div>
                <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Status</span>
                <p className="font-bold text-emerald-600">{viewingTemplate.status}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Detailed Section Rubrics</h4>
              {viewingTemplate.sections.map((sec, idx) => (
                <div key={sec.sectionId} className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 uppercase">
                      {sec.sectionId.replace('_', ' ')}
                    </span>
                    <span className="text-sm font-black text-slate-900">{sec.maxMarks} Marks ({((sec.maxMarks / viewingTemplate.totalMarks) * 100).toFixed(0)}%)</span>
                  </div>
                  <h5 className="font-bold text-slate-900 text-sm">{sec.title}</h5>
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <strong>Instructions to Students:</strong> {sec.instructions}
                  </p>
                  {sec.questionCount && (
                    <p className="text-[11px] text-slate-500">
                      Standard questions expected: <strong>{sec.questionCount} questions</strong>
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="outline" onClick={() => setViewingTemplate(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Review Modal */}
      {selectedTemplateForReview && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedTemplateForReview(null)}
          title={`Review Examination Template: ${selectedTemplateForReview.code}`}
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              You are conducting an academic board review for <strong>{selectedTemplateForReview.title}</strong>. Approved templates become active for teachers to set term assessments and final exams.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Academic Officer / Principal Review Notes:
              </label>
              <textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                rows={3}
                placeholder="Enter remarks, approval rationale, or instructions for moderation..."
                className="w-full text-xs p-3 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={() => handleReview('Draft')}
                className="text-red-600 border-red-200 hover:bg-red-50 text-xs"
              >
                Send Back for Revision
              </Button>
              <Button
                variant="primary"
                onClick={() => handleReview('Approved')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve & Standardize Format
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Create New Examination Template Modal */}
      {isCreateModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create Standard Examination Template"
          subtitle="Define the scope and marks for a standard examination format."
          maxWidth="2xl"
        >
          <form onSubmit={(e) => handleCreateTemplate(e, false)} className="space-y-6">
            <FormSection accent="pink" title="Template details" description="Give this format a clear name and code so staff can identify it.">
              <FormGrid>
                <FormField label="Template title *"><input required placeholder="e.g. Primary end of term" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} /></FormField>
                <FormField label="Format code *"><input required placeholder="e.g. PRI-STD-EOT-100" value={formCode} onChange={(e) => setFormCode(e.target.value)} /></FormField>
                <FormField label="School section"><select value={formSection} onChange={(e) => setFormSection(e.target.value as SchoolSection)}><option value="primary">Primary Division</option><option value="secondary">Secondary Division</option><option value="pre_primary">Pre-Primary (Early Childhood)</option><option value="all">All Divisions</option></select></FormField>
                <FormField label="Academic year"><input type="text" value={formAcademicYear} onChange={(e) => setFormAcademicYear(e.target.value)} /></FormField>
                <FormField label="Term"><select value={formTerm} onChange={(e) => setFormTerm(e.target.value)}><option value="Term 1">Term 1</option><option value="Term 2">Term 2</option><option value="Term 3">Term 3</option><option value="Annual">Annual Exam</option></select></FormField>
              </FormGrid>
            </FormSection>

            <FormSection accent="blue" title="Applicable classes and subjects" description="Separate each class and subject with a comma.">
              <FormGrid>
                <FormField label="Classes"><input value={formClasses} onChange={(e) => setFormClasses(e.target.value)} placeholder="e.g. Standard 4, Standard 5" /></FormField>
                <FormField label="Subjects"><input value={formSubjects} onChange={(e) => setFormSubjects(e.target.value)} placeholder="e.g. Mathematics, English" /></FormField>
              </FormGrid>
            </FormSection>

            <FormSection accent="lilac" title="Examination sections" description="Set the marks and instructions for each section and continuous coursework.">
              <FormSummary accent="blue" label="Total marks" value={`${calculatedTotalMarks} / 100`} detail="Combined section allocation" />
              <div className="space-y-3">
                {sections.map((section, idx) => (
                  <div key={section.sectionId} className="dashboard-surface-muted space-y-4 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-fg">{section.sectionId === 'coursework' ? 'Coursework & continuous assessment' : section.sectionId.replace('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())}</h4>
                      <span className="dashboard-meta">Section {idx + 1} of {sections.length}</span>
                    </div>
                    <FormGrid>
                      <FormField label="Section title"><input value={section.title} onChange={(e) => updateSectionField(idx, 'title', e.target.value)} placeholder="Section title" /></FormField>
                      <FormField label="Maximum marks"><input type="number" min="0" max="100" value={section.maxMarks} onChange={(e) => updateSectionField(idx, 'maxMarks', parseInt(e.target.value) || 0)} /></FormField>
                    </FormGrid>
                    <FormField label="Instructions for students"><textarea rows={2} value={section.instructions} onChange={(e) => updateSectionField(idx, 'instructions', e.target.value)} placeholder="Describe how students should answer this section" /></FormField>
                  </div>
                ))}
              </div>
            </FormSection>

            <FormActions>
              <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="secondary">Save as draft</Button>
              <Button type="button" variant="primary" onClick={(e) => handleCreateTemplate(e, true)}>Submit for review</Button>
            </FormActions>
          </form>
        </Modal>
      )}
    </div>
  );
};
