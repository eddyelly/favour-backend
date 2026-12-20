import React, { useState } from 'react';
import { Plus, ArrowRightLeft, CheckCircle2, Package, AlertTriangle, Upload, Building } from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { WorkspacePageHeader } from '../../common/WorkspacePageHeader';
import { FormField } from '../../common/FormField';
import { FormSection, FormGrid, FormActions, ChoiceSwitcher } from '../../common/FormLayout';
import { PageMetric } from '../../common/PageMetric';
import { RegisterSurface } from '../../common/RegisterSurface';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { RecordDetailDrawer } from '../../common/RecordDetailDrawer';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { recordFilterOptions } from '../../common/recordFilterOptions';

import { GeneralStoreItem } from '../../../types';
import { BulkUploadModal } from '../../common/BulkUploadModal';
import { EmptyState } from '../../common/EmptyState';

export const GeneralStore: React.FC = () => {
  const { generalStores, generalIssueLogs, issueGeneralStoreItem, stockRequests, requestStockAddition, reviewStockRequest, addGeneralStoreItem } = useData();
  const { currentUser } = useAuth();
  const [selectedRecord, setSelectedRecord] = useState<(typeof generalIssueLogs)[number] | null>(null);

  const [activeView, setActiveView] = useState<'stock' | 'requests' | 'history'>('stock');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [inventoryItemId, setInventoryItemId] = useState<string | null>(null);
  const [historyQuery, setHistoryQuery] = useState('');
  const [historyItem, setHistoryItem] = useState('all');
  const [historyRecipient, setHistoryRecipient] = useState('all');
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [itemId, setItemId] = useState(generalStores[0]?.id || '');
  const [qty, setQty] = useState(1);
  const [issuedTo, setIssuedTo] = useState('Sarah Mwangi (Teacher)');
  const [purpose, setPurpose] = useState('Weekly classroom chalk & exercise books');

  // Request Addition Modal
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [selectedItemForAddition, setSelectedItemForAddition] = useState<GeneralStoreItem | null>(null);
  const [additionQty, setAdditionQty] = useState(25);
  const [additionReason, setAdditionReason] = useState('Preparation for upcoming term operations');

  // Add New Item Modal (Admin)
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<GeneralStoreItem['category']>('Stationery');
  const [newItemQuantity, setNewItemQuantity] = useState(50);
  const [newItemUnit, setNewItemUnit] = useState('Pieces');
  const [newItemThreshold, setNewItemThreshold] = useState(15);

  // Review Modal

  const isProcurementOrAdmin =
    currentUser.roles.includes('procurement_officer') ||
    currentUser.roles.includes('school_admin') ||
    currentUser.roles.includes('system_admin') ||
    currentUser.roles.includes('storekeeper');

  const pendingRequestsCount = stockRequests.filter((r) => r.status === 'Pending Procurement Approval').length;


  const selectedItem = generalStores.find((g) => g.id === itemId);

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || qty <= 0 || !issuedTo || !purpose) return;

    try {
      issueGeneralStoreItem(selectedItem.id, qty, issuedTo, purpose, currentUser.name);
      setIsIssueModalOpen(false);
      setQty(1);
    } catch (err: any) {
      alert(err.message || 'Error issuing item');
    }
  };

  const filteredItems = generalStores.filter((item) => {
    const search = searchQuery.trim().toLowerCase();
    const lowStock = item.quantityInStock <= item.minimumThreshold;
    return (!search || [item.name, item.category, item.unit].some((value) => value.toLowerCase().includes(search))) && (categoryFilter === 'all' || item.category === categoryFilter) && (stockFilter === 'all' || (stockFilter === 'low' ? lowStock : !lowStock));
  });
  const inventoryItem = generalStores.find((item) => item.id === inventoryItemId);
  const lowStockCount = generalStores.filter((item) => item.quantityInStock <= item.minimumThreshold).length;

  const visibleIssueLogs = generalIssueLogs.filter((log) => {
    const search = historyQuery.trim().toLowerCase();
    return (!search || [log.date, log.itemName, log.issuedTo, log.purpose, log.authorizedBy].some((value) => value.toLowerCase().includes(search))) && (historyItem === 'all' || log.itemName === historyItem) && (historyRecipient === 'all' || log.issuedTo === historyRecipient);
  });

  const handleConfirmStockRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForAddition || additionQty <= 0) return;

    requestStockAddition(
      selectedItemForAddition.id,
      additionQty,
      additionReason,
      currentUser.name,
      currentUser.roles[0] || 'Staff'
    );
    setIsRequestModalOpen(false);
    alert(
      `Stock addition request for +${additionQty} ${selectedItemForAddition.unit} submitted to Procurement Department. Principal notified.`
    );
  };

  const handleCreateNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    addGeneralStoreItem({
      name: newItemName.trim(),
      category: newItemCategory,
      quantityInStock: Number(newItemQuantity) || 0,
      unit: newItemUnit.trim() || 'Pieces',
      minimumThreshold: Number(newItemThreshold) || 10,
    });

    setIsAddItemModalOpen(false);
    setNewItemName('');
    setNewItemQuantity(50);
    alert('New inventory item successfully created and cataloged.');
  };

  const handleReviewAction = (requestId: string, status: 'Approved' | 'Rejected') => {
    if (!isProcurementOrAdmin) return;
    reviewStockRequest(requestId, status, currentUser.name, '');
  };


  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <WorkspacePageHeader title="General Store" description="Monitor stock levels and review item movements." actions={<>{isProcurementOrAdmin && <><Button variant="outline" icon={<Upload size={14} />} onClick={() => setIsBulkUploadOpen(true)}>Bulk Import</Button><Button variant="outline" icon={<Plus size={14} />} onClick={() => setIsAddItemModalOpen(true)}>Add Item</Button></>}
        <Button variant="outline" icon={<Plus size={14} />} onClick={() => { setSelectedItemForAddition(generalStores[0] || null); setIsRequestModalOpen(true); }}>Request Stock</Button>
        <Button
          variant="primary"
          size="md"
          icon={<Plus size={16} />}
          onClick={() => {
            setItemId(generalStores[0]?.id || '');
            setIsIssueModalOpen(true);
          }}
        >
          Issue Item
        </Button>
      </>} />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="General store summary">
        <PageMetric label="Stock items" value={generalStores.length} accent="pink" icon={<Package aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Available items" value={generalStores.length - lowStockCount} accent="blue" icon={<CheckCircle2 aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Low stock" value={lowStockCount} accent="yellow" icon={<AlertTriangle aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Issue records" value={generalIssueLogs.length} detail="Recorded movements" accent="lilac" icon={<ArrowRightLeft aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      </section>

      <ChoiceSwitcher label="General store views" value={activeView} onChange={setActiveView} options={[
        { value: 'stock', label: `Stock register (${generalStores.length})` },
        { value: 'requests', label: `Restock approvals (${pendingRequestsCount} pending)` },
        { value: 'history', label: `Movement history (${generalIssueLogs.length})` },
      ]} />

      {activeView === 'stock' && <>
      <DataExplorerToolbar searchValue={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder="Search store items or categories..." searchAriaLabel="Search store items" filterOptions={[
        { value: categoryFilter, onChange: setCategoryFilter, ariaLabel: 'Category', defaultValue: 'all', options: recordFilterOptions(generalStores.map((item) => item.category), 'All categories') },
        { value: stockFilter, onChange: setStockFilter, ariaLabel: 'Stock status', defaultValue: 'all', options: [{ value: 'all', label: 'All stock statuses' }, { value: 'available', label: 'Available' }, { value: 'low', label: 'Low stock' }] },
      ]} />

      <section className="space-y-3">
        <div><h3 className="dashboard-heading">Stock register</h3><p className="dashboard-meta mt-1">{filteredItems.length} of {generalStores.length} items · select an item to review its stock.</p></div>
        {filteredItems.length === 0 ? <EmptyState icon={Package} title={generalStores.length ? 'No matching stock items' : 'No stock items yet'} description={generalStores.length ? 'Try a different search or clear the filters.' : 'Add or import stock items to begin the register.'} action={generalStores.length ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setCategoryFilter('all'); setStockFilter('all'); }}>Clear search and filters</Button> : isProcurementOrAdmin ? <Button variant="primary" icon={<Plus size={14} />} onClick={() => setIsAddItemModalOpen(true)}>Add stock item</Button> : undefined} /> : <RegisterSurface minWidth="720px">
          <table className="dashboard-table w-full text-left text-xs"><thead><tr><th className="p-3">Item</th><th className="p-3">Category</th><th className="p-3 text-right">In stock</th><th className="p-3 text-right">Minimum</th><th className="p-3 text-center">Status</th><th className="p-3 text-right">Action</th></tr></thead>
            <tbody className="divide-y divide-line text-fg">{filteredItems.map((item) => <DrawerTableRow key={item.id} label={`View ${item.name} stock details`} onOpen={() => setInventoryItemId(item.id)}>
              <td className="p-3 font-semibold text-fg">{item.name}</td><td className="p-3 text-fg-2">{item.category}</td><td className="p-3 text-right font-mono font-semibold tabular-nums">{item.quantityInStock} {item.unit}</td><td className="p-3 text-right font-mono tabular-nums text-fg-2">{item.minimumThreshold} {item.unit}</td><td className="p-3 text-center"><Badge variant={item.quantityInStock <= item.minimumThreshold ? 'warning' : 'success'} size="sm">{item.quantityInStock <= item.minimumThreshold ? 'Low Stock' : 'Available'}</Badge></td>
              <td className="p-3 text-right"><Button variant="secondary" size="sm" icon={<ArrowRightLeft size={13} />} onClick={(event) => { event.stopPropagation(); setItemId(item.id); setIsIssueModalOpen(true); }}>Issue Item</Button></td>
            </DrawerTableRow>)}</tbody>
          </table>
        </RegisterSurface>}
      </section>

      </>}

      <RecordDetailDrawer isOpen={!!inventoryItem} onClose={() => setInventoryItemId(null)} ariaLabel="Stock item details" title="Stock item details">
        {inventoryItem && <><div className="student-record-hero"><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-semibold tracking-tight text-fg">{inventoryItem.name}</h2><Badge variant={inventoryItem.quantityInStock <= inventoryItem.minimumThreshold ? 'warning' : 'success'} size="sm">{inventoryItem.quantityInStock <= inventoryItem.minimumThreshold ? 'Low Stock' : 'Available'}</Badge></div><p className="mt-2 text-xs text-fg-3">{inventoryItem.category}</p></div>
          <section className="dashboard-surface p-5"><h3 className="dashboard-heading">Stock details</h3><dl className="student-record-data-list mt-4"><div className="student-record-data-item"><dt>Quantity in stock</dt><dd className="font-mono tabular-nums">{inventoryItem.quantityInStock} {inventoryItem.unit}</dd></div><div className="student-record-data-item"><dt>Minimum threshold</dt><dd className="font-mono tabular-nums">{inventoryItem.minimumThreshold} {inventoryItem.unit}</dd></div><div className="student-record-data-item"><dt>Last restocked</dt><dd>{inventoryItem.lastRestockedDate}</dd></div></dl></section>
          <div className="flex justify-end"><Button variant="primary" size="sm" icon={<ArrowRightLeft size={13} />} onClick={() => { setItemId(inventoryItem.id); setInventoryItemId(null); setIsIssueModalOpen(true); }}>Issue Item</Button></div></>}
      </RecordDetailDrawer>

      {activeView === 'history' && <>
      <DataExplorerToolbar searchValue={historyQuery} onSearchChange={setHistoryQuery} searchPlaceholder="Search movement, recipient, purpose or date..." searchAriaLabel="Search store movement history" filterOptions={[
        { value: historyItem, onChange: setHistoryItem, ariaLabel: 'Item', defaultValue: 'all', options: recordFilterOptions(generalIssueLogs.map((log) => log.itemName), 'All items') },
        { value: historyRecipient, onChange: setHistoryRecipient, ariaLabel: 'Collected by', defaultValue: 'all', options: recordFilterOptions(generalIssueLogs.map((log) => log.issuedTo), 'All recipients') },
      ]} />

      {/* Issuance Log Table */}
      <section className="space-y-3">
        <h3 className="dashboard-heading">Store Movement & Accountability History</h3>
        {visibleIssueLogs.length === 0 ? <EmptyState icon={ArrowRightLeft} title={generalIssueLogs.length ? 'No matching movements' : 'No stock movements yet'} description={generalIssueLogs.length ? 'Try a different search or clear the filters.' : 'Stock issues will appear here when they are recorded.'} action={generalIssueLogs.length ? <Button variant="secondary" onClick={() => { setHistoryQuery(''); setHistoryItem('all'); setHistoryRecipient('all'); }}>Clear search and filters</Button> : undefined} /> : <RegisterSurface minWidth="840px">
          <table className="dashboard-table w-full text-left text-xs">
            <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
              <tr>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Item Name</th>
                <th className="p-3.5 text-center">Qty Issued</th>
                <th className="p-3.5">Collected By</th>
                <th className="p-3.5">Purpose / Department</th>
                <th className="p-3.5">Authorized By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-fg">
              {visibleIssueLogs.map((log) => (
                <DrawerTableRow key={log.id} label={`Open ${log.itemName} details`} onOpen={() => setSelectedRecord(log)}>
                  <td className="p-3.5 text-stone-500">{log.date}</td>
                  <td className="p-3.5 font-bold text-stone-900">{log.itemName}</td>
                  <td className="p-3.5 text-center font-bold text-indigo-700">{log.quantity}</td>
                  <td className="p-3.5 font-semibold text-stone-800">{log.issuedTo}</td>
                  <td className="p-3.5 text-xs text-stone-600">{log.purpose}</td>
                  <td className="p-3.5 text-xs text-stone-500 font-medium">{log.authorizedBy}</td>
                </DrawerTableRow>
              ))}
            </tbody>
          </table>
        </RegisterSurface>}
      </section>

      </>}

      <RecordDetailDrawer isOpen={!!selectedRecord} onClose={() => setSelectedRecord(null)} ariaLabel="Store movement" title="Store movement">
        {selectedRecord && <section className="dashboard-surface p-5"><h3 className="dashboard-heading">{selectedRecord.itemName}</h3><dl className="student-record-data-list mt-4"><div className="student-record-data-item"><dt>Date</dt><dd>{selectedRecord.date}</dd></div><div className="student-record-data-item"><dt>Quantity</dt><dd>{selectedRecord.quantity}</dd></div><div className="student-record-data-item"><dt>Collected by</dt><dd>{selectedRecord.issuedTo}</dd></div><div className="student-record-data-item"><dt>Purpose</dt><dd>{selectedRecord.purpose}</dd></div><div className="student-record-data-item"><dt>Authorized by</dt><dd>{selectedRecord.authorizedBy}</dd></div></dl></section>}
      </RecordDetailDrawer>

      {/* Issue Modal */}
      {/* TAB 2: RESTOCK APPROVAL WORKFLOW */}
      {activeView === 'requests' && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
            <Building size={20} className="text-amber-800 mt-0.5 shrink-0" />
            <div className="text-xs text-amber-900">
              <strong className="font-bold">Procurement Approval Policy:</strong> Every request to add stock to the
              inventory is submitted through this workflow. The Procurement Department verifies supplier quotes and
              approves additions, while the Principal receives real-time notifications for complete institutional auditability.
            </div>
          </div>

          <div className="workspace-panel overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">Stock Addition Requests &amp; Approval History</h3>
              <span className="text-xs font-semibold text-stone-500">
                {stockRequests.length} total request records
              </span>
            </div>

            {stockRequests.length === 0 ? <EmptyState embedded icon={Building} title="No restock requests yet" description="Requests to add stock will appear here for review." /> : <div className="border border-stone-200/80 rounded-xl overflow-x-auto">
              <table className="dashboard-table w-full text-left text-xs">
                <thead className="bg-stone-50 text-stone-700 font-bold uppercase tracking-wider text-[10px] border-b border-stone-200">
                  <tr>
                    <th className="p-3">Req ID</th>
                    <th className="p-3">Item Description</th>
                    <th className="p-3 text-center">Requested Qty</th>
                    <th className="p-3">Requested By</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Justification</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-800">
                  {stockRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-stone-50/70">
                      <td className="p-3 font-mono font-bold text-[#161938]">{req.id}</td>
                      <td className="p-3 font-bold text-stone-900">{req.itemName}</td>
                      <td className="p-3 text-center font-bold font-mono text-emerald-700">
                        +{req.requestedQuantity} {req.unit}
                      </td>
                      <td className="p-3 text-stone-600">
                        {req.requestedBy}
                        <span className="block text-[10px] text-stone-400 font-semibold">{req.requestedByRole}</span>
                      </td>
                      <td className="p-3 text-stone-500">{req.requestDate}</td>
                      <td className="p-3 text-stone-600 max-w-xs">{req.reason}</td>
                      <td className="p-3 text-center">
                        {req.status === 'Approved' ? (
                          <Badge variant="success">Approved</Badge>
                        ) : req.status === 'Rejected' ? (
                          <Badge variant="danger">Rejected</Badge>
                        ) : (
                          <Badge variant="warning">Pending Procurement</Badge>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        {req.status === 'Pending Procurement Approval' && isProcurementOrAdmin ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                handleReviewAction(req.id, 'Approved');
                              }}
                              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-700 text-white hover:bg-emerald-800 cursor-pointer shadow-2xs"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                handleReviewAction(req.id, 'Rejected');
                              }}
                              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-rose-700 text-white hover:bg-rose-800 cursor-pointer shadow-2xs"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] font-medium text-stone-400">
                            {req.reviewedBy ? `By ${req.reviewedBy}` : 'Completed'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>}
          </div>
        </div>
      )}


      <Modal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        title="Issue Item from General Store"
        subtitle="Controlled item issuance with mandatory recipient and purpose"
      >
        <form onSubmit={handleIssue} className="space-y-5">
          <FormSection title="Stock item" description="Select the item and quantity to issue." accent="pink"><FormGrid>
          <FormField label="Select Item">
              <select
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              {generalStores.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — Current Stock: {item.quantityInStock} {item.unit}
                </option>
              ))}
            </select>
            </FormField>

          <FormField label="Quantity to Issue">
              <input
              type="number"
              min={1}
              max={selectedItem?.quantityInStock || 100}
              required
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm font-bold focus:ring-2 focus:ring-indigo-500"
            />
            </FormField>

          </FormGrid></FormSection>
          <FormSection title="Issuance details" description="Record who collected the item and why." accent="blue">
          <FormField label="Collected By (Staff / Teacher)">
              <input
              type="text"
              required
              value={issuedTo}
              onChange={(e) => setIssuedTo(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            />
            </FormField>

          <FormField label="Purpose / Reason">
              <input
              type="text"
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            />
            </FormField>

          </FormSection>
          <FormActions>
            <Button type="button" variant="outline" onClick={() => setIsIssueModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={<CheckCircle2 size={15} />}>
              Confirm Issuance
            </Button>
          </FormActions>
        </form>
      </Modal>
      {/* MODAL 2: REQUEST STOCK ADDITION (APPROVAL WORKFLOW) */}
      <Modal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        title="Request Stock Addition"
        subtitle={selectedItemForAddition ? `${selectedItemForAddition.name} — Requires Procurement Approval & Principal Alert` : ''}
      >
        <form onSubmit={handleConfirmStockRequest} className="space-y-4">
          <FormField label="Select Item">
            <select
              value={selectedItemForAddition?.id}
              onChange={(e) => {
                const found = generalStores.find((g) => g.id === e.target.value);
                setSelectedItemForAddition(found || null);
              }}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938] bg-white"
            >
              {generalStores.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.category}) — Current: {item.quantityInStock} {item.unit}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Additional Quantity Requested">
            <input
              type="number"
              min={1}
              required
              value={additionQty}
              onChange={(e) => setAdditionQty(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-bold font-mono focus:ring-2 focus:ring-[#161938]"
            />
          </FormField>

          <FormField label="Justification &amp; Operational Need">
            <textarea
              required
              rows={3}
              value={additionReason}
              onChange={(e) => setAdditionReason(e.target.value)}
              placeholder="Explain why this additional stock is required for school operations..."
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938]"
            />
          </FormField>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
            <strong>Notification:</strong> Upon submission, the Procurement Department will review and the
            Principal will receive an instant notification in their dashboard.
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsRequestModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" icon={<Plus size={14} />}>
              Submit to Procurement
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: ADD NEW INVENTORY ITEM (ADMIN) */}
      <Modal
        isOpen={isAddItemModalOpen}
        onClose={() => setIsAddItemModalOpen(false)}
        title="Add New Inventory Item to Store"
        subtitle="Create a new stock record with unit and replenishment threshold"
      >
        <form onSubmit={handleCreateNewItem} className="space-y-4">
          <FormField label="Item Name">
            <input
              type="text"
              required
              placeholder="e.g. Graph Books 100pgs, Sodium Hydroxide 500g, Floor Mops..."
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938]"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Category">
              <select
                value={newItemCategory}
                onChange={(e) => setNewItemCategory(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938] bg-white"
              >
                <option value="Stationery">Stationery</option>
                <option value="Teaching Materials">Teaching Materials</option>
                <option value="Cleaning Supplies">Cleaning Supplies</option>
                <option value="Maintenance">Maintenance</option>
                <option value="First Aid">First Aid</option>
              </select>
            </FormField>

            <FormField label="Unit of Measure">
              <input
                type="text"
                required
                placeholder="e.g. Pieces, Boxes, Jerrycans, Reams"
                value={newItemUnit}
                onChange={(e) => setNewItemUnit(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#161938]"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Opening Stock Quantity">
              <input
                type="number"
                min={0}
                required
                value={newItemQuantity}
                onChange={(e) => setNewItemQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-bold font-mono focus:ring-2 focus:ring-[#161938]"
              />
            </FormField>

            <FormField label="Reorder Minimum Threshold">
              <input
                type="number"
                min={1}
                required
                value={newItemThreshold}
                onChange={(e) => setNewItemThreshold(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-bold font-mono focus:ring-2 focus:ring-[#161938]"
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsAddItemModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Inventory Item
            </Button>
          </div>
        </form>
      </Modal>

      {/* Bulk Upload Modal */}
      <BulkUploadModal
        isOpen={isBulkUploadOpen}
        onClose={() => setIsBulkUploadOpen(false)}
        defaultTarget="inventory"
      />
    </div>
  );
};
