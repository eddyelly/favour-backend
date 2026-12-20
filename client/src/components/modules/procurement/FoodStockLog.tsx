import { ClipboardList as EmptyIcon } from 'lucide-react';
import { EmptyState } from '../../common/EmptyState';
import React, { useState } from 'react';
import { Plus, AlertCircle, Calendar } from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../common/Button';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { recordFilterOptions } from '../../common/recordFilterOptions';
import { Modal } from '../../common/Modal';
import { WorkspacePageHeader } from '../../common/WorkspacePageHeader';
import { FormField } from '../../common/FormField';
import { FormSection, FormGrid, FormSummary, FormActions } from '../../common/FormLayout';
import { RegisterSurface } from '../../common/RegisterSurface';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { RecordDetailDrawer } from '../../common/RecordDetailDrawer';

export const FoodStockLog: React.FC = () => {
  const { foodLogs, logFoodConsumption } = useData();
  const { currentUser } = useAuth();
  const [selectedRecord, setSelectedRecord] = useState<(typeof foodLogs)[number] | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [itemFilter, setItemFilter] = useState('all');
  const [recorderFilter, setRecorderFilter] = useState('all');
  const [itemName, setItemName] = useState('Azam Sembe Maize Flour');
  const [unit, setUnit] = useState('50kg Bags');
  const [openingStock, setOpeningStock] = useState<number>(32);
  const [receivedToday, setReceivedToday] = useState<number>(0);
  const [issuedToday, setIssuedToday] = useState<number>(3);
  const [spoiledWasted, setSpoiledWasted] = useState<number>(0);
  const [supplier, setSupplier] = useState('Azam Millers');
  const [notes, setNotes] = useState('Used for lunch ugali for students');

  const visibleLogs = foodLogs.filter((log) => {
    const search = query.trim().toLowerCase();
    return (!search || [log.itemName, log.date, log.notes ?? '', log.recordedBy, log.unit].some((value) => value.toLowerCase().includes(search))) && (itemFilter === 'all' || log.itemName === itemFilter) && (recorderFilter === 'all' || log.recordedBy === recorderFilter);
  });

  const closingStock = openingStock + receivedToday - issuedToday - spoiledWasted;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    logFoodConsumption({
      date: new Date().toISOString().split('T')[0],
      itemName,
      unit,
      openingStock,
      receivedToday,
      issuedToday,
      spoiledWasted,
      closingStock,
      supplier,
      notes,
      recordedBy: currentUser.name,
    });
    setIsModalOpen(false);
  };

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <WorkspacePageHeader title="Food Log" actions={
        <Button
          variant="primary"
          size="md"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Log Usage
        </Button>
      } />

      <DataExplorerToolbar searchValue={query} onSearchChange={setQuery} searchPlaceholder="Search item, date, notes or recorder..." searchAriaLabel="Search food stock records" filterOptions={[
        { value: itemFilter, onChange: setItemFilter, ariaLabel: 'Food item', defaultValue: 'all', options: recordFilterOptions(foodLogs.map((log) => log.itemName), 'All items') },
        { value: recorderFilter, onChange: setRecorderFilter, ariaLabel: 'Recorded by', defaultValue: 'all', options: recordFilterOptions(foodLogs.map((log) => log.recordedBy), 'All recorders') },
      ]} />

      {/* Table */}
      <section className="space-y-3">
        <h3 className="dashboard-heading">Register</h3>

        {visibleLogs.length === 0 ? <EmptyState icon={EmptyIcon} title={foodLogs.length ? 'No matching food stock records' : 'No food stock records yet'} description={foodLogs.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={foodLogs.length ? <Button variant="secondary" onClick={() => { setQuery(''); setItemFilter('all'); setRecorderFilter('all'); }}>Clear search and filters</Button> : <Button variant="primary" onClick={() => setIsModalOpen(true)}>Record stock movement</Button>} /> : <RegisterSurface minWidth="840px">
          <table className="dashboard-table w-full text-left text-xs">
            <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
              <tr>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Food Item</th>
                <th className="p-3.5 text-center">Opening</th>
                <th className="p-3.5 text-center text-emerald-700">+ Received</th>
                <th className="p-3.5 text-center text-rose-700">- Issued/Used</th>
                <th className="p-3.5 text-center text-amber-700">Wasted</th>
                <th className="p-3.5 text-center font-extrabold">= Closing Stock</th>
                <th className="p-3.5">Usage Notes & Recorded By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-fg">
              {visibleLogs.map((log) => (
                <DrawerTableRow key={log.id} label={`Open ${log.itemName} details`} onOpen={() => setSelectedRecord(log)}>
                  <td className="p-3.5 text-stone-600">{log.date}</td>
                  <td className="p-3.5 font-bold text-stone-900">{log.itemName}</td>
                  <td className="p-3.5 text-center font-mono">
                    {log.openingStock} {log.unit}
                  </td>
                  <td className="p-3.5 text-center font-mono text-emerald-700 font-bold">
                    +{log.receivedToday}
                  </td>
                  <td className="p-3.5 text-center font-mono text-rose-700 font-bold">
                    -{log.issuedToday}
                  </td>
                  <td className="p-3.5 text-center font-mono text-amber-700">
                    {log.spoiledWasted > 0 ? log.spoiledWasted : '0'}
                  </td>
                  <td className="p-3.5 text-center font-mono font-black text-indigo-900 bg-indigo-50/30">
                    {log.closingStock} {log.unit}
                  </td>
                  <td className="p-3.5 text-xs text-stone-600">
                    <div>{log.notes}</div>
                    <div className="text-[10px] text-stone-400 mt-0.5">By {log.recordedBy}</div>
                  </td>
                </DrawerTableRow>
              ))}
            </tbody>
          </table>
        </RegisterSurface>}
      </section>

      <RecordDetailDrawer isOpen={!!selectedRecord} onClose={() => setSelectedRecord(null)} ariaLabel="Food stock movement" title="Food stock movement">
        {selectedRecord && <section className="dashboard-surface p-5"><h3 className="dashboard-heading">{selectedRecord.itemName}</h3><dl className="student-record-data-list mt-4"><div className="student-record-data-item"><dt>Date</dt><dd>{selectedRecord.date}</dd></div><div className="student-record-data-item"><dt>Opening</dt><dd>{`${selectedRecord.openingStock} ${selectedRecord.unit}`}</dd></div><div className="student-record-data-item"><dt>Received</dt><dd>{selectedRecord.receivedToday}</dd></div><div className="student-record-data-item"><dt>Issued</dt><dd>{selectedRecord.issuedToday}</dd></div><div className="student-record-data-item"><dt>Wasted</dt><dd>{selectedRecord.spoiledWasted}</dd></div><div className="student-record-data-item"><dt>Closing</dt><dd>{`${selectedRecord.closingStock} ${selectedRecord.unit}`}</dd></div><div className="student-record-data-item"><dt>Notes</dt><dd>{selectedRecord.notes}</dd></div><div className="student-record-data-item"><dt>Recorded by</dt><dd>{selectedRecord.recordedBy}</dd></div></dl></section>}
      </RecordDetailDrawer>

      {/* Log Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Daily Food Stock Movement"
        subtitle="Maintain strict accountability for school kitchen provisions"
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormSection title="Food item" description="Identify the stock item and its unit of measure." accent="pink"><FormGrid>
            <FormField label="Item Name">
              <input
                type="text"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </FormField>
            <FormField label="Unit of Measure">
              <input
                type="text"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </FormField>
          </FormGrid></FormSection>

          <FormSection title="Stock movement" description="Record the opening, received, issued and wasted quantities." accent="blue"><div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <FormField label="Opening" labelClassName="block font-semibold text-stone-700 mb-1">
              <input
                type="number"
                min={0}
                required
                value={openingStock}
                onChange={(e) => setOpeningStock(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-stone-200 font-bold"
              />
            </FormField>
            <FormField label="+ Received" labelClassName="block font-semibold text-emerald-700 mb-1">
              <input
                type="number"
                min={0}
                required
                value={receivedToday}
                onChange={(e) => setReceivedToday(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-stone-200 font-bold"
              />
            </FormField>
            <FormField label="- Issued" labelClassName="block font-semibold text-rose-700 mb-1">
              <input
                type="number"
                min={0}
                required
                value={issuedToday}
                onChange={(e) => setIssuedToday(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-stone-200 font-bold"
              />
            </FormField>
            <FormField label="Wasted" labelClassName="block font-semibold text-amber-700 mb-1">
              <input
                type="number"
                min={0}
                value={spoiledWasted}
                onChange={(e) => setSpoiledWasted(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-stone-200 font-bold"
              />
            </FormField>
          </div>

          <FormSummary label="Calculated closing stock" value={`${closingStock} ${unit}`} />
          </FormSection>
          <FormSection title="Usage notes" accent="lilac">

          <FormField label="Usage Notes & Purpose">
              <input
              type="text"
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            />
            </FormField>

          </FormSection>
          <FormActions>
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Daily Food Log
            </Button>
          </FormActions>
        </form>
      </Modal>
    </div>
  );
};
