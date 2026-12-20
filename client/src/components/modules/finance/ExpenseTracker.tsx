import { EmptyState } from '../../common/EmptyState';
import React, { useState } from 'react';
import { Plus, Filter, DollarSign, CheckCircle2 } from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { ExpenseRecord } from '../../../types';
import { Button } from '../../common/Button';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { recordFilterOptions } from '../../common/recordFilterOptions';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { FormField } from '../../common/FormField';
import { RegisterSurface } from '../../common/RegisterSurface';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { RecordDetailDrawer } from '../../common/RecordDetailDrawer';
import { PageMetric } from '../../common/PageMetric';
import { WorkspacePageHeader } from '../../common/WorkspacePageHeader';

export const ExpenseTracker: React.FC = () => {
  const { expenses, recordExpense } = useData();
  const { currentUser } = useAuth();
  const [selectedRecord, setSelectedRecord] = useState<(typeof expenses)[number] | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [category, setCategory] = useState<ExpenseRecord['category']>('Utilities');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number>(150000);
  const [paidTo, setPaidTo] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<ExpenseRecord['paymentMethod']>('Bank Transfer');
  const [receiptNumber, setReceiptNumber] = useState('');

  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);

  const visibleExpenses = expenses.filter((expense) => {
    const search = query.trim().toLowerCase();
    return (!search || [expense.date, expense.category, expense.description, expense.paidTo, expense.paymentMethod, expense.receiptNumber ?? ''].some((value) => value.toLowerCase().includes(search))) && (categoryFilter === 'all' || expense.category === categoryFilter) && (methodFilter === 'all' || expense.paymentMethod === methodFilter);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !paidTo || amount <= 0) return;

    recordExpense({
      date: new Date().toISOString().split('T')[0],
      category,
      description,
      amount,
      paidTo,
      paymentMethod,
      approvedBy: currentUser.name,
      receiptNumber: receiptNumber || `EXP-${Date.now().toString().slice(-5)}`,
    });

    setIsModalOpen(false);
    setDescription('');
    setPaidTo('');
    setReceiptNumber('');
  };

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <WorkspacePageHeader title="School Operating Expenses" description="Record utilities, school bus fuel, maintenance, and food supplies linked with procurement orders." actions={
        <Button
          variant="primary"
          size="lg"
          icon={<Plus size={18} />}
          onClick={() => setIsModalOpen(true)}
        >
          Record Expense
        </Button>
      } />

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Expense summary">
        <PageMetric label="Total Term Expenses" value={`TZS ${totalExpenses.toLocaleString()}`} detail="Approved & Disbursed" accent="pink" icon={<DollarSign aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Expense Transactions" value={expenses.length} detail="With Supporting Invoices" accent="blue" icon={<CheckCircle2 aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Average per Transaction" value={`TZS ${expenses.length > 0 ? Math.round(totalExpenses / expenses.length).toLocaleString() : 0}`} detail="Across All Categories" accent="yellow" icon={<DollarSign aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      </section>

      <DataExplorerToolbar searchValue={query} onSearchChange={setQuery} searchPlaceholder="Search expense, payee, receipt or date..." searchAriaLabel="Search expenses" filterOptions={[
        { value: categoryFilter, onChange: setCategoryFilter, ariaLabel: 'Category', defaultValue: 'all', options: recordFilterOptions(expenses.map((expense) => expense.category), 'All categories') },
        { value: methodFilter, onChange: setMethodFilter, ariaLabel: 'Payment method', defaultValue: 'all', options: recordFilterOptions(expenses.map((expense) => expense.paymentMethod), 'All methods') },
      ]} />

      {/* Expenses Table */}
      <section className="space-y-3">
        <h3 className="dashboard-heading">Recorded Operating Expenses</h3>

        {visibleExpenses.length === 0 ? <EmptyState icon={DollarSign} title={expenses.length ? 'No matching expenses' : 'No expenses yet'} description={expenses.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={expenses.length ? <Button variant="secondary" onClick={() => { setQuery(''); setCategoryFilter('all'); setMethodFilter('all'); }}>Clear search and filters</Button> : <Button variant="primary" onClick={() => setIsModalOpen(true)}>Record expense</Button>} /> : <RegisterSurface minWidth="840px">
          <table className="dashboard-table w-full text-left text-xs">
            <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
              <tr>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Description</th>
                <th className="p-3.5">Paid To</th>
                <th className="p-3.5">Method & Receipt #</th>
                <th className="p-3.5 text-right">Amount (TZS)</th>
                <th className="p-3.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-fg">
              {visibleExpenses.map((e) => (
                <DrawerTableRow key={e.id} label={`Open ${e.description} details`} onOpen={() => setSelectedRecord(e)}>
                  <td className="p-3.5 text-stone-600">{e.date}</td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700">
                      {e.category}
                    </span>
                  </td>
                  <td className="p-3.5 font-bold text-stone-900">{e.description}</td>
                  <td className="p-3.5 font-medium text-stone-700">{e.paidTo}</td>
                  <td className="p-3.5 text-xs text-stone-500">
                    {e.paymentMethod} • <span className="font-mono">{e.receiptNumber}</span>
                  </td>
                  <td className="p-3.5 text-right font-black text-rose-600">
                    TZS {e.amount.toLocaleString()}
                  </td>
                  <td className="p-3.5 text-center">
                    <Badge variant="success">Approved</Badge>
                  </td>
                </DrawerTableRow>
              ))}
            </tbody>
          </table>
        </RegisterSurface>}
      </section>

      <RecordDetailDrawer isOpen={!!selectedRecord} onClose={() => setSelectedRecord(null)} ariaLabel="Expense details" title="Expense details">
        {selectedRecord && <section className="dashboard-surface p-5"><h3 className="dashboard-heading">{selectedRecord.description}</h3><dl className="student-record-data-list mt-4"><div className="student-record-data-item"><dt>Date</dt><dd>{selectedRecord.date}</dd></div><div className="student-record-data-item"><dt>Category</dt><dd>{selectedRecord.category}</dd></div><div className="student-record-data-item"><dt>Paid to</dt><dd>{selectedRecord.paidTo}</dd></div><div className="student-record-data-item"><dt>Payment method</dt><dd>{selectedRecord.paymentMethod}</dd></div><div className="student-record-data-item"><dt>Receipt</dt><dd>{selectedRecord.receiptNumber}</dd></div><div className="student-record-data-item"><dt>Amount</dt><dd>{`TZS ${selectedRecord.amount.toLocaleString()}`}</dd></div></dl></section>}
      </RecordDetailDrawer>

      {/* Record Expense Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Operating Expense"
        subtitle="Automatic double-entry journal entry generation"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Expense Category">
              <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="Food Supplies">Food Supplies</option>
              <option value="Utilities">Utilities (Water, Power)</option>
              <option value="Maintenance">Maintenance & Repairs</option>
              <option value="Staff Salaries">Staff Salaries & Allowances</option>
              <option value="Transport Fuel">Transport & Bus Diesel Fuel</option>
              <option value="Teaching Materials">Teaching Materials & Stationery</option>
              <option value="Administrative">Administrative & Office</option>
            </select>
            </FormField>

          <FormField label="Description">
              <input
              type="text"
              required
              placeholder="e.g. Monthly DAWASA water bill for main campus"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Amount (TZS)">
              <input
                type="number"
                min={1000}
                step={5000}
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </FormField>
            <FormField label="Paid To (Vendor/Payee)">
              <input
                type="text"
                required
                placeholder="e.g. DAWASA / Puma Energy"
                value={paidTo}
                onChange={(e) => setPaidTo(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Payment Method">
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="Bank Transfer">Bank Transfer (CRDB)</option>
                <option value="M-Pesa">M-Pesa Corporate</option>
                <option value="Cash">Petty Cash</option>
                <option value="Cheque">Bank Cheque</option>
              </select>
            </FormField>
            <FormField label="Vendor Invoice / Receipt #">
              <input
                type="text"
                placeholder="e.g. DAWASA-INV-9901"
                value={receiptNumber}
                onChange={(e) => setReceiptNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Approve & Record
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
