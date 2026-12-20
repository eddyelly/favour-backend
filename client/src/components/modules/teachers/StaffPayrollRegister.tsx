import React, { useState, useMemo } from 'react';
import {
  Users,
  DollarSign,
  TrendingUp,
  Download,
  Calendar,
  AlertCircle,
  FileSpreadsheet,
  CheckCircle2,
  Receipt,
  Search,
} from 'lucide-react';
import { Button } from '../../common/Button';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { PageMetric } from '../../common/PageMetric';
import { RegisterSurface } from '../../common/RegisterSurface';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { Badge } from '../../common/Badge';
import { ChoiceSwitcher } from '../../common/FormLayout';
import { RecordDetailDrawer, DrawerHero, DrawerMetric } from '../../common/RecordDetailDrawer';
import { REAL_PAYROLL_RECORDS, REAL_STAFF_MEMBERS, StaffSalaryRecord } from '../../../data/realStaffPayrollData';

export const StaffPayrollRegister: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState<StaffSalaryRecord['month']>('November');
  const [query, setQuery] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<StaffSalaryRecord | null>(null);

  // Month list available in historical data
  const months: Array<StaffSalaryRecord['month']> = [
    'November',
    'October',
    'August',
    'July',
    'June',
    'May',
    'April',
    'February',
    'January',
  ];

  const search = query.trim().toLowerCase();

  const filteredRecords = useMemo(() => {
    return REAL_PAYROLL_RECORDS.filter((rec) => {
      const matchSearch =
        !search ||
        rec.employeeName.toLowerCase().includes(search) ||
        rec.position.toLowerCase().includes(search);
      const matchMonth = rec.month === selectedMonth;
      return matchSearch && matchMonth;
    });
  }, [selectedMonth, search]);

  // Aggregate calculations for the selected month
  const metrics = useMemo(() => {
    const totalGross = filteredRecords.reduce((sum, r) => sum + r.grossSalary + r.increments, 0);
    const totalNssf = filteredRecords.reduce((sum, r) => sum + r.nssfPayee, 0);
    const totalHelsb = filteredRecords.reduce((sum, r) => sum + r.helsb, 0);
    const totalLoans = filteredRecords.reduce((sum, r) => sum + r.loan, 0);
    const totalArrears = filteredRecords.reduce((sum, r) => sum + r.arrears, 0);
    const totalDeductions = filteredRecords.reduce((sum, r) => sum + r.totalDeductions, 0);
    const totalNet = filteredRecords.reduce((sum, r) => sum + r.netSalary, 0);

    return {
      staffCount: filteredRecords.length,
      totalGross,
      totalNssf,
      totalHelsb,
      totalLoans,
      totalArrears,
      totalDeductions,
      totalNet,
    };
  }, [filteredRecords]);

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Month selection switcher */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <ChoiceSwitcher
          label="Payroll Period"
          value={selectedMonth}
          onChange={(val) => setSelectedMonth(val as StaffSalaryRecord['month'])}
          options={months.map((m) => ({ value: m, label: m }))}
        />
        <Button
          variant="secondary"
          size="sm"
          icon={<Download size={14} />}
          onClick={() => {
            alert(`Exporting ${selectedMonth} payroll schedule to CSV...`);
          }}
        >
          Export Payroll Sheet
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <PageMetric
          label="Total Gross & Allowances"
          value={`TZS ${Math.round(metrics.totalGross).toLocaleString('en-US')}`}
          icon={<DollarSign size={18} className="text-[#1a365d]" />}
          detail={`${metrics.staffCount} staff members`}
          accent="blue"
        />
        <PageMetric
          label="Net Salaries Disbursed"
          value={`TZS ${Math.round(metrics.totalNet).toLocaleString('en-US')}`}
          icon={<TrendingUp size={18} className="text-[#10b981]" />}
          detail="After statutory deductions"
          accent="lilac"
        />
        <PageMetric
          label="NSSF & PAYE Deductions"
          value={`TZS ${Math.round(metrics.totalNssf).toLocaleString('en-US')}`}
          icon={<CheckCircle2 size={18} className="text-[#2563eb]" />}
          detail="Remitted to statutory bodies"
          accent="yellow"
        />
        <PageMetric
          label="HESLB, Arrears & Loans"
          value={`TZS ${Math.round(metrics.totalHelsb + metrics.totalLoans + metrics.totalArrears).toLocaleString('en-US')}`}
          icon={<Receipt size={18} className="text-[#f59e0b]" />}
          detail="Higher education & internal loans"
          accent="pink"
        />
      </div>

      {/* Search & Filter toolbar */}
      <DataExplorerToolbar
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search staff by name or position..."
        searchAriaLabel="Search payroll records"
        filterOptions={[]}
      />

      {/* Payroll Table */}
      <RegisterSurface minWidth="1000px">
        <div className="p-4 border-b border-[#e8e8f2] flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-sm text-[#1e293b]">{selectedMonth} Payroll Register</h3>
            <p className="text-xs text-[#64748b]">Comprehensive employee salaries, increments, NSSF, HESLB, arrears, loans and net payouts</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-[#f0f4f8] text-[#1a365d] rounded">
            {filteredRecords.length} Employees Listed
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#f8f9fc] border-b border-[#e2e8f0] text-[#475569] font-semibold uppercase tracking-wider">
                <th className="py-3 px-3">S/N</th>
                <th className="py-3 px-3">Employee Name</th>
                <th className="py-3 px-3">Position</th>
                <th className="py-3 px-3 text-right">Gross Salary</th>
                <th className="py-3 px-3 text-right">Increments</th>
                <th className="py-3 px-3 text-right">NSSF</th>
                <th className="py-3 px-3 text-right">HESLB</th>
                <th className="py-3 px-3 text-right">Arrears</th>
                <th className="py-3 px-3 text-right">Loan</th>
                <th className="py-3 px-3 text-right">Total Deduct</th>
                <th className="py-3 px-3 text-right font-bold text-[#1a365d]">Net Salary</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf2f7]">
              {filteredRecords.map((rec, idx) => (
                <DrawerTableRow
                  key={rec.id}
                  onOpen={() => setSelectedRecord(rec)}
                  label={`View pay slip for ${rec.employeeName}`}
                  className="hover:bg-[#f8fafc] cursor-pointer transition-colors"
                >
                  <td className="py-3 px-3 font-medium text-[#64748b]">{idx + 1}</td>
                  <td className="py-3 px-3 font-semibold text-[#1e293b]">
                    {rec.employeeName}
                    {rec.phone && (
                      <span className="block text-[11px] font-normal text-[#64748b]">
                        {rec.phone}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <Badge
                      variant={
                        rec.position.includes('TEACHER') || rec.position.includes('HEAD')
                          ? 'info'
                          : 'neutral'
                      }
                    >
                      {rec.position}
                    </Badge>
                  </td>
                  <td className="py-3 px-3 text-right font-medium text-[#334155]">
                    TZS {Math.round(rec.grossSalary).toLocaleString('en-US')}
                  </td>
                  <td className="py-3 px-3 text-right text-[#059669]">
                    {rec.increments > 0 ? `+TZS ${Math.round(rec.increments).toLocaleString('en-US')}` : '-'}
                  </td>
                  <td className="py-3 px-3 text-right text-[#64748b]">
                    {rec.nssfPayee > 0 ? `TZS ${Math.round(rec.nssfPayee).toLocaleString('en-US')}` : '-'}
                  </td>
                  <td className="py-3 px-3 text-right text-[#64748b]">
                    {rec.helsb > 0 ? `TZS ${Math.round(rec.helsb).toLocaleString('en-US')}` : '-'}
                  </td>
                  <td className="py-3 px-3 text-right text-[#64748b]">
                    {rec.arrears > 0 ? `TZS ${Math.round(rec.arrears).toLocaleString('en-US')}` : '-'}
                  </td>
                  <td className="py-3 px-3 text-right text-[#dc2626]">
                    {rec.loan > 0 ? `TZS ${Math.round(rec.loan).toLocaleString('en-US')}` : '-'}
                  </td>
                  <td className="py-3 px-3 text-right font-medium text-[#dc2626]">
                    TZS {Math.round(rec.totalDeductions).toLocaleString('en-US')}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-[#0f172a] bg-[#f8fafc]">
                    TZS {Math.round(rec.netSalary).toLocaleString('en-US')}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      type="button"
                      className="text-xs text-[#2563eb] hover:underline font-medium"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRecord(rec);
                      }}
                    >
                      Pay Slip
                    </button>
                  </td>
                </DrawerTableRow>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#f1f5f9] font-bold text-[#1e293b] border-t-2 border-[#cbd5e1]">
                <td className="py-3 px-3" colSpan={3}>
                  TOTALS ({selectedMonth})
                </td>
                <td className="py-3 px-3 text-right">
                  TZS {Math.round(metrics.totalGross).toLocaleString('en-US')}
                </td>
                <td className="py-3 px-3 text-right text-[#059669]">
                  TZS {Math.round(filteredRecords.reduce((s, r) => s + r.increments, 0)).toLocaleString('en-US')}
                </td>
                <td className="py-3 px-3 text-right">
                  TZS {Math.round(metrics.totalNssf).toLocaleString('en-US')}
                </td>
                <td className="py-3 px-3 text-right">
                  TZS {Math.round(metrics.totalHelsb).toLocaleString('en-US')}
                </td>
                <td className="py-3 px-3 text-right">
                  TZS {Math.round(metrics.totalArrears).toLocaleString('en-US')}
                </td>
                <td className="py-3 px-3 text-right text-[#dc2626]">
                  TZS {Math.round(metrics.totalLoans).toLocaleString('en-US')}
                </td>
                <td className="py-3 px-3 text-right text-[#dc2626]">
                  TZS {Math.round(metrics.totalDeductions).toLocaleString('en-US')}
                </td>
                <td className="py-3 px-3 text-right text-[#1a365d] bg-[#e2e8f0]">
                  TZS {Math.round(metrics.totalNet).toLocaleString('en-US')}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </RegisterSurface>

      {/* Payslip & Deduction Detail Drawer */}
      {selectedRecord && (
        <RecordDetailDrawer
          isOpen={true}
          onClose={() => setSelectedRecord(null)}
          title={`Employee Pay Voucher - ${selectedRecord.employeeName}`}
          ariaLabel="Employee payroll voucher details"
        >
          <DrawerHero
            title={selectedRecord.employeeName}
            subtitle={`Designation: ${selectedRecord.position}`}
            status={
              <Badge variant="success">
                Paid
              </Badge>
            }
          />

          <div className="grid grid-cols-2 gap-3 mt-4">
            <DrawerMetric
              label="Gross Basic Salary"
              value={`TZS ${Math.round(selectedRecord.grossSalary).toLocaleString('en-US')}`}
              accent="blue"
            />
            <DrawerMetric
              label="Allowances & Increments"
              value={`TZS ${Math.round(selectedRecord.increments).toLocaleString('en-US')}`}
              accent="lilac"
            />
            <DrawerMetric
              label="Total Deductions"
              value={`TZS ${Math.round(selectedRecord.totalDeductions).toLocaleString('en-US')}`}
              accent="pink"
            />
            <DrawerMetric
              label="Net Payout Amount"
              value={`TZS ${Math.round(selectedRecord.netSalary).toLocaleString('en-US')}`}
              accent="yellow"
            />
          </div>

          <div className="mt-6 border-t border-[#e2e8f0] pt-4 space-y-3">
            <h4 className="font-semibold text-xs text-[#334155] uppercase tracking-wider">
              Itemized Deductions Breakdown
            </h4>
            <div className="bg-[#f8fafc] rounded-md p-3 space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-[#e2e8f0]">
                <span className="text-[#64748b]">NSSF & PAYE Contribution:</span>
                <span className="font-semibold text-[#1e293b]">
                  TZS {Math.round(selectedRecord.nssfPayee).toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#e2e8f0]">
                <span className="text-[#64748b]">HESLB Higher Education Loan:</span>
                <span className="font-semibold text-[#1e293b]">
                  TZS {Math.round(selectedRecord.helsb).toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#e2e8f0]">
                <span className="text-[#64748b]">Arrears & Prior Adjustments:</span>
                <span className="font-semibold text-[#1e293b]">
                  TZS {Math.round(selectedRecord.arrears).toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#e2e8f0]">
                <span className="text-[#64748b]">Internal Loan Repayment:</span>
                <span className="font-semibold text-[#dc2626]">
                  TZS {Math.round(selectedRecord.loan).toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex justify-between py-1 pt-2 font-bold text-sm">
                <span className="text-[#1e293b]">Net Payable:</span>
                <span className="text-[#059669]">
                  TZS {Math.round(selectedRecord.netSalary).toLocaleString('en-US')}
                </span>
              </div>
            </div>

            <div className="mt-4 p-3 bg-[#f0fdf4] border border-[#bbf7d0] rounded text-xs text-[#166534]">
              <strong>Official Notes:</strong>
              <p className="mt-1">
                * Non-teaching staff graduation cost deducted in 3 installments (20,000, 20,000, 10,000).
                * Condolence fund deduction applied where applicable.
              </p>
            </div>
          </div>
        </RecordDetailDrawer>
      )}
    </div>
  );
};
