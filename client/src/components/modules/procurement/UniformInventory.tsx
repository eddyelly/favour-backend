import { Package as EmptyIcon } from 'lucide-react';
import { EmptyState } from '../../common/EmptyState';
import React, { useState } from 'react';
import {
  Plus,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  ArrowRightLeft,
  Receipt,
  RotateCcw,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { UniformItem, UniformTransaction } from '../../../types';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';
import { WorkspacePageHeader } from '../../common/WorkspacePageHeader';
import { RegisterSurface } from '../../common/RegisterSurface';
import { PageMetric } from '../../common/PageMetric';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { RecordDetailDrawer } from '../../common/RecordDetailDrawer';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { recordFilterOptions } from '../../common/recordFilterOptions';
import { UniformSalesModal } from './UniformSalesModal';
import { CashHandoverModal } from './CashHandoverModal';

export const UniformInventory: React.FC = () => {
  const { uniformItems, uniformTransactions } = useData();

  const [selectedItem, setSelectedItem] = useState<UniformItem | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<UniformTransaction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [salesQuery, setSalesQuery] = useState('');
  const [salesMethod, setSalesMethod] = useState('all');
  const [salesRecipient, setSalesRecipient] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [isSalesModalOpen, setIsSalesModalOpen] = useState(false);
  const [isHandoverModalOpen, setIsHandoverModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'inventory' | 'sales_log'>('inventory');

  // Filter items
  const filteredItems = uniformItems.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQ = !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
    const matchesC = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesLow = !showLowStockOnly || item.status === 'Low Stock' || item.status === 'Out of Stock';
    return matchesQ && matchesC && matchesLow;
  });

  const visibleSales = uniformTransactions.filter((transaction) => {
    const query = salesQuery.trim().toLowerCase();
    return (!query || [transaction.receiptNumber, transaction.transactionDate, transaction.itemName, transaction.recipientName, transaction.studentAdmissionNo ?? ''].some((value) => value.toLowerCase().includes(query))) && (salesMethod === 'all' || transaction.paymentMethod === salesMethod) && (salesRecipient === 'all' || transaction.recipientType === salesRecipient);
  });

  const lowStockCount = uniformItems.filter((i) => i.status === 'Low Stock' || i.status === 'Out of Stock').length;
  const pendingCashCount = uniformTransactions.filter((tx) => tx.paymentMethod === 'Cash' && !tx.cashHandoverConfirmed).length;

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <WorkspacePageHeader title="Uniforms" actions={<div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            icon={<ArrowRightLeft size={14} />}
            onClick={() => setIsHandoverModalOpen(true)}
          >
            Handover {pendingCashCount > 0 && `(${pendingCashCount})`}
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Plus size={14} />}
            onClick={() => setIsSalesModalOpen(true)}
          >
            New Sale
          </Button>
        </div>} />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Uniform summary">
        <PageMetric label="Varieties" value={`${uniformItems.length} SKUs`} detail="Sizes" accent="pink" icon={<CheckCircle2 aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="In Stock" value={`${uniformItems.reduce((acc, i) => acc + i.quantityInStock, 0)} Pcs`} detail="Total" accent="blue" icon={<CheckCircle2 aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Low Stock" value={lowStockCount} detail="Reorder" accent="yellow" icon={<AlertTriangle aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Pending Handover" value={pendingCashCount} detail="Sales" accent="lilac" icon={<DollarSign aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      </section>

      {/* Tabs */}
      <div className="workspace-tabs">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`workspace-tab ${activeTab === 'inventory' ? 'workspace-tab-active' : ''}`}
        >
          Inventory ({uniformItems.length})
        </button>
        <button
          onClick={() => setActiveTab('sales_log')}
          className={`workspace-tab ${activeTab === 'sales_log' ? 'workspace-tab-active' : ''}`}
        >
          Sales Log ({uniformTransactions.length})
        </button>
      </div>

      {/* TAB 1: INVENTORY TABLE */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <DataExplorerToolbar
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search uniform item, category..."
            searchAriaLabel="Search uniform items"
            filterOptions={[{ value: selectedCategory, onChange: setSelectedCategory, ariaLabel: 'Category', defaultValue: 'all', options: recordFilterOptions(uniformItems.map((item) => item.category), 'All categories') }]}
            filters={<button type="button" aria-pressed={showLowStockOnly} onClick={() => setShowLowStockOnly(!showLowStockOnly)} className={`dashboard-filter ${showLowStockOnly ? 'dashboard-filter-active' : ''}`}>Low Stock Only</button>}
          />


          {filteredItems.length === 0 ? <EmptyState icon={EmptyIcon} title={uniformItems.length ? 'No matching uniform items' : 'No uniform items yet'} description={uniformItems.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={uniformItems.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setShowLowStockOnly(false); }}>Clear search and filters</Button> : undefined} /> : <RegisterSurface minWidth="840px">
            <table className="dashboard-table w-full text-left text-xs">
              <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-3.5">Item Name & Category</th>
                  <th className="p-3.5 text-center">Size</th>
                  <th className="p-3.5 text-center">In Stock</th>
                  <th className="p-3.5 text-center">Min. Threshold</th>
                  <th className="p-3.5 text-right">Cost Price</th>
                  <th className="p-3.5 text-right">Selling Price</th>
                  <th className="p-3.5">Supplier</th>
                  <th className="p-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg">
                {filteredItems.map((item) => (
                  <DrawerTableRow key={item.id} label={`Open ${item.name} details`} onOpen={() => setSelectedItem(item)}>
                    <td className="p-3.5">
                      <div className="font-bold text-stone-900">{item.name}</div>
                      <div className="type-caption text-stone-500">{item.category}</div>
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="px-2.5 py-1 rounded-lg bg-stone-100 font-bold type-caption text-stone-800">
                        {item.size}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <span className={`font-black tabular-nums ${item.quantityInStock <= item.reorderThreshold ? 'text-rose-600' : 'text-stone-900'}`}>
                        {item.quantityInStock} {item.unit}
                      </span>
                    </td>
                    <td className="p-3.5 text-center font-mono-code text-stone-500 tabular-nums">
                      {item.reorderThreshold} {item.unit}
                    </td>
                    <td className="p-3.5 text-right text-stone-500 tabular-nums">
                      TZS {item.purchaseCost.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-bold text-stone-900 tabular-nums">
                      TZS {item.sellingPrice.toLocaleString()}
                    </td>
                    <td className="p-3.5 type-caption text-stone-600">{item.supplier}</td>
                    <td className="p-3.5 text-center">
                      {item.status === 'In Stock' && <Badge variant="success">In Stock</Badge>}
                      {item.status === 'Low Stock' && <Badge variant="warning">Low Stock</Badge>}
                      {item.status === 'Out of Stock' && <Badge variant="danger">Out of Stock</Badge>}
                    </td>
                  </DrawerTableRow>
                ))}
              </tbody>
            </table>
          </RegisterSurface>}
        </div>
      )}

      {/* TAB 2: SALES & ISSUANCE LOG */}
      {activeTab === 'sales_log' && (
        <div className="space-y-3">
          <DataExplorerToolbar searchValue={salesQuery} onSearchChange={setSalesQuery} searchPlaceholder="Search receipt, item, recipient or date..." searchAriaLabel="Search uniform sales" filterOptions={[
            { value: salesMethod, onChange: setSalesMethod, ariaLabel: 'Payment method', defaultValue: 'all', options: recordFilterOptions(uniformTransactions.map((transaction) => transaction.paymentMethod), 'All methods') },
            { value: salesRecipient, onChange: setSalesRecipient, ariaLabel: 'Recipient type', defaultValue: 'all', options: recordFilterOptions(uniformTransactions.map((transaction) => transaction.recipientType), 'All recipients') },
          ]} />

          <h3 className="dashboard-heading">Uniform Issued & Sales Register</h3>
          {visibleSales.length === 0 ? <EmptyState icon={Receipt} title={uniformTransactions.length ? 'No matching uniform sales' : 'No uniform sales yet'} description={uniformTransactions.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={uniformTransactions.length ? <Button variant="secondary" onClick={() => { setSalesQuery(''); setSalesMethod('all'); setSalesRecipient('all'); }}>Clear search and filters</Button> : undefined} /> : <RegisterSurface minWidth="840px">
            <table className="dashboard-table w-full text-left text-xs">
              <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                <tr>
                  <th className="p-3.5">Receipt #</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Item Description</th>
                  <th className="p-3.5 text-center">Qty</th>
                  <th className="p-3.5">Recipient</th>
                  <th className="p-3.5">Payment Method</th>
                  <th className="p-3.5 text-right">Total Amount</th>
                  <th className="p-3.5 text-center">Cash Reconciliation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg">
                {visibleSales.map((tx) => (
                  <DrawerTableRow key={tx.id} label={`Open ${tx.receiptNumber} details`} onOpen={() => setSelectedTransaction(tx)}>
                    <td className="p-3.5 font-mono-code font-bold text-indigo-700">{tx.receiptNumber}</td>
                    <td className="p-3.5 text-stone-600">{tx.transactionDate}</td>
                    <td className="p-3.5 font-semibold text-stone-900">{tx.itemName}</td>
                    <td className="p-3.5 text-center font-bold tabular-nums">{tx.quantity}</td>
                    <td className="p-3.5">
                      <div className="font-semibold text-stone-800">{tx.recipientName}</div>
                      <div className="type-caption text-stone-400">
                        {tx.recipientType} {tx.studentAdmissionNo && `(${tx.studentAdmissionNo})`}
                      </div>
                    </td>
                    <td className="p-3.5 font-medium">{tx.paymentMethod}</td>
                    <td className="p-3.5 text-right font-black text-stone-900 tabular-nums">
                      TZS {tx.totalAmount.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-center">
                      {tx.paymentMethod === 'Cash' ? (
                        tx.cashHandoverConfirmed ? (
                          <Badge variant="success">Handed to {tx.cashHandedOverTo?.split(' ')[0]}</Badge>
                        ) : (
                          <Badge variant="warning">Pending Handover</Badge>
                        )
                      ) : (
                        <Badge variant="info">Electronic</Badge>
                      )}
                    </td>
                  </DrawerTableRow>
                ))}
              </tbody>
            </table>
          </RegisterSurface>}
        </div>
      )}

      <RecordDetailDrawer isOpen={!!selectedItem} onClose={() => setSelectedItem(null)} title="Uniform item" ariaLabel="Uniform item details">
        {selectedItem && <section className="dashboard-surface p-5"><h3 className="dashboard-heading">{selectedItem.name}</h3><dl className="student-record-data-list mt-4">
          <div className="student-record-data-item"><dt>Category</dt><dd>{selectedItem.category}</dd></div><div className="student-record-data-item"><dt>Size</dt><dd>{selectedItem.size}</dd></div><div className="student-record-data-item"><dt>In stock</dt><dd>{selectedItem.quantityInStock} {selectedItem.unit}</dd></div><div className="student-record-data-item"><dt>Reorder threshold</dt><dd>{selectedItem.reorderThreshold} {selectedItem.unit}</dd></div><div className="student-record-data-item"><dt>Selling price</dt><dd>TZS {selectedItem.sellingPrice.toLocaleString()}</dd></div><div className="student-record-data-item"><dt>Supplier</dt><dd>{selectedItem.supplier}</dd></div><div className="student-record-data-item"><dt>Status</dt><dd>{selectedItem.status}</dd></div>
        </dl></section>}
      </RecordDetailDrawer>
      <RecordDetailDrawer isOpen={!!selectedTransaction} onClose={() => setSelectedTransaction(null)} title="Uniform sale" ariaLabel="Uniform sale details">
        {selectedTransaction && <section className="dashboard-surface p-5"><h3 className="dashboard-heading">{selectedTransaction.receiptNumber}</h3><dl className="student-record-data-list mt-4">
          <div className="student-record-data-item"><dt>Date</dt><dd>{selectedTransaction.transactionDate}</dd></div><div className="student-record-data-item"><dt>Item</dt><dd>{selectedTransaction.itemName}</dd></div><div className="student-record-data-item"><dt>Quantity</dt><dd>{selectedTransaction.quantity}</dd></div><div className="student-record-data-item"><dt>Recipient</dt><dd>{selectedTransaction.recipientName}</dd></div><div className="student-record-data-item"><dt>Payment method</dt><dd>{selectedTransaction.paymentMethod}</dd></div><div className="student-record-data-item"><dt>Total</dt><dd>TZS {selectedTransaction.totalAmount.toLocaleString()}</dd></div>
        </dl></section>}
      </RecordDetailDrawer>

      {/* Modals */}
      <UniformSalesModal
        isOpen={isSalesModalOpen}
        onClose={() => setIsSalesModalOpen(false)}
      />

      <CashHandoverModal
        isOpen={isHandoverModalOpen}
        onClose={() => setIsHandoverModalOpen(false)}
      />
    </div>
  );
};
