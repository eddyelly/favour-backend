import React from 'react';
import { Printer, X, CheckCircle, GraduationCap } from 'lucide-react';
import { PaymentRecord, Student } from '../../../types';
import { Button } from '../../common/Button';

interface StudentFeeReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: PaymentRecord | null;
  student?: Student;
}

export const StudentFeeReceiptModal: React.FC<StudentFeeReceiptModalProps> = ({
  isOpen,
  onClose,
  payment,
  student,
}) => {
  if (!isOpen || !payment) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-stone-100 overflow-hidden z-10 flex flex-col max-h-[92vh]">
        {/* Modal Bar */}
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/70 no-print">
          <span className="text-sm font-bold text-stone-700">Official Payment Receipt</span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" icon={<Printer size={15} />} onClick={handlePrint}>
              Print Receipt
            </Button>
            <button
              onClick={onClose}
              aria-label="Close receipt"
              className="w-8 h-8 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-600 flex items-center justify-center cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div className="p-8 overflow-y-auto space-y-6 text-stone-800 bg-white" id="printable-receipt">
          {/* Header */}
          <div className="text-center pb-6 border-b border-stone-200">
            <div className="w-16 h-16 rounded-2xl bg-white p-1 border border-stone-200/80 shadow-xs flex items-center justify-center mx-auto mb-2">
              <img src="/favour-logo.png" alt="Favour School Crest" className="w-full h-full object-contain" />
            </div>
            <h2 className="type-title-2 text-stone-900 font-black tracking-tight uppercase">
              FAVOUR SCHOOLS
            </h2>
            <p className="type-overline text-amber-700 font-extrabold tracking-wider mt-0.5">
              Kihonda, Azimio • Morogoro, Tanzania
            </p>
            <p className="type-caption text-stone-500 mt-0.5">
              P.O. Box 989, Morogoro, Tanzania
            </p>
            <p className="type-caption text-stone-500">
              Tel: +255 689 455 740 / +255 786 946 390 • Email: info@favourschools.sc.tz
            </p>
            <div className="mt-3 inline-block px-4 py-1 bg-emerald-50 border border-emerald-200 rounded-full type-overline text-emerald-900 font-extrabold tracking-wider">
              OFFICIAL FEES RECEIPT
            </div>
          </div>

          {/* Receipt Info Grid */}
          <div className="grid grid-cols-2 gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-100">
            <div>
              <span className="type-overline text-stone-400 block">RECEIPT NUMBER</span>
              <span className="type-headline text-stone-900 font-mono-code">{payment.receiptNumber}</span>
            </div>
            <div className="text-right">
              <span className="type-overline text-stone-400 block">DATE</span>
              <span className="type-headline text-stone-900 tabular-nums">{payment.paymentDate}</span>
            </div>
            <div>
              <span className="type-overline text-stone-400 block">STUDENT NAME</span>
              <span className="type-headline text-stone-900">{payment.studentName}</span>
            </div>
            <div className="text-right">
              <span className="type-overline text-stone-400 block">ADMISSION NO. & CLASS</span>
              <span className="type-headline text-stone-900">
                <span className="font-mono-code">{payment.admissionNumber}</span> ({payment.classGrade})
              </span>
            </div>
          </div>

          {/* Payment Line Items */}
          <div className="border border-stone-200 rounded-2xl overflow-hidden">
            <table className="workspace-table w-full text-left">
              <thead className="workspace-table-head type-overline tracking-wider">
                <tr>
                  <th className="p-3">Description</th>
                  <th className="p-3 text-right">Amount (TZS)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 type-body text-stone-800">
                <tr>
                  <td className="p-3">
                    <span className="font-semibold block text-stone-900">Tuition & Term School Fees</span>
                    <span className="type-caption text-stone-500">{payment.notes || 'Term 1 installment payment'}</span>
                  </td>
                  <td className="p-3 text-right font-bold text-stone-900 tabular-nums">
                    TZS {payment.amount.toLocaleString()}
                  </td>
                </tr>
                {student && (
                  <>
                    <tr className="bg-stone-50/50">
                      <td className="p-3 text-stone-500">Total Term Billed Fees</td>
                      <td className="p-3 text-right text-stone-600 font-medium tabular-nums">
                        TZS {student.totalFeesCharged.toLocaleString()}
                      </td>
                    </tr>
                    {student.discountAmount > 0 && (
                      <tr className="bg-emerald-50/30 text-emerald-800">
                        <td className="p-3">Discount Applied ({student.discountReason})</td>
                        <td className="p-3 text-right font-medium tabular-nums">
                          - TZS {student.discountAmount.toLocaleString()}
                        </td>
                      </tr>
                    )}
                    <tr className="bg-stone-50/50">
                      <td className="p-3 text-stone-500">Cumulative Paid to Date</td>
                      <td className="p-3 text-right text-stone-600 font-medium tabular-nums">
                        TZS {student.totalFeesPaid.toLocaleString()}
                      </td>
                    </tr>
                    <tr className="bg-indigo-50/50 text-indigo-900 font-bold">
                      <td className="p-3">Remaining Balance Due</td>
                      <td className="p-3 text-right type-headline tabular-nums">
                        TZS {student.outstandingBalance.toLocaleString()}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>

          {/* Payment Details */}
          <div className="flex items-center justify-between type-caption text-stone-500 pt-2 border-t border-stone-100">
            <div>
              <span className="font-semibold text-stone-700">Payment Mode:</span> {payment.paymentMethod}
              {payment.referenceNumber && (
                <span className="ml-2 font-mono-code text-stone-600">Ref: {payment.referenceNumber}</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-emerald-700 font-bold type-subhead">
              <CheckCircle size={15} /> Verified & Recorded
            </div>
          </div>

          {/* Stamp & Signature Footer */}
          <div className="pt-8 flex items-end justify-between border-t border-stone-200">
            <div>
              <p className="type-overline text-stone-400">Cashier / Bursar:</p>
              <p className="type-headline text-stone-800 mt-1">{payment.recordedBy}</p>
              <p className="type-caption text-stone-400">Finance & Accounts Office</p>
            </div>
            <div className="text-right">
              <div className="w-28 border-b border-stone-400 mb-1 ml-auto" />
              <p className="type-caption text-stone-400">Official Stamp & Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
