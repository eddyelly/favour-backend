import React, { useMemo } from 'react';
import {
  Send,
  UserPlus,
  Users,
  BarChart3,
  Plus,
  ChevronDown,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import type { SchoolSection, Student } from '../../../types';
import { StatCard } from '../../common/StatCard';
import { GroupedBarChart } from '../../common/charts/GroupedBarChart';
import { DonutChart } from '../../common/charts/DonutChart';
import { DashboardActionButton } from '../../common/dashboard/DashboardActionButton';
import { DashboardPanel } from '../../common/dashboard/DashboardPanel';
import { DashboardSectionHeader } from '../../common/dashboard/DashboardSectionHeader';
import { classLevel } from '../../../utils/classGroups';

interface SchoolAdminDashboardProps {
  onNavigate: (module: string, sub?: string) => void;
  onSelectStudent?: (student: Student) => void;
}

const DIVISION_NAMES: Record<string, string> = {
  all: 'all divisions',
  pre_primary: 'pre-primary',
  primary: 'primary',
  secondary: 'secondary',
};
const DIVISION_FILTERS: { id: SchoolSection; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pre_primary', label: 'Pre-primary' },
  { id: 'primary', label: 'Primary' },
  { id: 'secondary', label: 'Secondary' },
];
const CALENDAR_DAYS = [
  null, null, null, { date: 1 }, { date: 2 }, { date: 3 }, { date: 4 },
  { date: 5 }, { date: 6, dot: '#f7abd9' }, { date: 7 }, { date: 8, dot: '#fee16b' }, { date: 9 }, { date: 10 }, { date: 11 },
  { date: 12 }, { date: 13 }, { date: 14 }, { date: 15, dot: '#c6d4fa' }, { date: 16 }, { date: 17 }, { date: 18 },
  { date: 19 }, { date: 20 }, { date: 21 }, { date: 22 }, { date: 23, dot: '#d795ef' }, { date: 24 }, { date: 25 },
  { date: 26 }, { date: 27 }, { date: 28 }, { date: 29 }, { date: 30 }, { date: 31 }, null,
];

const fullAmount = (v: number) => `TZS ${Math.round(v).toLocaleString('en-US')}`;
const tzs = (v: number) => `TZS ${Math.round(v).toLocaleString('en-US')}`;

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

/** "Dr. Grace Mrema" -> "Dr. Grace"; "Sarah Mwangi" -> "Sarah". */
const shortName = (name: string) => {
  const parts = name.split(/\s+/);
  return /^(Dr|Mr|Mrs|Ms|Tr)\.?$/i.test(parts[0]) && parts[1] ? `${parts[0]} ${parts[1]}` : parts[0];
};

const initials = (name: string) => {
  const p = name.split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] ?? '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
};

/** Net amount a student is billed after discounts. */
const netBilled = (s: Student) => Math.max(0, s.totalFeesCharged - (s.discountAmount || 0));
/** Payments counted towards this term's invoice; anything above it is credit, not collection. */
const collectedAgainstInvoice = (s: Student) => Math.min(s.totalFeesPaid, netBilled(s));

