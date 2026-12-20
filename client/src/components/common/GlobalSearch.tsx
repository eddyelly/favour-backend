import React, { useState, useEffect, useRef } from 'react';
import { Search, User, BookOpen, Receipt, Shirt, X, ArrowRight } from 'lucide-react';
import { useData } from '../../context/DataContext';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (module: string, entityId?: string) => void;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose, onNavigate }) => {
  const { students, teachers, uniformItems, payments } = useData();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();

  // Search Results
  const matchedStudents = trimmed
    ? students.filter(
        (s) =>
          s.fullName.toLowerCase().includes(trimmed) ||
          s.admissionNumber.toLowerCase().includes(trimmed) ||
          s.classGrade.toLowerCase().includes(trimmed)
      ).slice(0, 4)
    : [];

  const matchedTeachers = trimmed
    ? teachers.filter(
        (t) =>
          t.fullName.toLowerCase().includes(trimmed) ||
          t.assignedSubjects.some((subj) => subj.toLowerCase().includes(trimmed)) ||
          t.employeeNumber.toLowerCase().includes(trimmed)
      ).slice(0, 3)
    : [];

  const matchedUniforms = trimmed
    ? uniformItems.filter((u) => u.name.toLowerCase().includes(trimmed)).slice(0, 3)
    : [];

  const matchedPayments = trimmed
    ? payments.filter(
        (p) =>
          p.receiptNumber.toLowerCase().includes(trimmed) ||
          p.studentName.toLowerCase().includes(trimmed)
      ).slice(0, 3)
    : [];

  const hasResults =
    matchedStudents.length > 0 ||
    matchedTeachers.length > 0 ||
    matchedUniforms.length > 0 ||
    matchedPayments.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-10">
        {/* Search Input Bar */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center gap-3 bg-slate-50/80">
          <Search size={18} className="text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-md cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] text-slate-400 bg-white border border-slate-200 rounded font-mono font-medium">
            ESC
          </kbd>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-3.5 space-y-3.5">
          {!trimmed && (
            <div className="p-4 text-center">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <span className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md border border-slate-200 font-mono">
                  Brian Kiprop
                </span>
                <span className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md border border-slate-200 font-mono">
                  FPS-PRE-2026-001
                </span>
                <span className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md border border-slate-200 font-mono">
                  Grade 4 Blue
                </span>
                <span className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md border border-slate-200 font-mono">
                  Shorts
                </span>
              </div>
            </div>
          )}

          {trimmed && !hasResults && (
            <div className="p-6 text-center text-slate-400">
              <p className="text-xs font-semibold text-slate-500">No results</p>
            </div>
          )}

          {/* Students Result */}
          {matchedStudents.length > 0 && (
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                <User size={13} /> Students ({matchedStudents.length})
              </div>
              <div className="space-y-0.5">
                {matchedStudents.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      onNavigate('Students', s.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left group cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                        {s.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {s.admissionNumber} • {s.classGrade} • {s.arrangement}
                      </div>
                    </div>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Teachers Result */}
          {matchedTeachers.length > 0 && (
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                <BookOpen size={13} /> Faculty & Staff ({matchedTeachers.length})
              </div>
              <div className="space-y-0.5">
                {matchedTeachers.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      onNavigate('Teachers', t.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left group cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                        {t.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {t.employeeNumber} • {t.assignedSubjects.join(', ')}
                      </div>
                    </div>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Uniform Items Result */}
          {matchedUniforms.length > 0 && (
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                <Shirt size={13} /> Stores & Inventory ({matchedUniforms.length})
              </div>
              <div className="space-y-0.5">
                {matchedUniforms.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => {
                      onNavigate('Stock and Uniforms');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left group cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                        {u.name} (Size {u.size})
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                        Stock: {u.quantityInStock} {u.unit} • Selling: TZS {u.sellingPrice.toLocaleString()}
                      </div>
                    </div>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Fee Payments Result */}
          {matchedPayments.length > 0 && (
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                <Receipt size={13} /> Bursary Receipts ({matchedPayments.length})
              </div>
              <div className="space-y-0.5">
                {matchedPayments.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      onNavigate('Fees and Payments');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left group cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                        {p.receiptNumber} — {p.studentName}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                        TZS {p.amount.toLocaleString()} • {p.paymentMethod} • {p.paymentDate}
                      </div>
                    </div>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
