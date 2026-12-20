import { EmptyState } from '../../common/EmptyState';
import { Users as EmptyUsers } from 'lucide-react';
import React, { useState } from 'react';
import {
  FileText,
  Bell,
  Star,
  Bus,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { PaymentRecord } from '../../../types';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';
import { PageMetric } from '../../common/PageMetric';
import { RegisterSurface } from '../../common/RegisterSurface';
import { WorkspacePageHeader } from '../../common/WorkspacePageHeader';
import { StudentFeeReceiptModal } from '../students/StudentFeeReceiptModal';
import { ReportCardModal } from '../academics/ReportCardModal';

export const ParentDashboard: React.FC = () => {
  const { students, payments, messages } = useData();
  const { currentUser } = useAuth();

  // Find child for this parent (defaults to Brian Kiprop std-101)
  const child = students.find((s) => s.id === 'std-101') || students[0];
  const childPayments = payments.filter((p) => p.studentId === child?.id);

  const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(null);
  const [isReportCardOpen, setIsReportCardOpen] = useState(false);

  if (!child) return <div className="workspace-page space-y-5"><WorkspacePageHeader title={currentUser.name} description="Parent portal" /><EmptyState icon={EmptyUsers} title="No student record available" description="Contact the school to link a student record to your account." /></div>;

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <WorkspacePageHeader title={currentUser.name} description={`Parent Portal · ${child.fullName} (${child.classGrade})`} actions={<div className="flex items-center gap-2">
          <Button
            variant="success"
            size="md"
            icon={<FileText size={15} />}
            onClick={() => setIsReportCardOpen(true)}
          >
            Report Card
          </Button>
        </div>} />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Student summary">
        <PageMetric label="Attendance" value={`${child.attendancePercentage}%`} detail="Regular" accent="pink" icon={<Star aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Average" value="87.8% (A)" detail="1st in Class" accent="blue" icon={<Star aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Fee Account" value={child.outstandingBalance === 0 ? 'Cleared' : `TZS ${child.outstandingBalance.toLocaleString()}`} detail={child.outstandingBalance === 0 ? 'Zero Balance' : 'Pending'} accent="yellow" icon={<FileText aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Transit" value={`Bus ${child.busNumber?.slice(0, 7) ?? ''}`} detail={child.transportRoute} accent="lilac" icon={<Bus aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Column: Academic & Teacher Feedback */}
        <div className="lg:col-span-2 space-y-5">
          {/* Continuous Assessment Breakdown */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Assessment Results
                </h3>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={<FileText size={13} />}
                onClick={() => setIsReportCardOpen(true)}
              >
                Report Card
              </Button>
            </div>

            <RegisterSurface minWidth="600px">
              <table className="dashboard-table w-full text-left text-xs">
                <thead className="bg-subtle text-fg-2 font-semibold text-[11px] uppercase tracking-[0.06em] border-b border-line">
                  <tr>
                    <th className="p-3">Subject</th>
                    <th className="p-3 text-center">Score</th>
                    <th className="p-3 text-center">Grade</th>
                    <th className="p-3">Teacher Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
                  <tr className="hover:bg-slate-50/70">
                    <td className="p-3 font-bold text-slate-900">Mathematics</td>
                    <td className="p-3 text-center font-mono font-bold tabular-nums">94 / 100</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">A</span>
                    </td>
                    <td className="p-3 text-slate-600">Outstanding analytical capability</td>
                  </tr>
                  <tr className="hover:bg-slate-50/70">
                    <td className="p-3 font-bold text-slate-900">English Language</td>
                    <td className="p-3 text-center font-mono font-bold tabular-nums">88 / 100</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">A</span>
                    </td>
                    <td className="p-3 text-slate-600">Very expressive grammar and vocabulary</td>
                  </tr>
                  <tr className="hover:bg-slate-50/70">
                    <td className="p-3 font-bold text-slate-900">Social Studies</td>
                    <td className="p-3 text-center font-mono font-bold tabular-nums">90 / 100</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">A</span>
                    </td>
                    <td className="p-3 text-slate-600">Excellent grasp of regional maps</td>
                  </tr>
                  <tr className="hover:bg-slate-50/70">
                    <td className="p-3 font-bold text-slate-900">Science & Technology</td>
                    <td className="p-3 text-center font-mono font-bold tabular-nums">85 / 100</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">A</span>
                    </td>
                    <td className="p-3 text-slate-600">Strong curiosity in practical experiments</td>
                  </tr>
                  <tr className="hover:bg-slate-50/70">
                    <td className="p-3 font-bold text-slate-900">Kiswahili</td>
                    <td className="p-3 text-center font-mono font-bold tabular-nums">82 / 100</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">A</span>
                    </td>
                    <td className="p-3 text-slate-600">Kazi nzuri sana katika sarufi</td>
                  </tr>
                </tbody>
              </table>
            </RegisterSurface>

            {child.academicStrengths && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                <strong>Teacher's Commendation: </strong> {child.academicStrengths}
              </div>
            )}
          </div>

          {/* School Fees & Official Receipts */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Fee Receipts
                </h3>
              </div>
            </div>

            {childPayments.length === 0 ? <EmptyState icon={FileText} title="No fee receipts yet" description="Receipts will appear here when a payment is recorded." /> : <RegisterSurface minWidth="600px">
              <table className="dashboard-table w-full text-left text-xs">
                <thead className="bg-subtle text-fg-2 text-[11px] font-semibold uppercase tracking-[0.06em] border-b border-line">
                  <tr>
                    <th className="p-3">Receipt #</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Method</th>
                    <th className="p-3 text-right">Amount (TZS)</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
                  {childPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="p-3 font-mono font-bold text-slate-900">{p.receiptNumber}</td>
                      <td className="p-3 text-slate-600 font-mono">{p.paymentDate}</td>
                      <td className="p-3 text-slate-700">{p.paymentMethod}</td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                        TZS {p.amount.toLocaleString()}
                      </td>
                      <td className="p-3 text-center">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedReceipt(p)}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </RegisterSurface>}
          </div>
        </div>

        {/* Right Column: Extracurricular & School Announcements */}
        <div className="space-y-5">
          {/* Extracurricular Achievements */}
          <div className="workspace-panel p-5 space-y-3.5">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2.5 flex items-center gap-2">
              <Star size={16} className="text-amber-500" /> Achievements
            </h3>

            <div className="space-y-2.5">
              {child.activities.map((act) => (
                <div key={act.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                      {act.category}
                    </span>
                    <span className="text-slate-400 font-mono">{act.date}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900">{act.title}</h4>
                  <p className="text-xs text-slate-600">{act.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* School Announcements */}
          <div className="workspace-panel p-5 space-y-3.5">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2.5 flex items-center gap-2">
              <Bell size={16} className="text-emerald-700" /> Announcements
            </h3>

            <div className="space-y-2.5">
              {messages.slice(0, 2).map((m) => (
                <div key={m.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-mono">{m.sentDate}</span>
                    <Badge variant="info" size="sm">{m.channel}</Badge>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900">{m.subject}</h4>
                  <p className="text-xs text-slate-600">{m.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Official Receipt Modal */}
      <StudentFeeReceiptModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        payment={selectedReceipt}
        student={child}
      />

      {/* Official Printable Report Card Modal */}
      <ReportCardModal
        isOpen={isReportCardOpen}
        onClose={() => setIsReportCardOpen(false)}
        student={child}
      />
    </div>
  );
};
