import React, { useState } from 'react';
import {
  Plus,
  Truck,
  FileCheck,
  ArrowRight,
  ShoppingCart,
  Wallet,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { PurchaseOrder } from '../../../types';
import { Button } from '../../common/Button';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { recordFilterOptions } from '../../common/recordFilterOptions';
import { FormField } from '../../common/FormField';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { WorkspacePageHeader } from '../../common/WorkspacePageHeader';
import { PageMetric } from '../../common/PageMetric';
import { MetricPanel } from '../../common/MetricPanel';
import { WorkflowProgress } from '../../common/WorkflowProgress';

export const PurchaseOrders: React.FC = () => {
  const { purchaseOrders, createPurchaseOrder, advancePOStatus } = useData();
  const { currentUser } = useAuth();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [supplierName, setSupplierName] = useState('Dar Garments Ltd');
  const [expectedDate, setExpectedDate] = useState('2026-03-30');
  const [itemDesc, setItemDesc] = useState('Short Sleeve White Uniform Shirt (Size M)');
  const [qty, setQty] = useState(50);
  const [unitPrice, setUnitPrice] = useState(13000);

  const statuses: PurchaseOrder['status'][] = [
    'Requisition',
    'Requested',
    'Approved',
    'Ordered',
    'Received',
    'Verified',
    'Payment Recorded',
  ];

  const visibleOrders = purchaseOrders.filter((order) => {
    const search = query.trim().toLowerCase();
    return (!search || [order.orderNumber, order.supplierName, order.orderDate, order.expectedDeliveryDate, ...order.items.map((item) => item.description)].some((value) => value.toLowerCase().includes(search))) && (statusFilter === 'all' || order.status === statusFilter) && (supplierFilter === 'all' || order.supplierName === supplierFilter);
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierName || !itemDesc || qty <= 0 || unitPrice <= 0) return;

    createPurchaseOrder({
      requestedBy: `${currentUser.name} (${currentUser.roles[0]})`,
      supplierName,
      orderDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: expectedDate,
      items: [
        {
          description: itemDesc,
          quantityRequested: qty,
          quantityReceived: qty,
          unitPrice,
          total: qty * unitPrice,
        },
      ],
      totalAmount: qty * unitPrice,
      notes: 'Standard procurement requisition for school store.',
    });

    setIsCreateModalOpen(false);
  };

  const getNextStatus = (current: PurchaseOrder['status']): PurchaseOrder['status'] | null => {
    const idx = statuses.indexOf(current);
    if (idx >= 0 && idx < statuses.length - 1) {
      return statuses[idx + 1];
    }
    return null;
  };

  const handleAdvance = (po: PurchaseOrder) => {
    const next = getNextStatus(po.status);
    if (!next) return;

    // Dual-Control Governance: Requester cannot self-approve their own purchase requisition
    if (next === 'Approved') {
      const requester = po.requestedBy?.toLowerCase().trim();
      const currentUserName = currentUser?.name?.toLowerCase().trim();
      if (requester && currentUserName && requester === currentUserName) {
        alert('Dual-Control Gate Violation: Requisition officers cannot approve their own purchase requests (SELF_APPROVAL_FORBIDDEN).');
        return;
      }
    }

    let refNote: string | undefined = undefined;
    if (next === 'Received') {
      const damagedQty = prompt('Enter quantity of damaged or rejected items (if any, default 0):', '0');
      if (damagedQty && Number(damagedQty) > 0) {
        refNote = `GRN Logged: ${damagedQty} damaged items recorded for replacement claim.`;
      }
    } else if (next === 'Verified') {
      refNote = prompt('Enter supplier delivery note or invoice number (e.g. INV-DG-9921):') || 'INV-VERIFIED';
    } else if (next === 'Payment Recorded') {
      refNote = prompt('Enter payment bank/cheque reference (e.g. CRDB-CHQ-99120):') || 'PAID-BANK';
    }

    advancePOStatus(po.id, next, currentUser.name, refNote);
  };

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <WorkspacePageHeader title="Purchase Orders" actions={
        <Button
          variant="primary"
          size="md"
          icon={<Plus size={16} />}
          onClick={() => setIsCreateModalOpen(true)}
        >
          New Order
        </Button>
      } />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Purchase order summary">
        <PageMetric label="Purchase orders" value={purchaseOrders.length} accent="pink" icon={<ShoppingCart aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Awaiting delivery" value={purchaseOrders.filter((order) => ['Requested', 'Approved', 'Ordered'].includes(order.status)).length} accent="blue" icon={<Truck aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Awaiting payment" value={purchaseOrders.filter((order) => ['Received', 'Verified'].includes(order.status)).length} accent="yellow" icon={<FileCheck aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Total order value" value={`TZS ${purchaseOrders.reduce((sum, order) => sum + order.totalAmount, 0).toLocaleString()}`} accent="lilac" icon={<Wallet aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      </section>

      <DataExplorerToolbar searchValue={query} onSearchChange={setQuery} searchPlaceholder="Search order, supplier, item or date..." searchAriaLabel="Search purchase orders" filterOptions={[
        { value: statusFilter, onChange: setStatusFilter, ariaLabel: 'Status', defaultValue: 'all', options: recordFilterOptions(purchaseOrders.map((order) => order.status), 'All statuses') },
        { value: supplierFilter, onChange: setSupplierFilter, ariaLabel: 'Supplier', defaultValue: 'all', options: recordFilterOptions(purchaseOrders.map((order) => order.supplierName), 'All suppliers') },
      ]} />
      {visibleOrders.length === 0 && <p className="workspace-panel p-8 text-center text-sm text-fg-3" role="status">No orders match your search or filters.</p>}

      {/* PO Cards */}
      <div className="space-y-4">
        {visibleOrders.map((po) => {
          const next = getNextStatus(po.status);

          return (
            <div
              key={po.id}
              className="workspace-panel p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-indigo-700 text-base">{po.orderNumber}</span>
                  <Badge variant={po.status === 'Payment Recorded' ? 'success' : 'warning'}>
                    {po.status}
                  </Badge>
                </div>
                <div className="text-xs text-stone-500">
                  Order Date: <strong>{po.orderDate}</strong> • Expected Delivery: <strong>{po.expectedDeliveryDate}</strong>
                </div>
              </div>

              <WorkflowProgress steps={statuses} current={po.status} label={`Progress for ${po.orderNumber}`} />

              {/* Equal-height dashboard panels retain the full order details. */}
              <div className="grid items-stretch gap-3 md:grid-cols-2">
                <MetricPanel accent="blue">
                  <span className="text-xs font-semibold">Supplier &amp; items requested</span>
                  <h3 className="mt-2 break-words text-base font-bold">{po.supplierName}</h3>
                  <ul className="mt-3 space-y-2 text-xs">
                    {po.items.map((item, index) => <li key={index} className="flex items-start justify-between gap-3 border-b border-black/10 pb-2 last:border-0 last:pb-0"><span className="min-w-0 break-words">{item.quantityRequested} × {item.description}</span><span className="shrink-0 font-mono font-semibold tabular-nums">TZS {item.total.toLocaleString()}</span></li>)}
                  </ul>
                  {po.notes && <p className="mt-3 break-words text-xs leading-relaxed"><span className="font-semibold">Notes:</span> {po.notes}</p>}
                </MetricPanel>
                <MetricPanel accent="yellow">
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-semibold">Total order value</span>
                    <strong className="mt-2 block break-words font-mono text-xl font-bold tabular-nums">TZS {po.totalAmount.toLocaleString()}</strong>
                    {po.invoiceNumber && <p className="mt-3 break-words text-xs"><span className="font-semibold">Verified invoice:</span> {po.invoiceNumber}</p>}
                    {po.paymentReference && <p className="mt-1 break-words text-xs"><span className="font-semibold">Payment reference:</span> {po.paymentReference}</p>}
                  </div>
                  {next && <Button variant="blue" size="sm" icon={<ArrowRight size={14} />} onClick={() => handleAdvance(po)} className="mt-4 self-start">Advance to “{next}”</Button>}
                </MetricPanel>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create PO Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Purchase Order Requisition"
        subtitle="Initiate procurement workflow for school items"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Supplier Name" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
            <input
              type="text"
              required
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>

          <FormField label="Item Description" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
            <input
              type="text"
              required
              value={itemDesc}
              onChange={(e) => setItemDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Quantity Requested" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="number"
                min={1}
                required
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </FormField>
            <FormField label="Unit Cost (TZS)" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
              <input
                type="number"
                min={100}
                required
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </FormField>
          </div>

          <FormField label="Expected Delivery Date" labelClassName="block text-xs font-semibold text-stone-700 mb-1">
            <input
              type="date"
              value={expectedDate}
              onChange={(e) => setExpectedDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>

          <div className="p-3.5 rounded-2xl bg-stone-100 flex items-center justify-between text-stone-800">
            <span className="text-xs text-stone-500 font-semibold uppercase">Total Estimated PO</span>
            <span className="text-base font-black">TZS {(qty * unitPrice).toLocaleString()}</span>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Requisition
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
