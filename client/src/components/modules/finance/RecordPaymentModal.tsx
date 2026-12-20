import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { AttachmentUpload } from '../../common/AttachmentUpload';
import { FormField } from '../../common/FormField';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { PaymentRecord } from '../../../types';

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedStudentId?: string;
  onPaymentSuccess?: (receipt: PaymentRecord) => void;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  preselectedStudentId,
  onPaymentSuccess,
}) => {
  const { students, recordFeePayment } = useData();
  const { currentUser } = useAuth();

  const [studentId, setStudentId] = useState(preselectedStudentId || '');
  const [amount, setAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentRecord['paymentMethod']>('Bank Transfer');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [notes, setNotes] = useState('Term 1 school fee installment');
  const [evidenceFileName, setEvidenceFileName] = useState('');

  useEffect(() => {
    if (preselectedStudentId) {
      setStudentId(preselectedStudentId);
      const s = students.find((std) => std.id === preselectedStudentId);
      if (s) {
        setAmount(s.outstandingBalance > 0 ? s.outstandingBalance : 500000);
      }
    } else if (students.length > 0 && !studentId) {
      setStudentId(students[0].id);
      setAmount(students[0].outstandingBalance > 0 ? students[0].outstandingBalance : 500000);
    }
  }, [preselectedStudentId, students]);

  if (!isOpen) return null;

  const currentStudent = students.find((s) => s.id === studentId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent) return;
    if (amount <= 0) {
      alert('Payment amount must be greater than zero.');
      return;
    }

    try {
      const generatedReceipt = recordFeePayment({
        studentId: currentStudent.id,
        amount,
        paymentMethod,
        referenceNumber: referenceNumber || `${paymentMethod.toUpperCase().slice(0, 3)}-TX-${Math.floor(10000 + Math.random() * 90000)}`,
        recordedBy: currentUser.name,
        notes,
        evidenceFileName: evidenceFileName || undefined,
      });

      onClose();
      if (onPaymentSuccess) {
        onPaymentSuccess(generatedReceipt);
      }
    } catch (err: any) {
      alert(err.message || 'Error recording payment');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record School Fee Payment"
      subtitle="Issue official receipt and update student balance & accounts"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Select Student */}
        <FormField label="Select Student" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
          <select
            value={studentId}
            onChange={(e) => {
              setStudentId(e.target.value);
              const s = students.find((std) => std.id === e.target.value);
              if (s) {
                setAmount(s.outstandingBalance > 0 ? s.outstandingBalance : 500000);
              }
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName} ({s.admissionNumber} - {s.classGrade}) — Balance: TZS {s.outstandingBalance.toLocaleString()}
              </option>
            ))}
          </select>
        </FormField>

        {/* Selected Student Balance Indicator */}
        {currentStudent && (
          <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-center justify-between text-xs text-indigo-950">
            <div>
              <span className="text-indigo-600 font-semibold block">Total Term Billed:</span>
              <span className="font-extrabold text-sm">TZS {currentStudent.totalFeesCharged.toLocaleString()}</span>
            </div>
            <div className="text-right">
              <span className="text-stone-500 font-semibold block">Outstanding Balance:</span>
              <span className={`font-black text-sm ${currentStudent.outstandingBalance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                TZS {currentStudent.outstandingBalance.toLocaleString()}
              </span>
            </div>
          </div>
        )}

        {/* Payment Amount */}
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">
            Payment Amount (TZS) <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            min={1000}
            step={1000}
            required
            value={amount || ''}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-base font-extrabold text-stone-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          />
          {currentStudent && currentStudent.outstandingBalance > 0 && (
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={() => setAmount(currentStudent.outstandingBalance)}
                className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
              >
                Clear Full Balance (TZS {currentStudent.outstandingBalance.toLocaleString()})
              </button>
              <button
                type="button"
                onClick={() => setAmount(Math.round(currentStudent.outstandingBalance / 2))}
                className="text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
              >
                Pay 50%
              </button>
            </div>
          )}
        </div>

        {/* Payment Method */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(['Bank Transfer', 'M-Pesa', 'Cash', 'Cheque'] as PaymentRecord['paymentMethod'][]).map((method) => (
            <button
              key={method}
              type="button"
              onClick={() => setPaymentMethod(method)}
              className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                paymentMethod === method
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              {method}
            </button>
          ))}
        </div>

        {/* Reference Number & Slip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Bank / M-Pesa Reference #</label>
            <input
              type="text"
              placeholder="e.g. CRDB-TX-99014"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Attach Slip / Evidence</label>
            <input
              type="text"
              placeholder="e.g. Deposit_Slip_KHA.pdf"
              value={evidenceFileName}
              onChange={(e) => setEvidenceFileName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <FormField label="Remarks / Note" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </FormField>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" icon={<CheckCircle2 size={15} />}>
            Save & Generate Receipt
          </Button>
        </div>
      </form>
    </Modal>
  );
};