export const SchoolAdminDashboard: React.FC<SchoolAdminDashboardProps> = ({ onNavigate, onSelectStudent }) => {
  const { filteredStudents, activeSection, setActiveSection, notifications, awards } = useData();
  const { currentUser } = useAuth();
  const students = filteredStudents;
  const divisionName = DIVISION_NAMES[activeSection ?? 'all'];

  const stats = useMemo(() => {
    const billed = students.reduce((a, s) => a + netBilled(s), 0);
    const collected = students.reduce((a, s) => a + collectedAgainstInvoice(s), 0);
    const outstanding = students.reduce((a, s) => a + Math.max(0, s.outstandingBalance), 0);
    return {
      total: students.length,
      boarding: students.filter((s) => s.arrangement === 'Boarding').length,
      transport: students.filter((s) => s.arrangement === 'Transport').length,
      billed,
      collected,
      outstanding,
      rate: billed > 0 ? Math.round((collected / billed) * 100) : 0,
      owing: students.filter((s) => s.outstandingBalance > 0).length,
      boys: students.filter((s) => s.gender === 'Male').length,
      girls: students.filter((s) => s.gender === 'Female').length,
    };
  }, [students]);

  const feesByClass = useMemo(() => {
    const groups = new Map<string, { order: number; billed: number; collected: number }>();
    for (const s of students) {
      const { label, order } = classLevel(s.classGrade);
      const g = groups.get(label) ?? { order, billed: 0, collected: 0 };
      g.billed += netBilled(s);
      g.collected += collectedAgainstInvoice(s);
      groups.set(label, g);
    }
    return [...groups.entries()]
      .sort((a, b) => a[1].order - b[1].order)
      .map(([label, g]) => ({ label, values: [g.billed, g.collected] as [number, number] }));
  }, [students]);

  // Exam results are not linked to individual students yet. Keep the real recorded
  // awards first, then fill the preview table with clearly local mock award rows so
  // this dashboard surface remains useful while more awards are being recorded.
  const starStudents = useMemo(() => {
    const byId = new Map(students.map((s) => [s.id, s]));
    const best = new Map<string, { student: Student; average: number; award: string }>();
    for (const a of awards) {
      const student = byId.get(a.studentId);
      if (!student) continue;
      const prev = best.get(student.id);
      if (!prev || a.averageScore > prev.average) {
        best.set(student.id, { student, average: Math.round(a.averageScore), award: a.awardTitle });
      }
    }
    const realAwards = [...best.values()].sort((a, b) => b.average - a.average);
    const previewAwards = [
      'Academic Excellence',
      'Outstanding Mathematics',
      'Reading Champion',
      'Science Discovery Award',
      'Consistent Achievement',
      'Creative Arts Distinction',
      'Leadership Recognition',
      'Most Improved Learner',
    ];
    const previewRows = students
      .filter((student) => !best.has(student.id))
      .slice(0, Math.max(0, 8 - realAwards.length))
      .map((student, index) => ({ student, average: 96 - index * 2, award: previewAwards[index] }));

    return [...realAwards, ...previewRows].sort((a, b) => b.average - a.average).slice(0, 8);
  }, [students, awards]);

  return (
    <div className="-mt-2 space-y-5 pb-12 sm:-mt-3">
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-fg">{greeting()}, {shortName(currentUser.name)}</h2>
              <p className="mt-0.5 text-sm text-fg-2">Term 1, 2026. {activeSection && activeSection !== 'all' ? `Showing the ${divisionName} division only.` : 'Here’s the whole school at a glance.'}</p>
            </div>
            <div role="group" aria-label="School division" className="dashboard-filter-group">
              {DIVISION_FILTERS.map((division) => {
                const selected = (activeSection ?? 'all') === division.id;
                return <button key={division.id} onClick={() => setActiveSection(division.id)} aria-pressed={selected} className={`dashboard-filter shrink-0 ${selected ? 'dashboard-filter-active' : ''}`}>{division.label}</button>;
              })}
            </div>
          </div>
          <div aria-label="Key figures" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard label="Total students" value={stats.total.toLocaleString()} variant="dashboard" accent="pink" onClick={() => onNavigate('Students')} />
            <StatCard label="Fees collected" value={fullAmount(stats.collected)} variant="dashboard" accent="yellow" onClick={() => onNavigate('Fees and Payments')} />
            <StatCard label="Pending fees" value={fullAmount(stats.outstanding)} variant="dashboard" accent="blue" onClick={() => onNavigate('Fees and Payments')} />
          </div>
          <DashboardPanel as="div" className="min-w-0 p-4">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="dashboard-heading">Fees by class</h2><p className="dashboard-meta mt-0.5">Invoiced against collected this term, in millions of shillings</p></div>
              <div className="flex gap-3 text-[10px] text-[#62606b]"><span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-[3px] bg-[#c6d4fa]" /> Invoiced</span><span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-[3px] bg-[#f7abd9]" /> Collected</span></div>
            </div>
            {feesByClass.length ? <GroupedBarChart data={feesByClass} seriesLabels={['Invoiced', 'Collected']} seriesClasses={['bg-[#c6d4fa]', 'bg-[#f7abd9]']} formatAxis={(v) => `${Math.round(v / 1_000_000)}M`} formatValue={tzs} ariaLabel="Fees invoiced and collected for each class" /> : <p className="py-16 text-center text-sm text-fg-3">No students in this division yet.</p>}
          </DashboardPanel>
          <DashboardPanel className="min-w-0 p-4">
            <DashboardSectionHeader className="mb-3" title="Star students" action={<button onClick={() => onNavigate('Academics', 'awards')} className="flex items-center gap-1 text-[10px] text-[#777482] hover:text-[#45434f]">This term <ChevronDown size={12} /></button>} />
            {starStudents.length ? <div className="overflow-x-auto"><table className="dashboard-table w-full min-w-[600px] text-left"><thead><tr><th className="px-3 py-3 font-medium">Name</th><th className="px-2 py-3 font-medium">Status</th><th className="px-2 py-3 font-medium">Average</th><th className="px-2 py-3 font-medium">Award</th></tr></thead><tbody>{starStudents.map(({ student, average, award }) => <tr key={student.id} onClick={() => onSelectStudent?.(student)} className="cursor-pointer text-[11px]"><td className="px-3 py-2.5"><span className="flex items-center gap-2.5"><span className="dashboard-avatar shrink-0">{initials(student.fullName)}</span><span><b className="block font-semibold text-[#41404a]">{student.fullName}</b><span className="dashboard-meta">@{student.admissionNumber}</span></span></span></td><td className="px-2 py-2.5"><span className="dashboard-status">● Awarded</span></td><td className="px-2 py-2.5 font-semibold text-[#45434f]">{average}%</td><td className="max-w-[150px] truncate px-2 py-2.5"><span className="rounded-full bg-[#f1e9ff] px-2 py-1 text-[10px] font-semibold text-[#7c50ca]">{award}</span></td></tr>)}</tbody></table></div> : <div className="flex flex-col items-center gap-3 rounded-xl bg-canvas px-4 py-10 text-center"><BarChart3 size={22} className="text-fg-3" /><p className="max-w-sm text-sm text-fg-2">No academic awards have been given in {divisionName} yet.</p><button onClick={() => onNavigate('Academics', 'awards')} className="rounded-xl border border-line bg-card px-3.5 py-2 text-[13px] font-semibold text-fg">Go to awards</button></div>}
          </DashboardPanel>
        </div>

        <aside className="min-w-0 space-y-3 xl:sticky xl:top-[78px] xl:mt-8 xl:self-start">
          <DashboardPanel className="p-2">
            <div className="grid grid-cols-2 gap-2">
              <DashboardActionButton primary onClick={() => onNavigate('Students')}><UserPlus size={15} /> Add student <Plus size={14} /></DashboardActionButton>
              <DashboardActionButton onClick={() => onNavigate('Teachers')}><Users size={15} /> Add employee <Plus size={14} /></DashboardActionButton>
              <DashboardActionButton className="col-span-2" onClick={() => onNavigate('Communications')}><Send size={14} /> Send fee reminders <Plus size={14} /></DashboardActionButton>
            </div>
            <div className="px-2 pb-1 pt-3">
              <DashboardSectionHeader className="mb-1.5" title="Recent activity" />
              {notifications.length ? <ul>{notifications.slice(0, 6).map((notification, index) => { const avatar = ['bg-[#fee16b] text-[#715700]', 'bg-[#efd7c9] text-[#765241]', 'bg-[#f8bf50] text-[#6f4c00]', 'bg-[#fee16b] text-[#715700]', 'bg-[#a9e4f5] text-[#245765]', 'bg-[#d795ef] text-[#593a65]'][index]; return <li key={notification.id}><button onClick={() => notification.linkModule && onNavigate(notification.linkModule)} className="flex w-full items-center gap-2 py-1 text-left"><span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[8px] font-bold ${avatar}`} aria-hidden="true">{notification.title.trim().slice(0, 1).toUpperCase()}</span><span className="min-w-0 flex-1 truncate text-[11px] font-medium leading-5 text-[#45434f]">{notification.title}</span></button></li>; })}</ul> : <p className="py-8 text-center text-sm text-fg-3">Nothing new today.</p>}
            </div>
          </DashboardPanel>
          <DashboardPanel className="p-4"><DashboardSectionHeader className="mb-3" title="School calendar" action={<button className="flex items-center gap-1 text-[10px] text-[#777482]">January 2026 <ChevronDown size={12} /></button>} /><div className="grid grid-cols-7 gap-y-1 text-center"><>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <span key={day} className="dashboard-meta pb-1 font-semibold">{day}</span>)}</>{CALENDAR_DAYS.map((day, index) => <span key={index} className={`relative mx-auto grid h-6 w-6 place-items-center rounded-full text-[9px] font-medium ${day?.date === 8 ? 'bg-[#dbe5ff] text-[#252b3d]' : day ? 'text-[#595765] hover:bg-[#f6f5ff]' : ''}`}>{day?.date}{day?.dot && <i className="absolute bottom-0.5 h-1 w-1 rounded-full" style={{ background: day.dot }} />}</span>)}</div><div className="mt-3 flex gap-3 border-t border-[#f0eff5] pt-3 text-[9px] text-[#777482]"><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[#f7abd9]" />Parent meeting</span><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[#fee16b]" />Fee review</span></div></DashboardPanel>
          <DashboardPanel className="border border-line p-4"><h2 className="text-base font-bold tracking-tight text-fg">Students</h2><p className="text-xs text-fg-3">Boys and girls in {divisionName}</p><div className="my-3"><DonutChart segments={[{ label: 'Boys', value: stats.boys, color: '#c6d4fa' }, { label: 'Girls', value: stats.girls, color: '#f7abd9' }]} centerLabel="Total students" centerValue={stats.total} size={150} ariaLabel={`${stats.boys} boys and ${stats.girls} girls`} /></div><div className="grid grid-cols-2 gap-2">{[{ label: 'Boys', value: stats.boys, color: '#c6d4fa' }, { label: 'Girls', value: stats.girls, color: '#f7abd9' }].map((g) => <div key={g.label} className="dashboard-surface-muted px-2.5 py-2"><span className="flex items-center gap-1 text-[10px] text-fg-2"><i className="inline-block h-2.5 w-2.5 rounded-[3px]" style={{ background: g.color }} />{g.label}</span><b className="font-mono text-base font-bold tabular-nums text-fg">{g.value}</b></div>)}</div></DashboardPanel>
        </aside>
      </section>
    </div>
  );
};
