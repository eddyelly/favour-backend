import React, { useState } from 'react';
import { DollarSign, ShieldCheck, CheckCircle2, UserCheck } from 'lucide-react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { FormField } from '../../common/FormField';
import { FormSection, FormGrid, FormSummary, FormActions } from '../../common/FormLayout';
import { TableScroll } from '../../common/TableScroll';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';

interface CashHandoverModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CashHandoverModal: React.FC<CashHandoverModalProps> = ({ isOpen, onClose }) => {
  const { uniformTransactions, confirmCashHandover } = useData();
  const { currentUser } = useAuth();

  const [financeOfficer, setFinanceOfficer] = useState('Aloyce Temba (Bursar / Finance Officer)');
  const [physicalCashCounted, setPhysicalCashCounted] = useState<number>(0);
  const [handoverNotes, setHandoverNotes] = useState('Cash reconciled and counted in front of witness');

  if (!isOpen) return null;

  // Unconfirmed cash sales
  const pendingTransactions = uniformTransactions.filter(
    (tx) => tx.paymentMethod === 'Cash' && !tx.cashHandoverConfirmed
  );
  const totalPendingCash = pendingTransactions.reduce((acc, tx) => acc + tx.totalAmount, 0);
  const discrepancy = (physicalCashCounted || totalPendingCash) - totalPendingCash;

  const handleConfirmAll = (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingTransactions.length === 0) {
      alert('No pending cash handovers to reconcile.');
      return;
    }

    if (discrepancy !== 0) {
      const proceed = confirm(`Variance Detected: Counted cash differs from system total by TZS ${discrepancy.toLocaleString()}. Do you want to escalate this variance to the Principal?`);
      if (!proceed) return;
    }

    pendingTransactions.forEach((tx) => {
      confirmCashHandover(tx.id, financeOfficer);
    });

    alert(
      `Handover Voucher Signed: Reconciled TZS ${totalPendingCash.toLocaleString()} (Physical: TZS ${(physicalCashCounted || totalPendingCash).toLocaleString()}) transferred to ${financeOfficer}.`
    );
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Storekeeper Cash Handover & Reconciliation"
      subtitle="Formal dual-signature handover of cash collected from uniform sales"
      maxWidth="2xl"
    >
      <form onSubmit={handleConfirmAll} className="space-y-4">
        {/* Summary Card */}
        <FormSummary label="Pending reconciled cash" value={`TZS ${totalPendingCash.toLocaleString()}`} detail={`${pendingTransactions.length} pending cash uniform sale(s)`} />

        <FormSection title="Pending transactions" description="Review the cash sales awaiting handover." accent="blue">
        {/* Transactions list */}
        {pendingTransactions.length > 0 && (
          <TableScroll className="workspace-panel max-h-48 overflow-y-auto">
            <table className="dashboard-table w-full min-w-[480px] text-left text-xs">
              <thead className="bg-subtle text-fg-2 text-[11px] font-semibold uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-2.5">Receipt #</th>
                  <th className="p-2.5">Item</th>
                  <th className="p-2.5">Recipient</th>
                  <th className="p-2.5 text-right">Amount (TZS)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {pendingTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="p-2.5 font-mono text-indigo-700 font-semibold">{tx.receiptNumber}</td>
                    <td className="p-2.5">{tx.itemName}</td>
                    <td className="p-2.5">{tx.recipientName}</td>
                    <td className="p-2.5 text-right font-bold text-stone-900">
                      {tx.totalAmount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
        {pendingTransactions.length === 0 && <p className="dashboard-surface-muted p-4 text-xs text-fg-2">No cash sales are awaiting handover.</p>}

        </FormSection>
        <FormSection title="Handover details" description="Record who is handing over and receiving the cash." accent="lilac">
        <FormGrid>
          <FormField label="Handed Over By (Storekeeper)" labelClassName="block font-semibold text-stone-700 mb-1">
            <input
              type="text"
              readOnly
              value={currentUser.name}
              className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-100 text-stone-700 font-medium"
            />
          </FormField>

          <FormField label="Receiving Authorized Officer" labelClassName="block font-semibold text-stone-700 mb-1">
            <input
              type="text"
              required
              value={financeOfficer}
              onChange={(e) => setFinanceOfficer(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 font-medium focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>

          <FormField label="Physical Cash Counted (TZS)" labelClassName="block font-semibold text-stone-700 mb-1">
            <input
              type="number"
              placeholder={totalPendingCash.toString()}
              value={physicalCashCounted || ''}
              onChange={(e) => setPhysicalCashCounted(Number(e.target.value))}
              className="w-full p-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 font-mono font-bold focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>

          <FormField label="Variance / Discrepancy" labelClassName="block font-semibold text-stone-700 mb-1">
            <input
              type="text"
              readOnly
              value={`TZS ${discrepancy.toLocaleString()}`}
              className={`w-full p-2.5 rounded-xl border font-mono font-bold ${discrepancy === 0 ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'}`}
            />
          </FormField>
        </FormGrid>

        <FormField label="Reconciliation Notes" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
          <input
            type="text"
            value={handoverNotes}
            onChange={(e) => setHandoverNotes(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-indigo-500"
          />
        </FormField>

        <div className="flex items-center gap-2 text-xs text-stone-500 pt-1">
          <ShieldCheck size={16} className="text-emerald-600" />
          <span>Both parties must confirm receipt of physical currency.</span>
        </div>

        </FormSection>
        <FormActions>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={pendingTransactions.length === 0}
            icon={<CheckCircle2 size={15} />}
          >
            Confirm Formal Cash Handover
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
};
