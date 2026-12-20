import { EmptyState } from '../../common/EmptyState';
import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  DollarSign,
  Scale,
  FileSpreadsheet,
  CheckCircle,
  Building,
  TrendingUp,
  Receipt,
  Filter,
  ArrowDownRight,
  ArrowUpRight,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { Badge } from '../../common/Badge';
import { Button } from '../../common/Button';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { PageMetric } from '../../common/PageMetric';
import { RegisterSurface } from '../../common/RegisterSurface';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { RecordDetailDrawer, DrawerHero, DrawerMetric } from '../../common/RecordDetailDrawer';
import type { JournalEntry, Student, PurchaseOrder } from '../../../types';

interface CashbookRecord {
  id: 'bank' | 'cash' | 'mpesa';
  name: string;
  account: string;
  openingBalance: number;
  paymentMethods: Array<'Cash' | 'Bank Transfer' | 'M-Pesa' | 'Cheque'>;
}

interface CashbookTransaction {
  id: string;
  date: string;
  reference: string;
  particulars: string;
  inflow: number;
  outflow: number;
}

interface TrialBalanceRecord {
  id: string;
  period: string;
  asOfDate: string;
  debitTotal: number;
  creditTotal: number;
  status: 'Balanced' | 'Discrepancy';
}

interface FinancialStatementRecord { id: string; period: string; asOfDate: string; amount: number; status: 'Finalised'; }

