import React, { useState } from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { FormField } from '../../common/FormField';
import { FormChoiceGroup } from '../../common/FormLayout';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { StaffPointsAdjustment } from '../../../types';

interface PointsAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedTeacherId?: string;
}

export const PointsAdjustmentModal: React.FC<PointsAdjustmentModalProps> = ({
  isOpen,
  onClose,
  preselectedTeacherId,
}) => {
  const { teachers, adjustTeacherPoints } = useData();
  const { currentUser } = useAuth();

  const [teacherId, setTeacherId] = useState(preselectedTeacherId || teachers[0]?.id || '');
  const [pointsType, setPointsType] = useState<'award' | 'deduct'>('award');
  const [pointsValue, setPointsValue] = useState<number>(25);
  const [reason, setReason] = useState('Exemplary lesson delivery and student mentoring');
  const [category, setCategory] = useState<StaffPointsAdjustment['category']>('Curriculum Delivery');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherId || !reason || pointsValue <= 0) return;

    const actualPoints = pointsType === 'award' ? pointsValue : -pointsValue;
    adjustTeacherPoints(teacherId, actualPoints, reason, category, currentUser.name);

    onClose();
    alert(`Successfully recorded ${actualPoints > 0 ? '+' : ''}${actualPoints} points.`);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Staff Points & Performance Adjustment"
      subtitle="Award recognition points or record necessary deductions with audit trail"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Select Teacher / Staff" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
          <select
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.fullName} ({t.employeeNumber}) — Current Points: {t.currentPoints} Pts
              </option>
            ))}
          </select>
        </FormField>

        <FormChoiceGroup label="Action Type" value={pointsType} onChange={setPointsType} options={[
          { value: 'award', label: 'Award Reward Points (+)' },
          { value: 'deduct', label: 'Record Deduction (-)' },
        ]} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label="Number of Points" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
            <input
              type="number"
              min={1}
              max={100}
              required
              value={pointsValue}
              onChange={(e) => setPointsValue(Number(e.target.value))}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm font-bold focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>

          <FormField label="Category" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="Curriculum Delivery">Curriculum Delivery</option>
              <option value="Attendance">Attendance & Punctuality</option>
              <option value="Extracurricular">Extracurricular & Events</option>
              <option value="Conduct">Professional Conduct</option>
              <option value="Student Referral">Student Referral</option>
            </select>
          </FormField>
        </div>

        <FormField label={<>Mandatory Justification / Reason <span className="text-rose-500">*</span></>} labelClassName="block text-xs font-semibold text-stone-700 mb-1">
          <textarea
            required
            rows={3}
            placeholder="Provide clear documented reason for this adjustment..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
          />
        </FormField>

        <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Record Points Adjustment
          </Button>
        </div>
      </form>
    </Modal>
  );
};
