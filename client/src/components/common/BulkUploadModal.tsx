import React, { useState, useRef } from 'react';
import {
  Upload,
  Download,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  X,
  CreditCard,
  GraduationCap,
  Bus,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useData } from '../../context/DataContext';
import { Button } from './Button';
import { Modal } from './Modal';
import { ChoiceSwitcher } from './FormLayout';

export type ImportTarget = 'students' | 'fees_installments' | 'payments' | 'inventory';

interface BulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTarget?: ImportTarget;
}

export const BulkUploadModal: React.FC<BulkUploadModalProps> = ({
  isOpen,
  onClose,
  defaultTarget = 'fees_installments',
}) => {
  const { importOperationalData, feeStructures } = useData();

  const [activeTarget, setActiveTarget] = useState<ImportTarget>(defaultTarget);
  const [fileName, setFileName] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [uploadResult, setUploadResult] = useState<{ successCount: number; errors: string[] } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Templates Definition mirroring official Favour Schools registers
  const templates: Record<
    ImportTarget,
    {
      fileName: string;
      sheetName: string;
      description: string;
      columns: string[];
      sampleRows: any[];
    }
  > = {
    fees_installments: {
      fileName: 'favour_schools_term_fees_installments_template.xlsx',
      sheetName: 'Student Fee Record Sheet',
      description:
        'Official 4-Installment Term Fee Register format matching Favour Schools ledger (Dec/Jan, April/May, June/July, Sept/Oct, books, diaries, remedial, due amounts).',
      columns: [
        'S/N',
        'CLASS',
        'STUDENT NAME',
        'TRANSPORT (YES/NO)',
        'TOTAL TUITION FEE',
        'REMEDIAL CLASS',
        '1ST INSTALLMENT DATE',
        '1ST INSTALLMENT PAID',
        'VITABU (BOOKS)',
        'DIARIES',
        '2ND INSTALLMENT DATE',
        '2ND INSTALLMENT PAID',
        '3RD INSTALLMENT DATE',
        '3RD INSTALLMENT PAID',
        '4TH INSTALLMENT DATE',
        '4TH INSTALLMENT PAID',
        'TOTAL AMOUNT PAID',
        'AMOUNT DUE (BALANCE)',
        'REMARKS 01',
        'REMARKS 02',
      ],
      sampleRows: [
        {
          'S/N': 1,
          'CLASS': 'Baby Class',
          'STUDENT NAME': 'JOSEPH ERNEST CHENGELELA',
          'TRANSPORT (YES/NO)': 'NO',
          'TOTAL TUITION FEE': 1200000,
          'REMEDIAL CLASS': 0,
          '1ST INSTALLMENT DATE': '7TH DEC / 6TH APRIL',
          '1ST INSTALLMENT PAID': 800000,
          'VITABU (BOOKS)': 100000,
          'DIARIES': 10000,
          '2ND INSTALLMENT DATE': '3RD JULY',
          '2ND INSTALLMENT PAID': 300000,
          '3RD INSTALLMENT DATE': '',
          '3RD INSTALLMENT PAID': 0,
          '4TH INSTALLMENT DATE': '',
          '4TH INSTALLMENT PAID': 0,
          'TOTAL AMOUNT PAID': 1200000,
          'AMOUNT DUE (BALANCE)': 0,
          'REMARKS 01': 'Completed term fees',
          'REMARKS 02': '',
        },
        {
          'S/N': 2,
          'CLASS': 'Baby Class',
          'STUDENT NAME': 'ELIUD HEKIMA CHRISANTUS',
          'TRANSPORT (YES/NO)': 'YES',
          'TOTAL TUITION FEE': 1200000,
          'REMEDIAL CLASS': 0,
          '1ST INSTALLMENT DATE': '20TH DEC / 10TH JAN',
          '1ST INSTALLMENT PAID': 475000,
          'VITABU (BOOKS)': 100000,
          'DIARIES': 0,
          '2ND INSTALLMENT DATE': '28TH APRIL / 8TH JULY',
          '2ND INSTALLMENT PAID': 350000,
          '3RD INSTALLMENT DATE': '24TH AUGUST',
          '3RD INSTALLMENT PAID': 275000,
          '4TH INSTALLMENT DATE': '',
          '4TH INSTALLMENT PAID': 0,
          'TOTAL AMOUNT PAID': 1100000,
          'AMOUNT DUE (BALANCE)': 100000,
          'REMARKS 01': 'BADO 100,000',
          'REMARKS 02': '',
        },
        {
          'S/N': 3,
          'CLASS': 'Grade 3',
          'STUDENT NAME': 'JOAN ELIUD ABEID',
          'TRANSPORT (YES/NO)': 'YES',
          'TOTAL TUITION FEE': 1600000,
          'REMEDIAL CLASS': 45000,
          '1ST INSTALLMENT DATE': '31ST DEC',
          '1ST INSTALLMENT PAID': 375000,
          'VITABU (BOOKS)': 100000,
          'DIARIES': 10000,
          '2ND INSTALLMENT DATE': '8TH APRIL',
          '2ND INSTALLMENT PAID': 375000,
          '3RD INSTALLMENT DATE': '14TH JULY',
          '3RD INSTALLMENT PAID': 375000,
          '4TH INSTALLMENT DATE': '',
          '4TH INSTALLMENT PAID': 0,
          'TOTAL AMOUNT PAID': 1225000,
          'AMOUNT DUE (BALANCE)': 375000,
          'REMARKS 01': 'BADO 375,000',
          'REMARKS 02': '',
        },
        {
          'S/N': 4,
          'CLASS': 'Form 1',
          'STUDENT NAME': 'FAVOUR WENCESLAUS LUOGA',
          'TRANSPORT (YES/NO)': 'NO',
          'TOTAL TUITION FEE': 2800000,
          'REMEDIAL CLASS': 60000,
          '1ST INSTALLMENT DATE': '1ST JANUARY',
          '1ST INSTALLMENT PAID': 2800000,
          'VITABU (BOOKS)': 100000,
          'DIARIES': 10000,
          '2ND INSTALLMENT DATE': '',
          '2ND INSTALLMENT PAID': 0,
          '3RD INSTALLMENT DATE': '',
          '3RD INSTALLMENT PAID': 0,
          '4TH INSTALLMENT DATE': '',
          '4TH INSTALLMENT PAID': 0,
          'TOTAL AMOUNT PAID': 2800000,
          'AMOUNT DUE (BALANCE)': 0,
          'REMARKS 01': 'Full annual fee paid',
          'REMARKS 02': '',
        },
      ],
    },
    students: {
      fileName: 'favour_schools_students_template.xlsx',
      sheetName: 'Students Template',
      description: 'Bulk import students with admission details, class, division, and parent contacts.',
      columns: [
        'fullName',
        'admissionNumber',
        'gender',
        'dob',
        'classGrade',
        'arrangement',
        'parentName',
        'parentPhone',
        'parentEmail',
        'emergencyContact',
        'residentialAddress',
        'totalFeesCharged',
        'discountAmount',
        'totalFeesPaid',
      ],
      sampleRows: [
        {
          fullName: 'Baraka Juma',
          admissionNumber: 'FPS-PRI-2026-001',
          gender: 'Male',
          dob: '2016-04-12',
          classGrade: 'Grade 4 Blue',
          arrangement: 'Neither',
          parentName: 'Juma Baraka',
          parentPhone: '+255 754 112 233',
          parentEmail: 'juma.baraka@gmail.com',
          emergencyContact: '+255 784 990 112',
          residentialAddress: 'Kihonda, Morogoro',
          totalFeesCharged: 1600000,
          discountAmount: 0,
          totalFeesPaid: 500000,
        },
      ],
    },
    payments: {
      fileName: 'favour_schools_payments_template.xlsx',
      sheetName: 'Payments Template',
      description: 'Bulk import fee receipts and bank transactions for students.',
      columns: [
        'studentName',
        'admissionNumber',
        'classGrade',
        'amount',
        'paymentDate',
        'paymentMethod',
        'referenceNumber',
        'recordedBy',
      ],
      sampleRows: [
        {
          studentName: 'Baraka Juma',
          admissionNumber: 'FPS-PRI-2026-001',
          classGrade: 'Grade 4 Blue',
          amount: 500000,
          paymentDate: '2026-01-15',
          paymentMethod: 'Bank Transfer',
          referenceNumber: 'CRDB-TX-88910',
          recordedBy: 'Aloyce Temba (Bursar)',
        },
      ],
    },
    inventory: {
      fileName: 'favour_schools_inventory_template.xlsx',
      sheetName: 'Inventory Template',
      description: 'Bulk import general store and supplies items with category and reorder thresholds.',
      columns: ['name', 'category', 'quantityInStock', 'unit', 'minimumThreshold'],
      sampleRows: [
        {
          name: 'Whiteboard Markers (Pack of 12)',
          category: 'Stationery',
          quantityInStock: 45,
          unit: 'Boxes',
          minimumThreshold: 10,
        },
      ],
    },
  };

  const currentTemplate = templates[activeTarget];

  // Helper to trigger template Excel (.xlsx) download
  const handleDownloadTemplate = () => {
    try {
      const ws = XLSX.utils.json_to_sheet(currentTemplate.sampleRows, {
        header: currentTemplate.columns,
      });

      // Auto column widths
      const colWidths = currentTemplate.columns.map((col) => ({
        wch: Math.max(col.length + 4, 18),
      }));
      ws['!cols'] = colWidths;

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, currentTemplate.sheetName);

      XLSX.writeFile(wb, currentTemplate.fileName);
    } catch (err: any) {
      setParseError(`Failed to generate template: ${err?.message || 'Unknown error'}`);
    }
  };

  // Excel / CSV file handler using XLSX
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFileName(selectedFile.name);
    setUploadResult(null);
    setParseError(null);
    setParsedRows([]);
    setHeaders([]);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) {
          setParseError('The uploaded workbook contains no sheets.');
          return;
        }

        const worksheet = workbook.Sheets[firstSheetName];
        const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (!rawJson || rawJson.length === 0) {
          setParseError('The uploaded file contains no data rows.');
          setParsedRows([]);
          setHeaders([]);
          return;
        }

        const detectedHeaders = Object.keys(rawJson[0]);
        setHeaders(detectedHeaders);
        setParsedRows(rawJson);
      } catch (err: any) {
        setParseError(`Error parsing Excel file: ${err?.message || 'Unsupported or corrupted spreadsheet.'}`);
      }
    };

    reader.onerror = () => {
      setParseError('Failed to read the file. Please check file permissions and format.');
    };

    reader.readAsArrayBuffer(selectedFile);
  };

  const handleImport = () => {
    if (parsedRows.length === 0) return;
    setIsProcessing(true);

    try {
      if (activeTarget === 'fees_installments') {
        // Map the official fee sheet columns into operational student records and payments
        const mappedRows = parsedRows.map((r, idx) => {
          const studentName =
            r['STUDENT NAME'] ||
            r['Student Name'] ||
            r['NAME OF THE PUPIL'] ||
            r['STUDENT'] ||
            r['name'] ||
            `Student-${idx + 1}`;
          const classGrade =
            r['CLASS'] ||
            r['Class'] ||
            r['CLASS/DIV'] ||
            r['Grade'] ||
            'Primary';
          const tuitionFee =
            Number(String(r['TOTAL TUITION FEE'] || r['TOTAL FEE'] || r['FEES'] || 1600000).replace(/[^0-9]/g, '')) ||
            1600000;
          const remedial =
            Number(String(r['REMEDIAL CLASS'] || r['REMEDIAL'] || 0).replace(/[^0-9]/g, '')) || 0;
          const vitabu =
            Number(String(r['VITABU (BOOKS)'] || r['VITABU'] || 100000).replace(/[^0-9]/g, '')) || 100000;
          const diaries =
            Number(String(r['DIARIES'] || r['DIARY'] || 10000).replace(/[^0-9]/g, '')) || 10000;

          const inst1 = Number(String(r['1ST INSTALLMENT PAID'] || r['PAID FEES'] || 0).replace(/[^0-9]/g, '')) || 0;
          const inst2 = Number(String(r['2ND INSTALLMENT PAID'] || 0).replace(/[^0-9]/g, '')) || 0;
          const inst3 = Number(String(r['3RD INSTALLMENT PAID'] || 0).replace(/[^0-9]/g, '')) || 0;
          const inst4 = Number(String(r['4TH INSTALLMENT PAID'] || 0).replace(/[^0-9]/g, '')) || 0;

          const totalPaid =
            Number(String(r['TOTAL AMOUNT PAID'] || r['AMOUNT PAID'] || inst1 + inst2 + inst3 + inst4).replace(/[^0-9]/g, '')) ||
            inst1 + inst2 + inst3 + inst4;
          const totalCharged = tuitionFee + remedial + vitabu + diaries;
          const arrangement = (r['TRANSPORT (YES/NO)'] || '').toUpperCase().includes('Y') ? 'Transport' : 'Neither';

          return {
            fullName: studentName,
            classGrade,
            arrangement,
            totalFeesCharged: totalCharged,
            discountAmount: 0,
            totalFeesPaid: totalPaid,
            academicYear: '2026',
            parentName: 'Parent / Guardian',
            parentPhone: '+255 700 000 000',
            residentialAddress: 'Morogoro',
          };
        });

        const result = importOperationalData('students', mappedRows);
        setUploadResult(result);
      } else {
        const result = importOperationalData(activeTarget as any, parsedRows);
        setUploadResult(result);
      }
    } catch (err: any) {
      setUploadResult({
        successCount: 0,
        errors: [err?.message || 'Unexpected error during import.'],
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFileName('');
    setParsedRows([]);
    setHeaders([]);
    setParseError(null);
    setUploadResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Upload Fees & Student Spreadsheet (Official Format)"
    >
      <div className="space-y-5 max-h-[80vh] overflow-y-auto pr-1">
        <ChoiceSwitcher
          label="Import Target"
          value={activeTarget}
          onChange={(target) => {
            setActiveTarget(target as ImportTarget);
            handleReset();
          }}
          options={[
            { value: 'fees_installments', label: 'Term Fees & Installments' },
            { value: 'students', label: 'Student Directory' },
            { value: 'payments', label: 'Bank & Fee Receipts' },
            { value: 'inventory', label: 'Store Inventory' },
          ]}
        />

        {/* Instructions & Template Download Card */}
        <div className="dashboard-metric-blue flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/70 text-[#1a365d]">
              <FileSpreadsheet size={20} aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-1">
              <h4 className="text-sm font-semibold text-fg">Step 1: Download Official Template</h4>
              <p className="text-xs leading-relaxed text-fg-2">{currentTemplate.description}</p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="md"
            icon={<Download size={15} aria-hidden="true" />}
            onClick={handleDownloadTemplate}
            className="shrink-0 self-start sm:self-center bg-white hover:bg-slate-50"
          >
            Download {currentTemplate.sheetName} (.xlsx)
          </Button>
        </div>

        {/* Drag and Drop / File Input */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
            Step 2: Choose Excel (.xlsx / .xls) or CSV File
          </label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              fileName
                ? 'border-emerald-400 bg-emerald-50/50'
                : 'border-stone-300 hover:border-indigo-400 bg-stone-50/50'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".xlsx,.xls,.csv"
              className="hidden"
            />
            <div className="flex flex-col items-center gap-2">
              <Upload className={`w-8 h-8 ${fileName ? 'text-emerald-600' : 'text-stone-400'}`} />
              {fileName ? (
                <div>
                  <p className="text-sm font-bold text-emerald-800">{fileName}</p>
                  <p className="text-xs text-emerald-600">
                    {parsedRows.length} record(s) detected • Click to pick another file
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-stone-700">
                    Click to browse or drop your fee record spreadsheet here
                  </p>
                  <p className="text-xs text-stone-500">Supports .XLSX, .XLS, or .CSV</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Parsing Error */}
        {parseError && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{parseError}</span>
          </div>
        )}

        {/* Preview Table */}
        {parsedRows.length > 0 && !uploadResult && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                Step 3: Preview Records (Showing first {Math.min(5, parsedRows.length)} of {parsedRows.length})
              </span>
              <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Parsed successfully
              </span>
            </div>

            <div className="border border-stone-200 rounded-xl overflow-x-auto max-h-48 text-xs">
              <table className="w-full text-left">
                <thead className="bg-stone-100 text-stone-700 font-bold border-b border-stone-200 sticky top-0">
                  <tr>
                    {headers.slice(0, 8).map((h) => (
                      <th key={h} className="p-2 truncate max-w-[150px]">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {parsedRows.slice(0, 5).map((row, idx) => (
                    <tr key={idx} className="hover:bg-stone-50">
                      {headers.slice(0, 8).map((h) => (
                        <td key={h} className="p-2 truncate max-w-[150px]">
                          {String(row[h] ?? '') || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Upload Success or Errors Summary */}
        {uploadResult && (
          <div
            className={`p-4 rounded-xl border ${
              uploadResult.successCount > 0
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            } space-y-2`}
          >
            <div className="flex items-center gap-2">
              {uploadResult.successCount > 0 ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600" />
              )}
              <h5 className="font-bold text-sm">
                Successfully imported {uploadResult.successCount} record
                {uploadResult.successCount === 1 ? '' : 's'}!
              </h5>
            </div>

            {uploadResult.errors.length > 0 && (
              <div className="pt-2 border-t border-emerald-200/60 text-xs space-y-1">
                <p className="font-bold text-amber-800">
                  {uploadResult.errors.length} warning(s) or skipped record(s):
                </p>
                <ul className="list-disc pl-4 text-amber-700 max-h-24 overflow-y-auto space-y-0.5">
                  {uploadResult.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-200">
          <Button variant="outline" onClick={onClose} className="cursor-pointer">
            {uploadResult ? 'Done' : 'Cancel'}
          </Button>

          {parsedRows.length > 0 && !uploadResult && (
            <Button
              variant="primary"
              onClick={handleImport}
              disabled={isProcessing}
              className="flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              {isProcessing ? 'Importing...' : `Import ${parsedRows.length} Records`}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