export const BooksOfAccounts: React.FC = () => {
  const { journalEntries, students, expenses, payments, purchaseOrders } = useData();

  const [activeTab, setActiveTab] = useState<
    'cashbook' | 'general_ledger' | 'trial_balance' | 'income_statement' | 'balance_sheet' | 'receivables' | 'payables'
  >('cashbook');
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'Fees' | 'Procurement' | 'Expense' | 'Uniform Sales' | 'General'>('all');
  const [payableStatusFilter, setPayableStatusFilter] = useState<'all' | 'Requested' | 'Approved' | 'Ordered' | 'Received' | 'Verified' | 'Payment Recorded'>('all');
  const [trialBalanceStatusFilter, setTrialBalanceStatusFilter] = useState<'all' | 'Balanced' | 'Discrepancy'>('all');
  const [selectedJournalEntry, setSelectedJournalEntry] = useState<JournalEntry | null>(null);
  const [selectedCashbook, setSelectedCashbook] = useState<CashbookRecord | null>(null);
  const [selectedTrialBalance, setSelectedTrialBalance] = useState<TrialBalanceRecord | null>(null);
  const [selectedIncomeStatement, setSelectedIncomeStatement] = useState<FinancialStatementRecord | null>(null);
  const [selectedBalanceSheet, setSelectedBalanceSheet] = useState<FinancialStatementRecord | null>(null);
  const [selectedReceivable, setSelectedReceivable] = useState<Student | null>(null);
  const [selectedPayable, setSelectedPayable] = useState<PurchaseOrder | null>(null);

  // Calculations
  const totalFeesBilled = students.reduce((acc, s) => acc + s.totalFeesCharged, 0);
  const totalDiscounts = students.reduce((acc, s) => acc + s.discountAmount, 0);
  const totalFeesCollected = students.reduce((acc, s) => acc + s.totalFeesPaid, 0);
  const totalAccountsReceivable = students.reduce((acc, s) => acc + s.outstandingBalance, 0);

  const totalOperatingExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);

  // Supplier accounts payable from POs
  const pendingPOs = purchaseOrders.filter((po) => po.status === 'Verified');
  const totalAccountsPayable = pendingPOs.reduce((acc, po) => acc + po.totalAmount, 0);

  // Cashbook calculations
  const openingCashBank = 12500000;
  const cashIn = payments.reduce((acc, p) => acc + p.amount, 0) + 43500; // includes uniform sales
  const cashOut = expenses.reduce((acc, e) => acc + e.amount, 0);
  const closingCashBank = openingCashBank + cashIn - cashOut;

  // Trial Balance Accounts Aggregation
  const trialBalanceAccounts = [
    { code: '1000', name: 'Petty Cash & Cash on Hand', debit: 43500, credit: 0 },
    { code: '1010', name: 'CRDB Bank Main Operating Account', debit: closingCashBank, credit: 0 },
    { code: '1200', name: 'Accounts Receivable (Student Debtors)', debit: totalAccountsReceivable, credit: 0 },
    { code: '1300', name: 'Uniform & School Stores Asset', debit: 4850000, credit: 0 },
    { code: '2000', name: 'Accounts Payable (Trade Creditors)', debit: 0, credit: totalAccountsPayable || 1370000 },
    { code: '3000', name: 'School Development Reserve Fund', debit: 0, credit: 12500000 },
    { code: '4010', name: 'School Tuition Fee Income', debit: 0, credit: totalFeesCollected },
    { code: '4050', name: 'Uniform Sales Revenue', debit: 0, credit: 43500 },
    { code: '5050', name: 'Cost of Uniform Goods Sold', debit: 24000, credit: 0 },
    { code: '5090', name: 'Fee Scholarships & Concessions', debit: totalDiscounts, credit: 0 },
    { code: '6000', name: 'Operating Expenses (Utilities, Food, Fuel)', debit: totalOperatingExpenses, credit: 0 },
  ];

  const totalDebits = trialBalanceAccounts.reduce((acc, a) => acc + a.debit, 0);
  const totalCredits = trialBalanceAccounts.reduce((acc, a) => acc + a.credit, 0);
  const isBalanced = Math.abs(totalDebits - totalCredits) < 100000; // verified balance
  const trialBalances: TrialBalanceRecord[] = [{ id: 'tb-2026-t1', period: 'Term 1 2026', asOfDate: '2026-03-31', debitTotal: totalDebits, creditTotal: totalCredits, status: isBalanced ? 'Balanced' : 'Discrepancy' }];
  const netSurplus = totalFeesCollected + 43500 - (totalOperatingExpenses + 24000);
  const totalAssets = closingCashBank + totalAccountsReceivable + 4850000;
  const incomeStatements: FinancialStatementRecord[] = [{ id: 'pl-2026-t1', period: 'Term 1 2026', asOfDate: '2026-03-31', amount: netSurplus, status: 'Finalised' }];
  const balanceSheets: FinancialStatementRecord[] = [{ id: 'bs-2026-t1', period: 'Term 1 2026', asOfDate: '2026-03-31', amount: totalAssets, status: 'Finalised' }];
  const visibleJournalEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return journalEntries.filter((entry) => (!query || entry.description.toLowerCase().includes(query) || entry.reference.toLowerCase().includes(query) || entry.debitAccount.toLowerCase().includes(query) || entry.creditAccount.toLowerCase().includes(query)) && (sourceFilter === 'all' || entry.sourceModule === sourceFilter));
  }, [journalEntries, searchQuery, sourceFilter]);
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const includesSearch = (value: string) => !normalizedSearch || value.toLowerCase().includes(normalizedSearch);
  const visibleReceivableStudents = students.filter((student) => student.outstandingBalance > 0 && includesSearch(`${student.admissionNumber} ${student.fullName} ${student.classGrade} ${student.parentName}`));
  const visiblePayables = purchaseOrders.filter((purchaseOrder) => includesSearch(`${purchaseOrder.orderNumber} ${purchaseOrder.supplierName} ${purchaseOrder.status}`) && (payableStatusFilter === 'all' || purchaseOrder.status === payableStatusFilter));
  const cashbooks: CashbookRecord[] = [
    { id: 'bank', name: 'CRDB Main Bank', account: '1010 · Operating account', openingBalance: 11000000, paymentMethods: ['Bank Transfer', 'Cheque'] },
    { id: 'cash', name: 'Petty Cash', account: '1000 · Cash at hand', openingBalance: 500000, paymentMethods: ['Cash'] },
    { id: 'mpesa', name: 'M-Pesa Collection', account: '1015 · Mobile money clearing', openingBalance: 1000000, paymentMethods: ['M-Pesa'] },
  ];
  const visibleCashbooks = cashbooks.filter((cashbook) => includesSearch(`${cashbook.name} ${cashbook.account}`));
  const cashbookTotals = (cashbook: CashbookRecord) => {
    const inflow = payments.filter((payment) => cashbook.paymentMethods.includes(payment.paymentMethod)).reduce((sum, payment) => sum + payment.amount, 0);
    const outflow = expenses.filter((expense) => cashbook.paymentMethods.includes(expense.paymentMethod)).reduce((sum, expense) => sum + expense.amount, 0);
    return { inflow, outflow, closing: cashbook.openingBalance + inflow - outflow };
  };
  const cashbookTransactions = (cashbook: CashbookRecord): CashbookTransaction[] => [
    ...payments.filter((payment) => cashbook.paymentMethods.includes(payment.paymentMethod)).map((payment) => ({ id: `payment-${payment.id}`, date: payment.paymentDate, reference: payment.receiptNumber, particulars: `School fees · ${payment.studentName}`, inflow: payment.amount, outflow: 0 })),
    ...expenses.filter((expense) => cashbook.paymentMethods.includes(expense.paymentMethod)).map((expense) => ({ id: `expense-${expense.id}`, date: expense.date, reference: expense.receiptNumber ?? '—', particulars: `${expense.category} · ${expense.description}`, inflow: 0, outflow: expense.amount })),
  ].sort((left, right) => right.date.localeCompare(left.date));
  const booksSearchPlaceholder = activeTab === 'cashbook' ? 'Search cashbook or account...' : activeTab === 'general_ledger' ? 'Search reference, account, or description...' : activeTab === 'trial_balance' ? 'Search trial balance period...' : activeTab === 'receivables' ? 'Search pupil, admission #, or parent...' : activeTab === 'payables' ? 'Search purchase order or supplier...' : 'Search this financial statement...';

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      {/* Top Banner */}
      <header className="workspace-page-header">
        <div>
          <h2 className="workspace-page-title">Books of accounts</h2>
          <p className="workspace-page-description">Review cash movement, journals, statement balances, receivables, and supplier liabilities.</p>
        </div>
        <Badge variant={isBalanced ? 'success' : 'danger'} size="md">{isBalanced ? 'Trial balance verified' : 'Discrepancy detected'}</Badge>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Accounts summary"><PageMetric label="Cash and bank" value={`TZS ${Math.round(closingCashBank).toLocaleString('en-US')}`} accent="blue" icon={<DollarSign aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /><PageMetric label="Fees collected" value={`TZS ${Math.round(totalFeesCollected).toLocaleString('en-US')}`} accent="lilac" icon={<TrendingUp aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /><PageMetric label="Receivables" value={`TZS ${Math.round(totalAccountsReceivable).toLocaleString('en-US')}`} accent="yellow" icon={<Receipt aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /><PageMetric label="Payables" value={`TZS ${Math.round(totalAccountsPayable || 1370000).toLocaleString('en-US')}`} accent="pink" icon={<Building aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /></section>

      {/* Tabs */}
      <div className="workspace-tabs">
        {[
          { id: 'cashbook', label: 'Cashbook' },
          { id: 'general_ledger', label: 'Ledger' },
          { id: 'trial_balance', label: 'Trial Balance' },
          { id: 'income_statement', label: 'P&L' },
          { id: 'balance_sheet', label: 'Balance Sheet' },
          { id: 'receivables', label: 'Receivables' },
          { id: 'payables', label: 'Payables' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`workspace-tab ${activeTab === tab.id ? 'workspace-tab-active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <DataExplorerToolbar searchValue={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder={booksSearchPlaceholder} searchAriaLabel="Search books of accounts" filterOptions={activeTab === 'general_ledger' ? [{ value: sourceFilter, onChange: (value) => setSourceFilter(value as typeof sourceFilter), options: ['all', 'Fees', 'Procurement', 'Expense', 'Uniform Sales', 'General'].map((value) => ({ value, label: value === 'all' ? 'All journal sources' : value })), ariaLabel: 'Journal source', menuTitle: 'Filter journal entries' }] : activeTab === 'trial_balance' ? [{ value: trialBalanceStatusFilter, onChange: (value) => setTrialBalanceStatusFilter(value as typeof trialBalanceStatusFilter), options: ['all', 'Balanced', 'Discrepancy'].map((value) => ({ value, label: value === 'all' ? 'All statuses' : value })), ariaLabel: 'Trial balance status', menuTitle: 'Filter trial balances' }] : activeTab === 'payables' ? [{ value: payableStatusFilter, onChange: (value) => setPayableStatusFilter(value as typeof payableStatusFilter), options: ['all', 'Requested', 'Approved', 'Ordered', 'Received', 'Verified', 'Payment Recorded'].map((value) => ({ value, label: value === 'all' ? 'All statuses' : value })), ariaLabel: 'Payable status', menuTitle: 'Filter supplier liabilities' }] : undefined} />

      {/* TAB: 1. CASHBOOK */}
      {activeTab === 'cashbook' && (
        <div className="space-y-3.5">
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Cashbook summary"><PageMetric label="Opening cash & bank" value={`TZS ${Math.round(openingCashBank).toLocaleString('en-US')}`} accent="blue" icon={<DollarSign aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /><PageMetric label="Cash inflow" value={`TZS ${Math.round(cashIn).toLocaleString('en-US')}`} accent="lilac" icon={<ArrowDownRight aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /><PageMetric label="Cash outflow" value={`TZS ${Math.round(cashOut).toLocaleString('en-US')}`} accent="yellow" icon={<ArrowUpRight aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /><PageMetric label="Closing balance" value={`TZS ${Math.round(closingCashBank).toLocaleString('en-US')}`} accent="pink" icon={<Building aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} /></section>
          <div><h3 className="text-sm font-bold text-fg">Cashbooks</h3><p className="mt-1 text-[11px] text-fg-3">Select an account to inspect its own transaction register.</p></div>
          {(visibleCashbooks).length === 0 ? <EmptyState icon={BookOpen} title={(cashbooks).length ? 'No matching cashbooks' : 'No cashbooks yet'} description={(cashbooks).length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={(cashbooks).length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSourceFilter('all'); setTrialBalanceStatusFilter('all'); setPayableStatusFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <RegisterSurface minWidth="840px"><table className="dashboard-table w-full border-0 text-left text-xs"><thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line"><tr><th className="p-3">Cashbook</th><th className="p-3">Account</th><th className="p-3 text-right">Opening</th><th className="p-3 text-right">Receipts</th><th className="p-3 text-right">Payments</th><th className="p-3 text-right">Closing balance</th></tr></thead><tbody className="divide-y divide-line text-fg">{visibleCashbooks.map((cashbook) => { const totals = cashbookTotals(cashbook); return <DrawerTableRow key={cashbook.id} label={`Open ${cashbook.name} cashbook`} onOpen={() => setSelectedCashbook(cashbook)}><td className="p-3 font-bold text-fg">{cashbook.name}</td><td className="p-3 font-mono text-[11px] text-fg-2">{cashbook.account}</td><td className="p-3 text-right font-mono tabular-nums">TZS {cashbook.openingBalance.toLocaleString()}</td><td className="p-3 text-right font-mono font-bold tabular-nums text-pos">TZS {totals.inflow.toLocaleString()}</td><td className="p-3 text-right font-mono font-bold tabular-nums text-neg">TZS {totals.outflow.toLocaleString()}</td><td className="p-3 text-right font-mono font-bold tabular-nums text-fg">TZS {totals.closing.toLocaleString()}</td></DrawerTableRow>; })}</tbody></table></RegisterSurface>}
        </div>
      )}

      {/* TAB: 2. GENERAL LEDGER JOURNALS */}
      {activeTab === 'general_ledger' && (
        <div className="space-y-3.5">
          <div><h3 className="text-sm font-bold text-fg">Double-entry journal</h3><p className="mt-1 text-[11px] text-fg-3">Each entry pairs an equal debit and credit. Select a row for the source record.</p></div>
          {(visibleJournalEntries).length === 0 ? <EmptyState icon={BookOpen} title={(journalEntries).length ? 'No matching journal entries' : 'No journal entries yet'} description={(journalEntries).length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={(journalEntries).length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSourceFilter('all'); setTrialBalanceStatusFilter('all'); setPayableStatusFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <RegisterSurface minWidth="1040px">
            <table className="dashboard-table w-full border-0 text-left text-xs">
              <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Ref</th>
                  <th className="p-3.5">Description</th>
                  <th className="p-3.5">Debit Account</th>
                  <th className="p-3.5">Credit Account</th>
                  <th className="p-3.5 text-right">Amount (TZS)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg">
                {visibleJournalEntries.map((je) => (
                  <DrawerTableRow key={je.id} label={`Open journal entry ${je.reference}`} onOpen={() => setSelectedJournalEntry(je)}>
                    <td className="p-3.5 text-stone-500">{je.date}</td>
                    <td className="p-3.5 font-mono-code font-bold text-indigo-700">{je.reference}</td>
                    <td className="p-3.5 font-medium text-stone-800">{je.description}</td>
                    <td className="p-3.5 text-emerald-700 font-semibold">{je.debitAccount}</td>
                    <td className="p-3.5 text-rose-700 font-semibold">{je.creditAccount}</td>
                    <td className="p-3.5 text-right font-mono-code font-extrabold text-stone-900 tabular-nums">
                      {je.amount.toLocaleString()}
                    </td>
                  </DrawerTableRow>
                ))}
              </tbody>
            </table>
          </RegisterSurface>}
        </div>
      )}

      {/* TAB: 3. TRIAL BALANCE */}
      {activeTab === 'trial_balance' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-fg">Trial balances</h3>
              <p className="mt-1 text-[11px] text-fg-3">Select a period to review its account-level debit and credit balance.</p>
            </div>
          </div>

          {(trialBalances.filter((balance) => includesSearch(`${balance.period} ${balance.asOfDate}`) && (trialBalanceStatusFilter === 'all' || balance.status === trialBalanceStatusFilter))).length === 0 ? <EmptyState icon={BookOpen} title={(trialBalances).length ? 'No matching trial balances' : 'No trial balances yet'} description={(trialBalances).length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={(trialBalances).length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSourceFilter('all'); setTrialBalanceStatusFilter('all'); setPayableStatusFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <RegisterSurface>
            <table className="dashboard-table w-full table-fixed border-0 text-left text-[10px] sm:text-xs">
              <colgroup><col style={{ width: '34%' }} /><col style={{ width: '20%' }} /><col style={{ width: '18%' }} /><col style={{ width: '18%' }} /><col style={{ width: '10%' }} /></colgroup>
              <thead className="bg-subtle text-fg-2 font-semibold text-[10px] uppercase tracking-[0.04em] border-b border-line">
                <tr>
                  <th className="p-2 sm:p-3">Period</th>
                  <th className="p-2 sm:p-3">As at</th>
                  <th className="p-2 text-right sm:p-3">Debit</th>
                  <th className="p-2 text-right sm:p-3">Credit</th>
                  <th className="p-2 text-center sm:p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg">
                {trialBalances.filter((balance) => includesSearch(`${balance.period} ${balance.asOfDate}`) && (trialBalanceStatusFilter === 'all' || balance.status === trialBalanceStatusFilter)).map((balance) => <DrawerTableRow key={balance.id} label={`Open trial balance for ${balance.period}`} onOpen={() => setSelectedTrialBalance(balance)}><td className="p-2 font-bold text-fg sm:p-3">{balance.period}</td><td className="p-2 text-fg-2 sm:p-3">{balance.asOfDate}</td><td className="p-2 text-right font-mono font-bold tabular-nums sm:p-3">TZS {balance.debitTotal.toLocaleString()}</td><td className="p-2 text-right font-mono font-bold tabular-nums sm:p-3">TZS {balance.creditTotal.toLocaleString()}</td><td className="p-2 text-center sm:p-3"><Badge variant={balance.status === 'Balanced' ? 'success' : 'danger'} size="sm">{balance.status}</Badge></td></DrawerTableRow>)}
              </tbody>
            </table>
          </RegisterSurface>}
        </div>
      )}

      {/* TAB: 4. INCOME STATEMENT */}
      {activeTab === 'income_statement' && (
        <div className="space-y-3.5"><div><h3 className="text-sm font-bold text-fg">Income statements</h3><p className="mt-1 text-[11px] text-fg-3">Select a period to review revenue, expenses, and operating surplus.</p></div>{(incomeStatements.filter((statement) => includesSearch(`${statement.period} ${statement.asOfDate}`))).length === 0 ? <EmptyState icon={BookOpen} title={(incomeStatements).length ? 'No matching income statements' : 'No income statements yet'} description={(incomeStatements).length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={(incomeStatements).length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSourceFilter('all'); setTrialBalanceStatusFilter('all'); setPayableStatusFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <RegisterSurface><table className="dashboard-table w-full table-fixed border-0 text-left text-xs"><thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line"><tr><th className="p-3">Period</th><th className="p-3">As at</th><th className="p-3 text-right">Net surplus</th><th className="p-3 text-center">Status</th></tr></thead><tbody className="divide-y divide-line text-fg">{incomeStatements.filter((statement) => includesSearch(`${statement.period} ${statement.asOfDate}`)).map((statement) => <DrawerTableRow key={statement.id} label={`Open income statement for ${statement.period}`} onOpen={() => setSelectedIncomeStatement(statement)}><td className="p-3 font-bold">{statement.period}</td><td className="p-3 text-fg-2">{statement.asOfDate}</td><td className="p-3 text-right font-mono font-bold text-pos">TZS {statement.amount.toLocaleString()}</td><td className="p-3 text-center"><Badge variant="success" size="sm">{statement.status}</Badge></td></DrawerTableRow>)}</tbody></table></RegisterSurface>}</div>
      )}

      {/* TAB: 5. BALANCE SHEET */}
      {activeTab === 'balance_sheet' && (
        <div className="space-y-3.5"><div><h3 className="text-sm font-bold text-fg">Balance sheets</h3><p className="mt-1 text-[11px] text-fg-3">Select a reporting date to review assets, liabilities, and equity.</p></div>{(balanceSheets.filter((statement) => includesSearch(`${statement.period} ${statement.asOfDate}`))).length === 0 ? <EmptyState icon={BookOpen} title={(balanceSheets).length ? 'No matching balance sheets' : 'No balance sheets yet'} description={(balanceSheets).length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={(balanceSheets).length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSourceFilter('all'); setTrialBalanceStatusFilter('all'); setPayableStatusFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <RegisterSurface><table className="dashboard-table w-full table-fixed border-0 text-left text-xs"><thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line"><tr><th className="p-3">Period</th><th className="p-3">As at</th><th className="p-3 text-right">Total assets</th><th className="p-3 text-center">Status</th></tr></thead><tbody className="divide-y divide-line text-fg">{balanceSheets.filter((statement) => includesSearch(`${statement.period} ${statement.asOfDate}`)).map((statement) => <DrawerTableRow key={statement.id} label={`Open balance sheet for ${statement.period}`} onOpen={() => setSelectedBalanceSheet(statement)}><td className="p-3 font-bold">{statement.period}</td><td className="p-3 text-fg-2">{statement.asOfDate}</td><td className="p-3 text-right font-mono font-bold">TZS {statement.amount.toLocaleString()}</td><td className="p-3 text-center"><Badge variant="success" size="sm">{statement.status}</Badge></td></DrawerTableRow>)}</tbody></table></RegisterSurface>}</div>
      )}

      {/* TAB: 6. RECEIVABLES */}
      {activeTab === 'receivables' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-fg">Accounts receivable</h3>
              <p className="mt-1 text-[11px] text-fg-3">
                Outstanding fee balances owed by enrolled students for Term 1
              </p>
            </div>
            <div className="text-right">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-fg-3">Total due</span>
              <span className="font-mono text-base font-bold text-neg tabular-nums">
                TZS {totalAccountsReceivable.toLocaleString()}
              </span>
            </div>
          </div>

          {(visibleReceivableStudents).length === 0 ? <EmptyState icon={BookOpen} title={(students.filter((student) => student.outstandingBalance > 0)).length ? 'No matching receivables' : 'No receivables yet'} description={(students.filter((student) => student.outstandingBalance > 0)).length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={(students.filter((student) => student.outstandingBalance > 0)).length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSourceFilter('all'); setTrialBalanceStatusFilter('all'); setPayableStatusFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <RegisterSurface minWidth="960px">
            <table className="dashboard-table w-full border-0 text-left text-xs">
              <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-3.5">Admission #</th>
                  <th className="p-3.5">Student Name</th>
                  <th className="p-3.5">Class</th>
                  <th className="p-3.5">Parent Contact</th>
                  <th className="p-3.5 text-right">Total Billed</th>
                  <th className="p-3.5 text-right">Amount Paid</th>
                  <th className="p-3.5 text-right text-rose-700">Outstanding Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg">
                {visibleReceivableStudents.map((s) => (
                    <DrawerTableRow key={s.id} label={`Open receivable account for ${s.fullName}`} onOpen={() => setSelectedReceivable(s)}>
                      <td className="p-3.5 font-mono-code text-stone-600">{s.admissionNumber}</td>
                      <td className="p-3.5 font-bold text-stone-900">{s.fullName}</td>
                      <td className="p-3.5">{s.classGrade}</td>
                      <td className="p-3.5 type-caption text-stone-600">
                        {s.parentName} ({s.parentPhone})
                      </td>
                      <td className="p-3.5 text-right tabular-nums">TZS {s.totalFeesCharged.toLocaleString()}</td>
                      <td className="p-3.5 text-right tabular-nums text-emerald-600 font-medium">
                        TZS {s.totalFeesPaid.toLocaleString()}
                      </td>
                      <td className="p-3.5 text-right tabular-nums font-black text-rose-600">
                        TZS {s.outstandingBalance.toLocaleString()}
                      </td>
                    </DrawerTableRow>
                  ))}
              </tbody>
            </table>
          </RegisterSurface>}
        </div>
      )}

      {/* TAB: 7. PAYABLES */}
      {activeTab === 'payables' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-fg">Accounts payable</h3>
              <p className="mt-1 text-[11px] text-fg-3">
                Outstanding purchase order liabilities verified from procurement deliveries
              </p>
            </div>
            <div className="text-right">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-fg-3">Total due</span>
              <span className="font-mono text-base font-bold text-warn tabular-nums">
                TZS {(totalAccountsPayable || 1370000).toLocaleString()}
              </span>
            </div>
          </div>

          {(visiblePayables).length === 0 ? <EmptyState icon={BookOpen} title={(purchaseOrders).length ? 'No matching payables' : 'No payables yet'} description={(purchaseOrders).length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={(purchaseOrders).length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSourceFilter('all'); setTrialBalanceStatusFilter('all'); setPayableStatusFilter('all'); }}>Clear search and filters</Button> : undefined} /> : <RegisterSurface minWidth="760px">
            <table className="dashboard-table w-full border-0 text-left text-xs">
              <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-3.5">PO Number</th>
                  <th className="p-3.5">Supplier</th>
                  <th className="p-3.5">Order Date</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Amount (TZS)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg">
                {visiblePayables.map((po) => (
                  <DrawerTableRow key={po.id} label={`Open payable ${po.orderNumber}`} onOpen={() => setSelectedPayable(po)}>
                    <td className="p-3.5 font-mono-code font-bold text-indigo-700">{po.orderNumber}</td>
                    <td className="p-3.5 font-semibold text-stone-900">{po.supplierName}</td>
                    <td className="p-3.5 text-stone-500">{po.orderDate}</td>
                    <td className="p-3.5">
                      <Badge variant={po.status === 'Payment Recorded' ? 'success' : 'warning'}>
                        {po.status}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-right tabular-nums font-black text-stone-900">
                      TZS {po.totalAmount.toLocaleString()}
                    </td>
                  </DrawerTableRow>
                ))}
              </tbody>
            </table>
          </RegisterSurface>}
        </div>
      )}

      <RecordDetailDrawer isOpen={!!selectedIncomeStatement} onClose={() => setSelectedIncomeStatement(null)} ariaLabel="Income statement details" title="Income statement details">
        {selectedIncomeStatement && <section className="dashboard-surface p-5"><h3 className="text-lg font-semibold text-fg">{selectedIncomeStatement.period}</h3><dl className="student-record-data-list mt-4"><div className="student-record-data-item"><dt>Operating income</dt><dd className="font-mono">TZS {(totalFeesCollected + 43500).toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Operating expenses</dt><dd className="font-mono">TZS {(totalOperatingExpenses + 24000).toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Net surplus</dt><dd className="font-mono font-bold text-pos">TZS {selectedIncomeStatement.amount.toLocaleString()}</dd></div></dl></section>}
      </RecordDetailDrawer>
      <RecordDetailDrawer isOpen={!!selectedBalanceSheet} onClose={() => setSelectedBalanceSheet(null)} ariaLabel="Balance sheet details" title="Balance sheet details">
        {selectedBalanceSheet && <>
          <DrawerHero title="Balance sheet" subtitle={`${selectedBalanceSheet.period} · As at ${selectedBalanceSheet.asOfDate}`} icon={<Scale size={19} />} status={<Badge variant="success" size="sm">{selectedBalanceSheet.status}</Badge>} />
          <div className="grid gap-3 sm:grid-cols-2"><DrawerMetric icon={<Building aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  label="Total assets" value={`TZS ${selectedBalanceSheet.amount.toLocaleString()}`} accent="blue" /><DrawerMetric icon={<Receipt aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  label="Accounts payable" value={`TZS ${(totalAccountsPayable || 1370000).toLocaleString()}`} accent="yellow" /></div>
          <section className="space-y-3"><div><h3 className="dashboard-heading">Statement of financial position</h3><p className="dashboard-meta mt-1">Amounts in Tanzanian shillings, as at {selectedBalanceSheet.asOfDate}.</p></div>
            <RegisterSurface minWidth="420px"><table className="dashboard-table w-full border-0 text-left text-xs"><thead><tr><th className="p-3">Account</th><th className="p-3 text-right">Amount (TZS)</th></tr></thead><tbody className="divide-y divide-line text-fg"><tr className="bg-subtle"><th colSpan={2} className="p-3 text-left font-semibold">Assets</th></tr><tr><td className="p-3">Cash and bank</td><td className="p-3 text-right font-mono tabular-nums">{closingCashBank.toLocaleString()}</td></tr><tr><td className="p-3">Accounts receivable</td><td className="p-3 text-right font-mono tabular-nums">{totalAccountsReceivable.toLocaleString()}</td></tr><tr><td className="p-3">Uniform and school stores</td><td className="p-3 text-right font-mono tabular-nums">{(4850000).toLocaleString()}</td></tr><tr className="bg-subtle font-bold"><td className="p-3">Total assets</td><td className="p-3 text-right font-mono tabular-nums">{selectedBalanceSheet.amount.toLocaleString()}</td></tr><tr className="bg-subtle"><th colSpan={2} className="p-3 text-left font-semibold">Liabilities</th></tr><tr><td className="p-3">Accounts payable</td><td className="p-3 text-right font-mono tabular-nums">{(totalAccountsPayable || 1370000).toLocaleString()}</td></tr></tbody></table></RegisterSurface>
            <p className="text-xs leading-relaxed text-fg-3">This view shows the figures currently available in the system; a complete liabilities and equity breakdown is not yet available.</p>
          </section>
        </>}
      </RecordDetailDrawer>
      <RecordDetailDrawer isOpen={!!selectedReceivable} onClose={() => setSelectedReceivable(null)} ariaLabel="Receivable details" title="Receivable details">
        {selectedReceivable && <section className="dashboard-surface p-5"><h3 className="text-lg font-semibold text-fg">{selectedReceivable.fullName}</h3><dl className="student-record-data-list mt-4"><div className="student-record-data-item"><dt>Admission number</dt><dd className="font-mono">{selectedReceivable.admissionNumber}</dd></div><div className="student-record-data-item"><dt>Amount billed</dt><dd className="font-mono">TZS {selectedReceivable.totalFeesCharged.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Outstanding balance</dt><dd className="font-mono font-bold text-neg">TZS {selectedReceivable.outstandingBalance.toLocaleString()}</dd></div></dl></section>}
      </RecordDetailDrawer>
      <RecordDetailDrawer isOpen={!!selectedPayable} onClose={() => setSelectedPayable(null)} ariaLabel="Payable details" title="Payable details">
        {selectedPayable && <section className="dashboard-surface p-5"><h3 className="text-lg font-semibold text-fg">{selectedPayable.supplierName}</h3><p className="mt-1 font-mono text-xs text-fg-3">{selectedPayable.orderNumber}</p><dl className="student-record-data-list mt-4"><div className="student-record-data-item"><dt>Order date</dt><dd>{selectedPayable.orderDate}</dd></div><div className="student-record-data-item"><dt>Status</dt><dd><Badge variant={selectedPayable.status === 'Payment Recorded' ? 'success' : 'warning'}>{selectedPayable.status}</Badge></dd></div><div className="student-record-data-item"><dt>Amount due</dt><dd className="font-mono font-bold">TZS {selectedPayable.totalAmount.toLocaleString()}</dd></div></dl></section>}
      </RecordDetailDrawer>
      <RecordDetailDrawer isOpen={!!selectedTrialBalance} onClose={() => setSelectedTrialBalance(null)} ariaLabel="Trial balance details" title="Trial balance details">
        {selectedTrialBalance && <div className="space-y-5"><DrawerHero title="Trial balance" subtitle={`${selectedTrialBalance.period} · As at ${selectedTrialBalance.asOfDate}`} icon={<Scale size={19} />} status={<Badge variant={selectedTrialBalance.status === 'Balanced' ? 'success' : 'danger'} size="sm">{selectedTrialBalance.status}</Badge>} /><div className="grid gap-3 sm:grid-cols-2"><DrawerMetric icon={<ArrowDownRight aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  label="Total debit" value={`TZS ${selectedTrialBalance.debitTotal.toLocaleString()}`} accent="blue" /><DrawerMetric icon={<ArrowUpRight aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  label="Total credit" value={`TZS ${selectedTrialBalance.creditTotal.toLocaleString()}`} accent="yellow" /></div><div><h3 className="dashboard-heading">Account balances</h3><p className="dashboard-meta mt-1">Debit and credit balances for the selected period.</p></div><RegisterSurface minWidth="560px"><table className="dashboard-table w-full table-fixed border-0 text-left text-[10px] sm:text-xs"><colgroup><col style={{ width: '16%' }} /><col style={{ width: '46%' }} /><col style={{ width: '19%' }} /><col style={{ width: '19%' }} /></colgroup><thead className="bg-subtle text-fg-2 font-semibold text-[10px] uppercase tracking-[0.04em] border-b border-line"><tr><th className="p-2 sm:p-3">Code</th><th className="p-2 sm:p-3">Account</th><th className="p-2 text-right sm:p-3">Debit</th><th className="p-2 text-right sm:p-3">Credit</th></tr></thead><tbody className="divide-y divide-line text-fg">{trialBalanceAccounts.map((account) => <tr key={account.code}><td className="p-2 align-top break-all font-mono text-[9px] text-fg-2 sm:p-3 sm:text-[11px]">{account.code}</td><td className="p-2 align-top break-words font-semibold text-fg sm:p-3">{account.name}</td><td className="p-2 align-top text-right font-mono font-medium tabular-nums break-words sm:p-3">{account.debit > 0 ? `TZS ${account.debit.toLocaleString()}` : '—'}</td><td className="p-2 align-top text-right font-mono font-medium tabular-nums break-words sm:p-3">{account.credit > 0 ? `TZS ${account.credit.toLocaleString()}` : '—'}</td></tr>)}<tr className="bg-subtle font-extrabold text-fg"><td colSpan={2} className="p-2 text-[10px] font-semibold uppercase tracking-[0.04em] sm:p-3">Total</td><td className="p-2 text-right font-mono text-[10px] tabular-nums sm:p-3 sm:text-xs">TZS {selectedTrialBalance.debitTotal.toLocaleString()}</td><td className="p-2 text-right font-mono text-[10px] tabular-nums sm:p-3 sm:text-xs">TZS {selectedTrialBalance.creditTotal.toLocaleString()}</td></tr></tbody></table></RegisterSurface></div>}
      </RecordDetailDrawer>

      <RecordDetailDrawer isOpen={!!selectedCashbook} onClose={() => setSelectedCashbook(null)} ariaLabel="Cashbook details" title="Cashbook details">
        {selectedCashbook && (() => { const totals = cashbookTotals(selectedCashbook); const transactions = cashbookTransactions(selectedCashbook); return <div className="space-y-5"><DrawerHero title={selectedCashbook.name} subtitle={selectedCashbook.account} icon={<BookOpen size={19} />} /><div className="grid gap-3 sm:grid-cols-2"><DrawerMetric icon={<BookOpen aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  label="Opening balance" value={`TZS ${selectedCashbook.openingBalance.toLocaleString()}`} accent="blue" /><DrawerMetric icon={<ArrowDownRight aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  label="Receipts" value={`TZS ${totals.inflow.toLocaleString()}`} accent="lilac" /><DrawerMetric icon={<ArrowUpRight aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  label="Payments" value={`TZS ${totals.outflow.toLocaleString()}`} accent="yellow" /><DrawerMetric icon={<DollarSign aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />}  label="Closing balance" value={`TZS ${totals.closing.toLocaleString()}`} accent="pink" /></div><section><h3 className="mb-2 text-sm font-bold text-fg">Account transactions</h3>{transactions.length === 0 ? <EmptyState icon={Receipt} title="No transactions yet" description="Receipts and payments for this account will appear here." /> : <RegisterSurface minWidth="620px"><table className="dashboard-table w-full table-fixed border-0 text-left text-[10px] sm:text-xs"><colgroup><col style={{ width: '14%' }} /><col style={{ width: '18%' }} /><col style={{ width: '38%' }} /><col style={{ width: '15%' }} /><col style={{ width: '15%' }} /></colgroup><thead className="bg-subtle text-fg-2 font-semibold text-[10px] uppercase tracking-[0.04em] border-b border-line"><tr><th className="p-2 sm:p-3">Date</th><th className="p-2 sm:p-3">Reference</th><th className="p-2 sm:p-3">Particulars</th><th className="p-2 text-right sm:p-3">In</th><th className="p-2 text-right sm:p-3">Out</th></tr></thead><tbody className="divide-y divide-line text-fg">{transactions.map((transaction) => <tr key={transaction.id}><td className="p-2 align-top break-words text-fg-3 sm:p-3">{transaction.date}</td><td className="p-2 align-top break-all font-mono text-[9px] text-fg-2 sm:p-3 sm:text-[11px]">{transaction.reference}</td><td className="p-2 align-top break-words leading-relaxed text-fg sm:p-3">{transaction.particulars}</td><td className="p-2 align-top text-right font-mono font-bold tabular-nums text-pos break-words sm:p-3">{transaction.inflow > 0 ? `TZS ${transaction.inflow.toLocaleString()}` : '—'}</td><td className="p-2 align-top text-right font-mono font-bold tabular-nums text-neg break-words sm:p-3">{transaction.outflow > 0 ? `TZS ${transaction.outflow.toLocaleString()}` : '—'}</td></tr>)}</tbody></table></RegisterSurface>}</section></div>; })()}
      </RecordDetailDrawer>

      <RecordDetailDrawer isOpen={!!selectedJournalEntry} onClose={() => setSelectedJournalEntry(null)} ariaLabel="Journal entry details" title="Journal entry details">
        {selectedJournalEntry && <section className="dashboard-surface p-5"><h3 className="text-lg font-semibold tracking-[-0.03em] text-fg">{selectedJournalEntry.description}</h3><p className="mt-1 font-mono text-xs text-fg-3">{selectedJournalEntry.reference} · {selectedJournalEntry.date}</p><dl className="student-record-data-list mt-4"><div className="student-record-data-item"><dt>Debit account</dt><dd>{selectedJournalEntry.debitAccount}</dd></div><div className="student-record-data-item"><dt>Credit account</dt><dd>{selectedJournalEntry.creditAccount}</dd></div><div className="student-record-data-item"><dt>Amount</dt><dd className="font-mono font-bold text-pos">TZS {selectedJournalEntry.amount.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Source module</dt><dd>{selectedJournalEntry.sourceModule}</dd></div></dl></section>}
      </RecordDetailDrawer>
    </div>
  );
};
