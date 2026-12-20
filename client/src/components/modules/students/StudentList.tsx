import React, { useState } from 'react';
import {
  Plus,
  CreditCard,
  ChevronRight,
  Upload,
  Users,
} from 'lucide-react';
import { Student } from '../../../types';
import { useData } from '../../../context/DataContext';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { SelectMenu } from '../../common/SelectMenu';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { TableScroll } from '../../common/TableScroll';
import { WorkspacePageHeader } from '../../common/WorkspacePageHeader';
import { StudentFormModal } from './StudentFormModal';
import { BulkUploadModal } from '../../common/BulkUploadModal';
import { EmptyState } from '../../common/EmptyState';

const studentInitials = (name: string) => {
  const nameParts = name.trim().split(/\s+/).filter(Boolean);
  const first = nameParts[0]?.[0] ?? '';
  const last = nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : '';
  return `${first}${last}`.toUpperCase();
};

interface StudentListProps {
  onSelectStudent: (student: Student) => void;
  onOpenPaymentModal: (studentId: string) => void;
}

export const StudentList: React.FC<StudentListProps> = ({
  onSelectStudent,
  onOpenPaymentModal,
}) => {
  const { students, addStudent, activeSection, getSectionForClass, sectionStats } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState<string>(() => (activeSection && activeSection !== 'all' ? activeSection : 'all'));
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedArrangement, setSelectedArrangement] = useState<string>('all');
  const [selectedFeeStatus, setSelectedFeeStatus] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(50);

  // Filter students
  const filteredStudents = students.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.admissionNumber.toLowerCase().includes(q) ||
      s.parentName.toLowerCase().includes(q) ||
      s.parentPhone.includes(q);

    const sSection = s.section || getSectionForClass(s.classGrade);
    const matchesSection = selectedSection === 'all' || sSection === selectedSection;
    const matchesClass = selectedClass === 'all' || s.classGrade === selectedClass;
    const matchesArrangement = selectedArrangement === 'all' || s.arrangement === selectedArrangement;
    const matchesFee =
      selectedFeeStatus === 'all' ||
      (selectedFeeStatus === 'cleared' && s.outstandingBalance === 0) ||
      (selectedFeeStatus === 'pending' && s.outstandingBalance > 0);

    return matchesQuery && matchesSection && matchesClass && matchesArrangement && matchesFee;
  });

  const classesList = Array.from(
    new Set(
      students
        .filter((s) => {
          if (selectedSection === 'all') return true;
          const sSec = s.section || getSectionForClass(s.classGrade);
          return sSec === selectedSection;
        })
        .map((s) => s.classGrade)
    )
  ).sort();

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <WorkspacePageHeader title="Student records" description="Search, review and maintain protected enrolment information." actions={<>
        <Button variant="outline" size="md" icon={<Upload size={16} />} onClick={() => setIsBulkUploadOpen(true)}>Bulk Import</Button>
        <Button variant="primary" size="md" icon={<Plus size={16} />} onClick={() => setIsAddModalOpen(true)} className="shadow-sm">Add Student</Button>
      </>} />

      {/* Division Selector Filter Bar */}
      <div className="workspace-tabs no-print">
        <button
          onClick={() => {
            setSelectedSection('all');
            setSelectedClass('all');
          }}
          className={`workspace-tab ${
            selectedSection === 'all' ? 'workspace-tab-active' : ''
          }`}
        >
          All ({students.length})
        </button>
        <button
          onClick={() => {
            setSelectedSection('pre_primary');
            setSelectedClass('all');
          }}
          className={`workspace-tab ${
            selectedSection === 'pre_primary' ? 'workspace-tab-active' : ''
          }`}
        >
          Pre-Primary ({sectionStats.prePrimaryCount})
        </button>
        <button
          onClick={() => {
            setSelectedSection('primary');
            setSelectedClass('all');
          }}
          className={`workspace-tab ${
            selectedSection === 'primary' ? 'workspace-tab-active' : ''
          }`}
        >
          Primary ({sectionStats.primaryCount})
        </button>
        <button
          onClick={() => {
            setSelectedSection('secondary');
            setSelectedClass('all');
          }}
          className={`workspace-tab ${
            selectedSection === 'secondary' ? 'workspace-tab-active' : ''
          }`}
        >
          Secondary ({sectionStats.secondaryCount})
        </button>
      </div>

      {/* Filter and Search Bar */}
      <DataExplorerToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search students..."
        searchAriaLabel="Search students"
        activeFilters={[
          ...(selectedClass !== 'all' ? [{ label: `Class: ${selectedClass}`, onRemove: () => setSelectedClass('all') }] : []),
          ...(selectedArrangement !== 'all' ? [{ label: `Arrangement: ${selectedArrangement === 'Neither' ? 'Day Scholar' : selectedArrangement === 'Transport' ? 'Bus' : selectedArrangement}`, onRemove: () => setSelectedArrangement('all') }] : []),
          ...(selectedFeeStatus !== 'all' ? [{ label: `Fees: ${selectedFeeStatus === 'cleared' ? 'Cleared' : 'Balance Due'}`, onRemove: () => setSelectedFeeStatus('all') }] : []),
        ]}
        onClearFilters={() => { setSelectedClass('all'); setSelectedArrangement('all'); setSelectedFeeStatus('all'); }}
        filters={
          <>
            {/* Class Filter */}
            <SelectMenu
              value={selectedClass}
              onChange={setSelectedClass}
              ariaLabel="Filter by class"
              options={[{ value: 'all', label: 'All Classes' }, ...classesList.map((classGrade) => ({ value: classGrade, label: classGrade }))]}
            />

            {/* Arrangement Filter */}
            <SelectMenu
              value={selectedArrangement}
              onChange={setSelectedArrangement}
              ariaLabel="Filter by arrangement"
              options={[{ value: 'all', label: 'All Boarding/Transit' }, { value: 'Transport', label: 'Bus' }, { value: 'Boarding', label: 'Boarding' }, { value: 'Neither', label: 'Day Scholar' }]}
              className="min-w-[11.5rem]"
            />

            {/* Fee Balance Filter */}
            <SelectMenu
              value={selectedFeeStatus}
              onChange={setSelectedFeeStatus}
              ariaLabel="Filter by fee status"
              options={[{ value: 'all', label: 'All Fees' }, { value: 'cleared', label: 'Cleared' }, { value: 'pending', label: 'Balance Due' }]}
            />
          </>
        }
      />

      {/* Student List Grid / Table */}
      <div className="workspace-panel overflow-hidden">
        <div className="p-3.5 sm:p-4 border-b border-stone-100 flex items-center justify-between">
          <span className="text-xs font-bold text-stone-700">
            {filteredStudents.length} Students
          </span>
        </div>

        {filteredStudents.length === 0 ? (
          <EmptyState embedded icon={Users} title={students.length ? 'No matching students' : 'No students registered yet'} description={students.length ? 'Try a different search or clear the filters.' : 'Add a student or import student records to get started.'} action={students.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedSection('all'); setSelectedClass('all'); setSelectedArrangement('all'); setSelectedFeeStatus('all'); }}>Clear search and filters</Button> : <Button variant="primary" icon={<Plus size={14} />} onClick={() => setIsAddModalOpen(true)}>Add student</Button>} />
        ) : (
          <TableScroll>
            <table className="dashboard-table w-full min-w-[840px] text-left">
              <thead><tr><th className="px-3 py-3 font-medium">Student</th><th className="px-2 py-3 font-medium">Class</th><th className="px-2 py-3 font-medium">Guardian</th><th className="px-2 py-3 font-medium">Arrangement</th><th className="px-2 py-3 text-right font-medium">Fee status</th><th className="px-3 py-3 text-right font-medium">Actions</th></tr></thead>
              <tbody>{filteredStudents.slice(0, visibleCount).map((s) => <DrawerTableRow key={s.id} onOpen={() => onSelectStudent(s)} label={`View ${s.fullName}`} className="text-[11px] text-[#45434f]"><td className="px-3 py-2.5"><span className="flex items-center gap-2.5"><span className="dashboard-avatar shrink-0">{studentInitials(s.fullName)}</span><span><b className="block font-semibold text-[#41404a]">{s.fullName}</b><span className="dashboard-meta">@{s.admissionNumber}</span></span></span></td><td className="px-2 py-2.5"><Badge variant="neutral" size="sm">{s.classGrade}</Badge></td><td className="px-2 py-2.5"><b className="block font-medium">{s.parentName}</b><span className="dashboard-meta">{s.parentPhone}</span></td><td className="px-2 py-2.5"><span className="rounded-full bg-[#f1e9ff] px-2 py-1 text-[10px] font-semibold text-[#6a47ad]">{s.arrangement === 'Neither' ? 'Day scholar' : s.arrangement}</span></td><td className="px-2 py-2.5 text-right">{s.outstandingBalance === 0 ? <span className="dashboard-status">● Cleared</span> : <span className="font-semibold text-neg">TZS {s.outstandingBalance.toLocaleString()}</span>}</td><td className="px-3 py-2.5"><span className="flex justify-end gap-1.5"><Button variant="secondary" size="sm" icon={<CreditCard size={13} />} onClick={(e) => { e.stopPropagation(); onOpenPaymentModal(s.id); }}>Pay</Button><Button variant="ghost" size="sm" icon={<ChevronRight size={16} />} onClick={(e) => { e.stopPropagation(); onSelectStudent(s); }}>View</Button></span></td></DrawerTableRow>)}</tbody>
            </table>
            {filteredStudents.length > visibleCount && (
              <div className="border-t border-line bg-[#fafaff] p-4 text-center">
                <Button variant="outline" size="sm" onClick={() => setVisibleCount((prev) => prev + 50)}>
                  Load More ({visibleCount} of {filteredStudents.length} pupils)
                </Button>
              </div>
            )}
          </TableScroll>
        )}
      </div>

      {/* Registration Modal */}
      <StudentFormModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        existingStudents={students}
        onSubmit={(newStudent) => {
          const created = addStudent(newStudent);
          onSelectStudent(created);
        }}
      />

      {/* Bulk Upload Modal */}
      <BulkUploadModal
        isOpen={isBulkUploadOpen}
        onClose={() => setIsBulkUploadOpen(false)}
        defaultTarget="students"
      />
    </div>
  );
};
