import React, { useState } from 'react';
import { Activity, DatabaseBackup, Download, KeyRound, RotateCcw } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useData } from '../../../context/DataContext';
import { Badge } from '../../common/Badge';
import { StatCard } from '../../common/StatCard';
import { DashboardActionButton } from '../../common/dashboard/DashboardActionButton';
import { DashboardPanel } from '../../common/dashboard/DashboardPanel';
import { DashboardSectionHeader } from '../../common/dashboard/DashboardSectionHeader';
import { StaffAccessRequests } from '../admin/StaffAccessRequests';

type AdminTab = 'users' | 'staff_access' | 'audit' | 'system_health';
const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: 'users', label: 'Accounts' }, { id: 'staff_access', label: 'Access requests' },
  { id: 'audit', label: 'Activity log' }, { id: 'system_health', label: 'System status' },
];
const labelForRole = (role: string) => role.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

export const SystemAdminDashboard: React.FC = () => {
  const { allUsers, currentUser } = useAuth();
  const { resetToDemoData, students, payments, purchaseOrders, uniformItems } = useData();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleExportBackup = () => {
    const backupData = { backupDate: new Date().toISOString(), schoolName: 'Favour Pre and Primary School', version: '2.0.0', data: { studentsCount: students.length, paymentsCount: payments.length, purchaseOrdersCount: purchaseOrders.length, uniformItemsCount: uniformItems.length } };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `FavourSchools_Backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return <div className="workspace-page -mt-2 space-y-5 sm:-mt-3">
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="text-2xl font-extrabold tracking-tight text-fg">Good to see you, {currentUser.name.split(' ').at(-1)}</h2><p className="mt-0.5 text-sm text-fg-2">Manage access, security and school data from one workspace.</p></div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pos-soft px-3 py-1.5 text-[11px] font-semibold text-pos-fg"><span className="h-1.5 w-1.5 rounded-full bg-pos" /> All systems operational</span>
        </div>

        <div aria-label="System overview" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard label="Active accounts" value={allUsers.length.toLocaleString()} variant="dashboard" accent="pink" />
          <StatCard label="Protected records" value={students.length.toLocaleString()} variant="dashboard" accent="yellow" />
          <StatCard label="System health" value="Online" variant="dashboard" accent="blue" />
        </div>

        <DashboardPanel className="min-w-0 p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="dashboard-heading">Administration</h2><p className="dashboard-meta mt-0.5">Accounts, permissions and operational records</p></div>
            <div role="tablist" aria-label="Administration sections" className="dashboard-filter-group">{TABS.map((tab) => { const selected = activeTab === tab.id; return <button key={tab.id} role="tab" aria-selected={selected} onClick={() => setActiveTab(tab.id)} className={`dashboard-filter shrink-0 ${selected ? 'dashboard-filter-active' : ''}`}>{tab.label}{tab.id === 'users' ? ` (${allUsers.length})` : ''}</button>; })}</div>
          </div>

          {activeTab === 'users' && <div className="overflow-x-auto rounded-lg border border-line"><table className="dashboard-table w-full min-w-[700px] text-left"><thead><tr><th className="px-3 py-3 font-medium">Name</th><th className="px-2 py-3 font-medium">Login</th><th className="px-2 py-3 font-medium">Roles</th><th className="px-3 py-3 text-center font-medium">Status</th></tr></thead><tbody>{allUsers.map((user) => <tr key={user.id} className="text-[11px] text-[#45434f]"><td className="px-3 py-3"><b className="block font-semibold">{user.name}</b><span className="dashboard-meta">{user.phone}</span></td><td className="px-2 py-3 font-mono text-[10px] text-fg-2">{user.email}</td><td className="px-2 py-3"><div className="flex flex-wrap gap-1">{user.roles.map((role) => <span key={role} className="rounded-full bg-[#f1e9ff] px-2 py-1 text-[10px] font-semibold text-[#6a47ad]">{labelForRole(role)}</span>)}</div></td><td className="px-3 py-3 text-center"><Badge variant="success" size="sm">Active</Badge></td></tr>)}</tbody></table></div>}
          {activeTab === 'staff_access' && <StaffAccessRequests />}
          {activeTab === 'audit' && <AuditLog />}
          {activeTab === 'system_health' && <SystemHealth />}
        </DashboardPanel>
      </div>

      <aside className="min-w-0 space-y-3 xl:sticky xl:top-[78px] xl:mt-8 xl:self-start">
        <DashboardPanel className="p-2"><div className="grid grid-cols-2 gap-2"><DashboardActionButton primary onClick={handleExportBackup}><Download size={15} /> {downloadSuccess ? 'Backup saved' : 'Export backup'}</DashboardActionButton><DashboardActionButton onClick={() => setActiveTab('staff_access')}><KeyRound size={15} /> Manage access</DashboardActionButton><DashboardActionButton className="col-span-2" onClick={() => setActiveTab('audit')}><Activity size={15} /> Review activity log</DashboardActionButton></div></DashboardPanel>
        <DashboardPanel className="p-4"><DashboardSectionHeader title="System snapshot" className="mb-3" /><dl className="divide-y divide-[#f0eff5] text-xs"><SnapshotRow label="Student records" value={students.length.toLocaleString()} /><SnapshotRow label="Payment records" value={payments.length.toLocaleString()} /><SnapshotRow label="Purchase orders" value={purchaseOrders.length.toLocaleString()} /><SnapshotRow label="Stock items" value={uniformItems.length.toLocaleString()} /></dl></DashboardPanel>
        <DashboardPanel className="border border-line p-4"><div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-warn-soft text-warn"><DatabaseBackup size={18} /></span><div className="min-w-0"><h2 className="text-sm font-bold tracking-tight text-fg">System data</h2><p className="mt-0.5 text-xs leading-relaxed text-fg-3">Reset the workspace to its initial operational data.</p></div></div><button onClick={() => { if (window.confirm('Reset all records to the initial operational data? This cannot be undone.')) resetToDemoData(); }} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-neg hover:underline"><RotateCcw size={14} /> Reset system data</button></DashboardPanel>
      </aside>
    </section>
  </div>;
};

function SnapshotRow({ label, value }: { label: string; value: string }) { return <div className="flex items-center justify-between gap-3 py-2.5"><dt className="text-fg-2">{label}</dt><dd className="font-mono text-[11px] font-bold tabular-nums text-fg">{value}</dd></div>; }

function AuditLog() {
  const logs = [['10 min ago', 'Fee payment recorded', 'Aloyce Temba recorded receipt REC-2026-1044.'], ['45 min ago', 'Uniform stock issued', 'Neema Bakari issued two short-sleeve shirts.'], ['2 hr ago', 'Student referral verified', 'Dr. Grace Mrema verified a Grade 2 candidate.'], ['Yesterday', 'Duty report submitted', 'Sarah Mwangi submitted the daily inspection report.']];
  return <div className="divide-y divide-[#f0eff5]">{logs.map(([time, title, detail]) => <div key={title} className="flex gap-3 py-3 first:pt-0"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#a9e4f5]" /><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-fg">{title}</p><p className="mt-0.5 text-[11px] text-fg-2">{detail}</p></div><time className="shrink-0 text-[10px] text-fg-3">{time}</time></div>)}</div>;
}

function SystemHealth() {
  const checks = [['Application', 'React workspace'], ['Data storage', 'Available'], ['Security policy', 'PDPA-ready'], ['Accounting ledger', 'Balanced']];
  return <div className="divide-y divide-[#f0eff5]">{checks.map(([label, value]) => <div key={label} className="flex items-center justify-between gap-4 py-3 first:pt-0"><span className="text-xs text-fg-2">{label}</span><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-pos-fg"><i className="h-1.5 w-1.5 rounded-full bg-pos" />{value}</span></div>)}</div>;
}
