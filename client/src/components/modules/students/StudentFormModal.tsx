import React, { useState } from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { FormField } from '../../common/FormField';
import { FormSection, FormGrid, FormChoiceGroup, FormSummary, FormActions } from '../../common/FormLayout';
import { SelectMenu } from '../../common/SelectMenu';
import { Student, Gender, TransportStatus, EnrollmentStatus } from '../../../types';

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (studentData: Omit<Student, 'id' | 'documents' | 'activities' | 'outstandingBalance'>) => void;
  initialData?: Student | null;
  existingStudents?: Student[];
}

export const StudentFormModal: React.FC<StudentFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  existingStudents = [],
}) => {
  const currentYear = new Date().getFullYear().toString();
  const [fullName, setFullName] = useState(initialData?.fullName || '');
  const [admissionNumber, setAdmissionNumber] = useState(
    initialData?.admissionNumber || `FPS-${currentYear}-PRI-${String(existingStudents.length + 1).padStart(4, '0')}`
  );
  const [gender, setGender] = useState<Gender>(initialData?.gender || 'Male');
  const [dob, setDob] = useState(initialData?.dob || '2015-06-15');
  const [classGrade, setClassGrade] = useState(initialData?.classGrade || 'Grade 4 Blue');
  const [academicYear, setAcademicYear] = useState(initialData?.academicYear || currentYear);
  const [enrollmentStatus, setEnrollmentStatus] = useState<EnrollmentStatus>(initialData?.enrollmentStatus || 'Active');

  // Transfer and Prior School History
  const [previousSchool, setPreviousSchool] = useState(initialData?.previousSchool || '');
  const [transferReason, setTransferReason] = useState(initialData?.transferReason || '');

  // Parent & Multiple Guardians Info
  const [parentName, setParentName] = useState(initialData?.parentName || '');
  const [parentPhone, setParentPhone] = useState(initialData?.parentPhone || '');
  const [parentEmail, setParentEmail] = useState(initialData?.parentEmail || '');
  const [emergencyContact, setEmergencyContact] = useState(initialData?.emergencyContact || '');
  const [residentialAddress, setResidentialAddress] = useState(initialData?.residentialAddress || '');
  
  // Secondary Guardian
  const [secondaryGuardianName, setSecondaryGuardianName] = useState(initialData?.guardians?.[1]?.name || '');
  const [secondaryGuardianRelationship, setSecondaryGuardianRelationship] = useState<'Father' | 'Mother' | 'Guardian' | 'Sponsor'>(initialData?.guardians?.[1]?.relationship || 'Mother');
  const [secondaryGuardianPhone, setSecondaryGuardianPhone] = useState(initialData?.guardians?.[1]?.phone || '');

  // Arrangement
  const [arrangement, setArrangement] = useState<TransportStatus>(initialData?.arrangement || 'Neither');
  const [transportRoute, setTransportRoute] = useState(initialData?.transportRoute || 'Route 1 - Kinondoni / Mwenge');
  const [busNumber, setBusNumber] = useState(initialData?.busNumber || 'Bus #02 (T 119 BKL)');
  const [dormitoryName, setDormitoryName] = useState(initialData?.dormitoryName || 'Kilimanjaro Boys Hostel');
  const [bedNumber, setBedNumber] = useState(initialData?.bedNumber || 'Bed 12');

  // Validation Error State
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  // Fees
  const baseTuition = 1500000;
  const transportFee = arrangement === 'Transport' ? 350000 : 0;
  const boardingFee = arrangement === 'Boarding' ? 650000 : 0;
  const calculatedTotal = baseTuition + transportFee + boardingFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDuplicateError(null);

    const trimmedName = fullName.trim();
    const trimmedPhone = parentPhone.trim();

    if (!trimmedName || !parentName.trim() || !trimmedPhone) {
      alert('Please fill in the student name, parent name, and parent phone number.');
      return;
    }

    // Duplicate Prevention Check: Check existing students for matching name and DOB/Phone
    const duplicate = existingStudents.find(
      (s) =>
        s.id !== initialData?.id &&
        s.fullName.toLowerCase() === trimmedName.toLowerCase() &&
        (s.dob === dob || s.parentPhone.replace(/\D/g, '') === trimmedPhone.replace(/\D/g, ''))
    );

    if (duplicate) {
      setDuplicateError(
        `Duplicate registration alert: A student named "${duplicate.fullName}" with admission number ${duplicate.admissionNumber} is already registered under this guardian contact or birth date.`
      );
      return;
    }

    // Build guardians array
    const guardiansList: Student['guardians'] = [
      {
        id: `g-${Date.now()}-1`,
        name: parentName.trim(),
        relationship: 'Father',
        phone: trimmedPhone,
        email: parentEmail.trim() || undefined,
        isPrimary: true,
        canPickup: true,
        emergencyContact: true,
      },
    ];

    if (secondaryGuardianName.trim()) {
      guardiansList.push({
        id: `g-${Date.now()}-2`,
        name: secondaryGuardianName.trim(),
        relationship: secondaryGuardianRelationship,
        phone: secondaryGuardianPhone.trim() || trimmedPhone,
        isPrimary: false,
        canPickup: true,
        emergencyContact: false,
      });
    }

    onSubmit({
      fullName: trimmedName,
      admissionNumber: admissionNumber.trim(),
      gender,
      dob,
      classGrade,
      academicYear,
      enrollmentStatus,
      previousSchool: previousSchool.trim() || undefined,
      transferReason: transferReason.trim() || undefined,
      guardians: guardiansList,
      parentName: parentName.trim(),
      parentPhone: trimmedPhone,
      parentEmail: parentEmail.trim(),
      emergencyContact: emergencyContact.trim(),
      residentialAddress: residentialAddress.trim(),
      arrangement,
      transportRoute: arrangement === 'Transport' ? transportRoute : undefined,
      busNumber: arrangement === 'Transport' ? busNumber : undefined,
      transportFee: arrangement === 'Transport' ? transportFee : undefined,
      dormitoryName: arrangement === 'Boarding' ? dormitoryName : undefined,
      bedNumber: arrangement === 'Boarding' ? bedNumber : undefined,
      boardingFee: arrangement === 'Boarding' ? boardingFee : undefined,
      totalFeesCharged: calculatedTotal,
      discountAmount: initialData?.discountAmount || 0,
      discountReason: initialData?.discountReason,
      discountApprovedBy: initialData?.discountApprovedBy,
      totalFeesPaid: initialData?.totalFeesPaid || 0,
      attendancePercentage: initialData?.attendancePercentage || 100,
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Student Profile' : 'Register New Student'}
      subtitle="Enter the student’s details, contacts and school arrangement."
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {duplicateError && (
          <div role="alert" className="p-3.5 rounded-xl border border-rose-300 bg-rose-50 text-xs font-medium text-rose-800">
            {duplicateError}
          </div>
        )}

        {/* Step 1: Personal Details */}
        <FormSection accent="pink" title="Student details" description="Enter the information used to identify and place the student.">
          <FormGrid>
            <FormField label={<>Full Name <span className="text-rose-500">*</span></>} labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="text"
                required
                placeholder="e.g. Kelvin Baraka Mwenda"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>

            <FormField label={<>Admission Number <span className="text-rose-500">*</span></>} labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="text"
                required
                value={admissionNumber}
                onChange={(e) => setAdmissionNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>

            <FormChoiceGroup label="Gender" value={gender} onChange={setGender} options={[
              { value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' },
            ]} />

            <FormField label="Date of Birth" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Class / Grade</label>
              <SelectMenu
                value={classGrade}
                onChange={setClassGrade}
                ariaLabel="Class or grade"
                className="w-full"
                options={[
                  { value: 'Grade 1 Red', label: 'Grade 1 Red' },
                  { value: 'Grade 2 Gold', label: 'Grade 2 Gold' },
                  { value: 'Grade 3 Yellow', label: 'Grade 3 Yellow' },
                  { value: 'Grade 4 Blue', label: 'Grade 4 Blue' },
                  { value: 'Grade 5 Green', label: 'Grade 5 Green' },
                  { value: 'Grade 6 Gold', label: 'Grade 6 Gold' },
                  { value: 'Grade 7 Diamond', label: 'Grade 7 Diamond' },
                ]}
              />
            </div>

            <FormField label="Enrollment Status" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <select
                value={enrollmentStatus}
                onChange={(e) => setEnrollmentStatus(e.target.value as EnrollmentStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="Active">Active</option>
                <option value="Transferred">Transferred</option>
                <option value="Graduated">Graduated</option>
                <option value="Suspended">Suspended</option>
                <option value="Withdrawn">Withdrawn</option>
              </select>
            </FormField>

            <FormField label="Academic Year" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>
          </FormGrid>
        </FormSection>

        {/* Step 2: Transfer and Prior History */}
        <FormSection accent="lilac" title="Prior school and transfer history" description="Record details if the pupil has transferred from another institution.">
          <FormGrid>
            <FormField label="Previous School Name" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="text"
                placeholder="e.g. St. Joseph English Medium"
                value={previousSchool}
                onChange={(e) => setPreviousSchool(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>

            <FormField label="Transfer Reason / Leaving Remarks" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="text"
                placeholder="e.g. Family relocation to Kinondoni"
                value={transferReason}
                onChange={(e) => setTransferReason(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>
          </FormGrid>
        </FormSection>

        {/* Step 3: Parent / Guardians Info */}
        <FormSection accent="blue" title="Parent and emergency contacts" description="Add primary and secondary guardian details.">
          <FormGrid>
            <FormField label={<>Primary Guardian Full Name <span className="text-rose-500">*</span></>} labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="text"
                required
                placeholder="e.g. Mrs. Asha Baraka"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>

            <FormField label={<>Primary Phone Number <span className="text-rose-500">*</span></>} labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="text"
                required
                placeholder="+255 7..."
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>

            <FormField label="Primary Guardian Email" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="email"
                placeholder="parent@domain.com"
                value={parentEmail}
                onChange={(e) => setParentEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>

            <FormField label="Emergency Contact (Name & Phone)" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="text"
                placeholder="Name & Phone (e.g. Uncle John +255 7...)"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>

            <FormField label="Secondary Guardian Name" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="text"
                placeholder="e.g. Mr. Baraka Mwenda"
                value={secondaryGuardianName}
                onChange={(e) => setSecondaryGuardianName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>

            <FormField label="Secondary Guardian Phone" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="text"
                placeholder="+255 7..."
                value={secondaryGuardianPhone}
                onChange={(e) => setSecondaryGuardianPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>

            <FormField className="sm:col-span-2" label="Residential Address">
              <input
                type="text"
                placeholder="e.g. Plot 14, Mikocheni B, Dar es Salaam"
                value={residentialAddress}
                onChange={(e) => setResidentialAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </FormField>
          </FormGrid>
        </FormSection>

        {/* Step 3: Transport & Boarding (Conditional Display!) */}
        <FormSection accent="lilac" title="School arrangement" description="Choose how the student will attend school.">
          <FormChoiceGroup label="Arrangement" value={arrangement} onChange={setArrangement} options={[
            { value: 'Neither', label: 'Day scholar' },
            { value: 'Transport', label: 'School transport' },
            { value: 'Boarding', label: 'Boarding' },
          ]} />

          {/* Conditional fields based on selection */}
          {arrangement === 'Transport' && (
            <div className="dashboard-surface-muted grid grid-cols-1 gap-4 p-4 text-xs sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-fg-2 mb-1">Bus Route</label>
                <SelectMenu
                  value={transportRoute}
                  onChange={setTransportRoute}
                  ariaLabel="Bus route"
                  className="w-full"
                  options={[
                    { value: 'Route 1 - Kinondoni / Mwenge', label: 'Route 1 - Kinondoni / Mwenge' },
                    { value: 'Route 2 - Mbezi Beach / Kawe', label: 'Route 2 - Mbezi Beach / Kawe' },
                    { value: 'Route 3 - Masaki / Mikocheni Express', label: 'Route 3 - Masaki / Mikocheni Express' },
                    { value: 'Route 4 - City Center / Upanga', label: 'Route 4 - City Center / Upanga' },
                  ]}
                />
              </div>
              <FormField label="Assigned Vehicle" labelClassName="block text-xs font-semibold text-fg-2 mb-1">
                <input
                  type="text"
                  value={busNumber}
                  onChange={(e) => setBusNumber(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-line bg-card text-fg font-medium"
                />
              </FormField>
              <div className="sm:col-span-2 text-fg-2 font-medium">
                Added Transport Term Fee: <span className="font-bold">TZS 350,000</span>
              </div>
            </div>
          )}

          {arrangement === 'Boarding' && (
            <div className="dashboard-surface-muted grid grid-cols-1 gap-4 p-4 text-xs sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-fg-2 mb-1">Hostel / Dormitory</label>
                <SelectMenu
                  value={dormitoryName}
                  onChange={setDormitoryName}
                  ariaLabel="Hostel or dormitory"
                  className="w-full"
                  options={[
                    { value: 'Kilimanjaro Boys Hostel', label: 'Kilimanjaro Boys Hostel' },
                    { value: 'Serengeti Girls Hostel', label: 'Serengeti Girls Hostel' },
                  ]}
                />
              </div>
              <FormField label="Bed / Cubicle Number" labelClassName="block text-xs font-semibold text-fg-2 mb-1">
                <input
                  type="text"
                  value={bedNumber}
                  onChange={(e) => setBedNumber(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-line bg-card text-fg"
                />
              </FormField>
              <div className="sm:col-span-2 text-fg-2 font-medium">
                Added Boarding Term Fee: <span className="font-bold">TZS 650,000</span>
              </div>
            </div>
          )}

          {arrangement === 'Neither' && (
            <div className="dashboard-surface-muted p-4 text-xs leading-relaxed text-fg-2">
              Day scholar: Dropped and picked up by parent. No extra transport or hostel charges.
            </div>
          )}
        </FormSection>

        {/* Total Fee Preview */}
        <FormSummary label="Calculated Term Total Fees" value={`TZS ${calculatedTotal.toLocaleString()}`} detail={<>Tuition: TZS {baseTuition.toLocaleString()}{transportFee > 0 && ' + Transport'}{boardingFee > 0 && ' + Boarding'}</>} />

        {/* Action Buttons */}
        <FormActions>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {initialData ? 'Save Changes' : 'Register Student'}
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
};
