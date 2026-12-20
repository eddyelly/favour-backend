import React, { useState } from 'react';
import { ClipboardList, CheckCircle2, Save, Upload, AlertCircle } from 'lucide-react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { FormField } from '../../common/FormField';
import { FormSection, FormGrid, FormChoiceGroup, FormActions } from '../../common/FormLayout';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { DailyDutyReport } from '../../../types';

interface DutyReportFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialReport?: DailyDutyReport | null;
}

export const DutyReportFormModal: React.FC<DutyReportFormModalProps> = ({
  isOpen,
  onClose,
  initialReport,
}) => {
  const { saveDutyReport } = useData();
  const { currentUser } = useAuth();

  const [date, setDate] = useState(initialReport?.date || new Date().toISOString().split('T')[0]);
  const [assemblyStatus, setAssemblyStatus] = useState<DailyDutyReport['assemblyStatus']>(
    initialReport?.assemblyStatus || 'Smooth'
  );
  const [assemblyNotes, setAssemblyNotes] = useState(
    initialReport?.assemblyNotes || 'Assembly started on time at 07:30 AM with singing and prayers.'
  );

  const [lessonsPlanned, setLessonsPlanned] = useState<boolean>(initialReport?.lessonsConductedPlanned ?? true);
  const [lessonsNotes, setLessonsNotes] = useState(
    initialReport?.lessonsNotes || 'All class periods conducted according to school timetable.'
  );

  const [presentStudents, setPresentStudents] = useState<number>(initialReport?.studentAttendancePresent || 345);
  const [totalStudents, setTotalStudents] = useState<number>(initialReport?.studentAttendanceTotal || 350);
  const [absentTeachers, setAbsentTeachers] = useState(
    initialReport?.teachersAbsent.join(', ') || 'Tr. Josephat (Medical Leave)'
  );

  const [mealsQuality, setMealsQuality] = useState<DailyDutyReport['mealsQuality']>(
    initialReport?.mealsQuality || 'Excellent'
  );
  const [mealsNotes, setMealsNotes] = useState(
    initialReport?.mealsNotes || 'Nutritious lunch served warm. Good student feedback.'
  );

  const [itemsReceived, setItemsReceived] = useState(
    initialReport?.itemsReceivedOrPurchased || 'Delivered 10 bags of Maize flour from Azam Millers.'
  );
  const [events, setEvents] = useState(initialReport?.eventsOrActivities || 'Inter-house soccer match at 3:30 PM.');
  const [incidents, setIncidents] = useState(
    initialReport?.incidentsOrConcerns || 'No major disciplinary incidents reported.'
  );
  const [actionsTaken, setActionsTaken] = useState(
    initialReport?.actionsTaken || 'Routine campus hygiene inspections conducted.'
  );
  const [followUp, setFollowUp] = useState(
    initialReport?.mattersForFollowUp || 'Class 4 east window latch needs servicing.'
  );
  const [summary, setSummary] = useState(
    initialReport?.overallSummary || 'Calm, productive school day with high student and staff attendance.'
  );

  if (!isOpen) return null;

  const handleSave = (status: 'Draft' | 'Submitted') => {
    saveDutyReport({
      date,
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      assemblyStatus,
      assemblyNotes,
      lessonsConductedPlanned: lessonsPlanned,
      lessonsNotes,
      studentAttendancePresent: presentStudents,
      studentAttendanceTotal: totalStudents,
      teachersAbsent: absentTeachers ? absentTeachers.split(',').map((t) => t.trim()) : [],
      mealsQuality,
      mealsNotes,
      itemsReceivedOrPurchased: itemsReceived,
      eventsOrActivities: events,
      incidentsOrConcerns: incidents,
      actionsTaken,
      mattersForFollowUp: followUp,
      overallSummary: summary,
      status,
    });

    onClose();
    alert(status === 'Submitted' ? 'Daily Duty Report submitted for Supervisor review.' : 'Draft saved.');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Daily Teacher on Duty Report"
      subtitle="Guided daily log of school assembly, lessons, meals, attendance, and incidents"
      maxWidth="2xl"
    >
      <div className="space-y-6">
        {/* Date and Teacher */}
        <FormSection title="Report details" accent="pink"><FormGrid>
          <FormField label="Report Date" labelClassName="block font-semibold text-stone-700 mb-1">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>
          <FormField label="Teacher on Duty" labelClassName="block font-semibold text-stone-700 mb-1">
            <input
              type="text"
              readOnly
              value={currentUser.name}
              className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-100 text-stone-700 font-semibold"
            />
          </FormField>
        </FormGrid></FormSection>

        {/* Section 1: Morning Assembly */}
        <FormSection title="Morning assembly" description="Record the assembly outcome and any remarks." accent="blue">
          <FormChoiceGroup label="Assembly status" value={assemblyStatus} onChange={setAssemblyStatus} options={(['Smooth', 'Minor Issues', 'Delayed', 'Rained Out'] as DailyDutyReport['assemblyStatus'][]).map((value) => ({ value, label: value }))} />
          <FormField label="Assembly remarks"><input type="text" placeholder="Assembly remarks, anthem, student announcements..." value={assemblyNotes} onChange={(e) => setAssemblyNotes(e.target.value)} className="w-full p-2.5 text-xs" /></FormField>
        </FormSection>

        {/* Section 2: Attendance & Lessons */}
        <FormSection title="Attendance and lessons" accent="lilac">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <FormField label="Students Present" labelClassName="block font-semibold text-stone-600 mb-1">
              <input
                type="number"
                value={presentStudents}
                onChange={(e) => setPresentStudents(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-stone-200 font-bold"
              />
            </FormField>
            <FormField label="Total Enrolled" labelClassName="block font-semibold text-stone-600 mb-1">
              <input
                type="number"
                value={totalStudents}
                onChange={(e) => setTotalStudents(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-stone-200 font-bold"
              />
            </FormField>
            <div className="col-span-2 sm:col-span-1"><FormChoiceGroup label="Lessons as planned?" value={lessonsPlanned ? 'yes' : 'no'} onChange={(value) => setLessonsPlanned(value === 'yes')} options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} /></div>
          </div>
          <FormField label="Absent Staff / Teachers" labelClassName="block text-xs font-semibold text-stone-600 mb-1">
            <input
              type="text"
              placeholder="e.g. Tr. Josephat (Medical Leave)"
              value={absentTeachers}
              onChange={(e) => setAbsentTeachers(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-xs bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>
        </FormSection>

        {/* Section 3: Kitchen & Meals */}
        <FormSection title="Kitchen and meals" accent="yellow">
          <FormChoiceGroup label="Meals quality" value={mealsQuality} onChange={setMealsQuality} options={(['Excellent', 'Good', 'Fair', 'Poor'] as DailyDutyReport['mealsQuality'][]).map((value) => ({ value, label: value }))} />
          <FormField label="Meal notes"><input type="text" placeholder="Breakfast / lunch taste, hygiene, quantity..." value={mealsNotes} onChange={(e) => setMealsNotes(e.target.value)} className="w-full p-2.5 text-xs" /></FormField>
        </FormSection>

        {/* Section 4: Incidents & Actions */}
        <FormSection title="Incidents and follow-up" accent="pink">
          <FormField label="Deliveries or Items Received Today" labelClassName="block font-semibold text-stone-700 mb-1">
            <input
              type="text"
              value={itemsReceived}
              onChange={(e) => setItemsReceived(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>

          <FormField label="Incidents, Health or Disciplinary Concerns" labelClassName="block font-semibold text-stone-700 mb-1">
            <textarea
              rows={2}
              value={incidents}
              onChange={(e) => setIncidents(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>

          <FormField label="Actions Taken &amp; Matters Requiring Follow-Up" labelClassName="block font-semibold text-stone-700 mb-1">
            <textarea
              rows={2}
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>

          <FormField label="Overall Daily Summary" labelClassName="block font-semibold text-stone-700 mb-1">
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>
        </FormSection>

        {/* Action Buttons */}
        <FormActions>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              icon={<Save size={14} />}
              onClick={() => handleSave('Draft')}
            >
              Save Draft
            </Button>
            <Button
              type="button"
              variant="primary"
              icon={<CheckCircle2 size={14} />}
              onClick={() => handleSave('Submitted')}
            >
              Submit Daily Report
            </Button>
          </div>
        </FormActions>
      </div>
    </Modal>
  );
};
