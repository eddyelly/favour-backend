import React, { useState } from 'react';
import { Shirt, CheckCircle2, AlertCircle, DollarSign, User } from 'lucide-react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { FormField } from '../../common/FormField';
import { FormSection, FormChoiceGroup, FormSummary, FormActions } from '../../common/FormLayout';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { UniformTransaction } from '../../../types';

interface UniformSalesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (tx: UniformTransaction) => void;
}

export const UniformSalesModal: React.FC<UniformSalesModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { uniformItems, students, recordUniformSale } = useData();
  const { currentUser } = useAuth();

  const [itemId, setItemId] = useState(uniformItems[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [recipientType, setRecipientType] = useState<UniformTransaction['recipientType']>('Student');
  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [recipientName, setRecipientName] = useState(students[0]?.fullName || '');
  const [paymentMethod, setPaymentMethod] = useState<UniformTransaction['paymentMethod']>('Cash');

  if (!isOpen) return null;

  const selectedItem = uniformItems.find((i) => i.id === itemId);
  const totalCost = selectedItem ? selectedItem.sellingPrice * quantity : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    if (quantity <= 0) {
      alert('Quantity must be at least 1.');
      return;
    }
    if (selectedItem.quantityInStock < quantity) {
      alert(`Only ${selectedItem.quantityInStock} items available in stock.`);
      return;
    }

    try {
      const selectedStudent = students.find((s) => s.id === studentId);
      const tx = recordUniformSale({
        itemId: selectedItem.id,
        quantity,
        recipientType,
        recipientName: recipientType === 'Student' && selectedStudent ? selectedStudent.fullName : recipientName,
        studentAdmissionNo: recipientType === 'Student' && selectedStudent ? selectedStudent.admissionNumber : undefined,
        paymentMethod,
        issuedBy: currentUser.name,
      });

      onClose();
      if (onSuccess) onSuccess(tx);
    } catch (err: any) {
      alert(err.message || 'Error recording uniform sale');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Issue / Sell School Uniform"
      subtitle="Automatically updates stock count and generates receipt"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormSection title="Uniform item" description="Select an item and quantity." accent="pink">
        {/* Item Selection */}
        <FormField label="Select Uniform Item &amp; Size" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
          <select
            value={itemId}
            onChange={(e) => setItemId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            {uniformItems.map((item) => (
              <option key={item.id} value={item.id} disabled={item.quantityInStock <= 0}>
                {item.name} (Size: {item.size}) — In Stock: {item.quantityInStock} {item.unit} — TZS {item.sellingPrice.toLocaleString()}
              </option>
            ))}
          </select>
        </FormField>

        {/* Selected Item Stock & Price preview */}
        {selectedItem && (
          <div className="dashboard-surface-muted flex flex-wrap items-center justify-between gap-3 p-4 text-xs text-fg-2">
            <div>
              <span className="text-fg-2 font-semibold block">Available Inventory:</span>
              <span className="font-extrabold text-sm">{selectedItem.quantityInStock} {selectedItem.unit}</span>
            </div>
            <div className="text-right">
              <span className="text-stone-500 font-semibold block">Unit Selling Price:</span>
              <span className="font-black text-sm">TZS {selectedItem.sellingPrice.toLocaleString()}</span>
            </div>
          </div>
        )}

        {/* Quantity */}
        <FormField label="Quantity to Issue / Sell" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
          <input
            type="number"
            min={1}
            max={selectedItem?.quantityInStock || 100}
            required
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-base font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </FormField>

        {/* Recipient Type */}
        </FormSection>
        <FormSection title="Recipient" description="Choose who will receive the uniform." accent="blue">
          <FormChoiceGroup label="Recipient type" value={recipientType} onChange={setRecipientType} options={(['Student', 'Staff', 'Parent'] as UniformTransaction['recipientType'][]).map((value) => ({ value, label: value }))} />

        {/* Recipient Details */}
        {recipientType === 'Student' ? (
          <FormField label="Select Student" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.admissionNumber} - {s.classGrade})
                </option>
              ))}
            </select>
          </FormField>
        ) : (
          <FormField label="Recipient Name" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
            <input
              type="text"
              required
              placeholder="e.g. Teacher Sarah Mwangi"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>
        )}

        {/* Payment Method */}
        </FormSection>
        <FormSection title="Payment" accent="lilac">
          <FormChoiceGroup label="Payment method" value={paymentMethod} onChange={setPaymentMethod} options={(['Cash', 'Bank/M-Pesa', 'Invoiced to Fees'] as UniformTransaction['paymentMethod'][]).map((value) => ({ value, label: value }))} />
          {paymentMethod === 'Cash' && <p className="dashboard-surface-muted p-3 text-xs leading-relaxed text-fg-2">Controlled Cash Policy: Cash collected must be reconciled and handed over to Finance.</p>}
        </FormSection>

        {/* Total Cost */}
        <FormSummary label="Total Amount Due" value={`TZS ${totalCost.toLocaleString()}`} />

        <FormActions>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" icon={<CheckCircle2 size={15} />}>
            Confirm Sale & Issue
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
};
