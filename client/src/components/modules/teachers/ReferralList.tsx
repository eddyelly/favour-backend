import { EmptyState } from '../../common/EmptyState';
import React, { useState } from 'react';
import { UserPlus, Plus, CheckCircle, ShieldCheck, AlertCircle, ArrowRight, UserRound, Phone, ClipboardCheck, GraduationCap, Award } from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { StudentReferral } from '../../../types';
import { Button } from '../../common/Button';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { recordFilterOptions } from '../../common/recordFilterOptions';
import { FormField } from '../../common/FormField';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { DetailDrawer } from '../../common/DetailDrawer';

const candidateInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? ''}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`.toUpperCase();
};

export const ReferralList: React.FC = () => {
  const { referrals, teachers, submitReferral, updateReferralStatus } = useData();
  const { currentUser, activeRole } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [teacherFilter, setTeacherFilter] = useState('all');
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [appliedClass, setAppliedClass] = useState('Grade 1 Red');
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [viewReferral, setViewReferral] = useState<StudentReferral | null>(null);

  const isSupervisor =
    activeRole === 'school_admin' ||
    activeRole === 'head_teacher' ||
    activeRole === 'academic_officer';

  const visibleReferrals = referrals.filter((referral) => {
    const search = query.trim().toLowerCase();
    return (!search || [referral.studentName, referral.parentName, referral.parentPhone, referral.referringTeacherName, referral.dateReferred].some((value) => value.toLowerCase().includes(search))) && (statusFilter === 'all' || referral.status === statusFilter) && (classFilter === 'all' || referral.appliedClass === classFilter) && (teacherFilter === 'all' || referral.referringTeacherName === teacherFilter);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName || !parentName || !parentPhone) return;

    // Check duplicate
    const exists = referrals.some(
      (r) => r.studentName.toLowerCase() === studentName.toLowerCase().trim()
    );
    if (exists) {
      alert(`A referral for student "${studentName}" already exists in the system.`);
      return;
    }

    submitReferral({
      referringTeacherId: currentUser.id,
      referringTeacherName: currentUser.name,
      studentName: studentName.trim(),
      parentName: parentName.trim(),
      parentPhone: parentPhone.trim(),
      appliedClass,
      evidenceNotes: evidenceNotes || 'Parent approached school after community recommendation.',
    });

    setIsModalOpen(false);
    setStudentName('');
    setParentName('');
    setParentPhone('');
    setEvidenceNotes('');
  };

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <div className="workspace-page-header">
        <div>
          <h2 className="workspace-page-title">Student referrals</h2>
          <p className="workspace-page-description">Track candidate students from staff referral through verification and enrolment.</p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          New Referral
        </Button>
      </div>

      <DataExplorerToolbar searchValue={query} onSearchChange={setQuery} searchPlaceholder="Search candidate, parent, teacher or date..." searchAriaLabel="Search referrals" filterOptions={[
        { value: statusFilter, onChange: setStatusFilter, ariaLabel: 'Status', defaultValue: 'all', options: recordFilterOptions(referrals.map((referral) => referral.status), 'All statuses') },
        { value: classFilter, onChange: setClassFilter, ariaLabel: 'Target class', defaultValue: 'all', options: recordFilterOptions(referrals.map((referral) => referral.appliedClass), 'All classes') },
        { value: teacherFilter, onChange: setTeacherFilter, ariaLabel: 'Referring teacher', defaultValue: 'all', options: recordFilterOptions(referrals.map((referral) => referral.referringTeacherName), 'All teachers') },
      ]} />

      <div className="workspace-panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#e8e8f2] px-5 py-4"><div><h3 className="dashboard-heading">Referral register</h3><p className="dashboard-meta mt-1">{referrals.length} submitted candidate{referrals.length === 1 ? '' : 's'} awaiting their next admission step.</p></div></div>

        {visibleReferrals.length === 0 ? <EmptyState embedded icon={UserPlus} title={referrals.length ? 'No matching referrals' : 'No referrals yet'} description={referrals.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={referrals.length ? <Button variant="secondary" onClick={() => { setQuery(''); setStatusFilter('all'); setClassFilter('all'); setTeacherFilter('all'); }}>Clear search and filters</Button> : <Button variant="primary" onClick={() => setIsModalOpen(true)}>New referral</Button>} /> : <div className="overflow-x-auto">
          <table className="dashboard-table w-full min-w-[840px] border-0 text-left text-xs sm:text-sm">
            <thead>
              <tr>
                <th className="p-3.5">Candidate Student</th>
                <th className="p-3.5">Target Class</th>
                <th className="p-3.5">Parent Contact</th>
                <th className="p-3.5">Referring Teacher</th>
                <th className="p-3.5">Referral Date</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-center">Incentive</th>
                {isSupervisor && <th className="p-3.5 text-center">Action</th>}
              </tr>
            </thead>
            <tbody className="text-[#45434f]">
              {visibleReferrals.map((r) => (
                <DrawerTableRow key={r.id} onOpen={() => setViewReferral(r)} label={'Open referral ' + r.id}>
                  <td className="p-3.5"><span className="flex items-center gap-2.5"><span className="dashboard-avatar shrink-0">{candidateInitials(r.studentName)}</span><span className="font-semibold text-[#25232e]">{r.studentName}</span></span></td>
                  <td className="p-3.5 text-[#45434f]">{r.appliedClass}</td>
                  <td className="p-3.5">
                    <div className="font-semibold">{r.parentName}</div>
                    <div className="text-xs text-[#888692]">{r.parentPhone}</div>
                  </td>
                  <td className="p-3.5 font-medium text-[#45434f]">{r.referringTeacherName}</td>
                  <td className="p-3.5 text-[#6f6d78]">{r.dateReferred}</td>
                  <td className="p-3.5 text-center">
                    <Badge
                      variant={
                        r.status === 'Enrolled'
                          ? 'success'
                          : r.status === 'Verified'
                          ? 'info'
                          : r.status === 'Rejected'
                          ? 'danger'
                          : 'warning'
                      }
                    >
                      {r.status}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-center font-semibold text-[#21845f] tabular-nums">
                    {r.pointsAwarded > 0 ? `+${r.pointsAwarded} Pts` : 'Pending'}
                  </td>
                  {isSupervisor && (
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {r.status === 'Submitted' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={(event) => { event.stopPropagation(); updateReferralStatus(r.id, 'Verified', currentUser.name); }}
                          >
                            Verify
                          </Button>
                        )}
                        {r.status === 'Verified' && (
                          <Button
                            variant="success"
                            size="sm"
                            onClick={(event) => { event.stopPropagation(); updateReferralStatus(r.id, 'Enrolled', currentUser.name); }}
                          >
                            Enroll & Award
                          </Button>
                        )}
                      </div>
                    </td>
                  )}
                </DrawerTableRow>
              ))}
            </tbody>
          </table>
        </div>}
      </div>

      <DetailDrawer isOpen={!!viewReferral} onClose={() => setViewReferral(null)} ariaLabel="Referral details" title="Referral details">
        {viewReferral && <div className="space-y-5">
          <div className="student-record-hero"><div className="flex min-w-0 items-center gap-3"><span className="dashboard-avatar h-12 w-12 shrink-0 text-sm">{candidateInitials(viewReferral.studentName)}</span><div className="min-w-0"><div className="flex items-center gap-2"><h2 className="truncate text-xl font-semibold tracking-[-0.03em] text-[#25232e]">{viewReferral.studentName}</h2><Badge variant={viewReferral.status === 'Enrolled' ? 'success' : viewReferral.status === 'Verified' ? 'info' : viewReferral.status === 'Rejected' ? 'danger' : 'warning'} size="sm">{viewReferral.status}</Badge></div><p className="mt-2 text-sm text-[#6f6d78]">Candidate referral for {viewReferral.appliedClass}</p></div></div></div>
          <div className="grid grid-cols-3 gap-3"><div className="dashboard-metric-blue relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Target class</span><strong className="relative z-10 mt-1 block text-base">{viewReferral.appliedClass}</strong><GraduationCap aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div><div className="dashboard-metric-yellow relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Referral status</span><strong className="relative z-10 mt-1 block text-base">{viewReferral.status}</strong><ShieldCheck aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div><div className="dashboard-metric-lilac relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4"><span className="relative z-10 block text-[11px] font-semibold">Incentive</span><strong className="relative z-10 mt-1 block font-mono text-base">{viewReferral.pointsAwarded > 0 ? `+${viewReferral.pointsAwarded} pts` : 'Pending'}</strong><Award aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" /></div></div>
          <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><UserRound size={14} /></span>Candidate and guardian</h3><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Applied class</dt><dd>{viewReferral.appliedClass}</dd></div><div className="student-record-data-item"><dt>Parent / guardian</dt><dd>{viewReferral.parentName}</dd></div><div className="student-record-data-item"><dt>Parent phone</dt><dd><Phone size={13} className="mr-1.5 text-[#888692]" />{viewReferral.parentPhone}</dd></div><div className="student-record-data-item"><dt>Referral date</dt><dd className="font-mono">{viewReferral.dateReferred}</dd></div></dl></section>
          <section className="dashboard-surface p-5"><h3 className="dashboard-heading flex items-center gap-2 border-b border-[#e8e8f2] pb-3"><span className="student-section-icon h-8 w-8"><ClipboardCheck size={14} /></span>Referral record</h3><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Referring staff member</dt><dd>{viewReferral.referringTeacherName}</dd></div><div className="student-record-data-item"><dt>Incentive</dt><dd className="font-mono text-[#21845f]">{viewReferral.pointsAwarded > 0 ? `+${viewReferral.pointsAwarded} pts` : 'Pending'}</dd></div>{viewReferral.verifiedBy && <div className="student-record-data-item"><dt>Verified by</dt><dd>{viewReferral.verifiedBy}</dd></div>}{viewReferral.decisionDate && <div className="student-record-data-item"><dt>Decision date</dt><dd className="font-mono">{viewReferral.decisionDate}</dd></div>}</dl>{viewReferral.evidenceNotes && <p className="mt-3 border-t border-[#e8e8f2] pt-3 text-sm leading-relaxed text-[#6f6d78]">{viewReferral.evidenceNotes}</p>}</section>
        </div>}
      </DetailDrawer>

      {/* Submit Referral Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Refer a New Student"
        subtitle="Log candidate student details. Anti-duplication check is enforced."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Candidate Student Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Daniel Baraka Kimario"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Parent Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Eng. Joseph Kimario"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Parent Phone <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="+255 7..."
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <FormField label="Applied Class" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><select
              value={appliedClass}
              onChange={(e) => setAppliedClass(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="Grade 1 Red">Grade 1 Red</option>
              <option value="Grade 2 Gold">Grade 2 Gold</option>
              <option value="Grade 3 Yellow">Grade 3 Yellow</option>
              <option value="Grade 4 Blue">Grade 4 Blue</option>
              <option value="Grade 5 Green">Grade 5 Green</option>
              <option value="Grade 6 Gold">Grade 6 Gold</option>
            </select></FormField>

          <FormField label="Context / Referral Notes" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><input
              type="text"
              placeholder="e.g. Neighbor family relocated to Mikocheni"
              value={evidenceNotes}
              onChange={(e) => setEvidenceNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            /></FormField>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Candidate Referral
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
