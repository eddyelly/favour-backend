import React from 'react';
import {
  Baby,
  Backpack,
  GraduationCap,
  Building2,
  Users,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { SchoolSection } from '../../../types';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';

interface SectionSelectorScreenProps {
  onSelectSection: (section: SchoolSection) => void;
}

export const SectionSelectorScreen: React.FC<SectionSelectorScreenProps> = ({ onSelectSection }) => {
  const { sectionStats } = useData();
  const { currentUser, activeRole } = useAuth();

  const sections: Array<{
    id: SchoolSection;
    code: string;
    title: string;
    ageBadge: string;
    grades: string;
    description: string;
    icon: React.ReactNode;
    studentCount: number;
    highlights?: string[];
    accentBg?: string;
    badgeClass?: string;
  }> = [
    {
      id: 'pre_primary',
      code: 'PRE',
      title: 'Pre-Primary',
      ageBadge: 'Ages 2–5',
      grades: 'Baby • Middle • Pre-Unit',
      description: 'Phonics, early literacy & numeracy.',
      icon: <Baby size={24} className="text-[#4c5c07]" />,
      accentBg: 'bg-[#657b0c]/10 border-[#657b0c]/20',
      badgeClass: 'bg-[#657b0c]/10 text-[#4c5c07] border-[#657b0c]/25',
      studentCount: sectionStats.prePrimaryCount,
    },
    {
      id: 'primary',
      code: 'PRIMARY',
      title: 'Primary',
      ageBadge: 'Ages 5–11',
      grades: 'Standards 1–7',
      description: 'Core curriculum, sciences & examinations.',
      icon: <Backpack size={24} className="text-[#161938]" />,
      accentBg: 'bg-[#161938]/8 border-[#161938]/15',
      badgeClass: 'bg-[#161938]/8 text-[#161938] border-[#161938]/20',
      studentCount: sectionStats.primaryCount,
    },
    {
      id: 'secondary',
      code: 'SECONDARY',
      title: 'Secondary',
      ageBadge: 'Ages 11–18',
      grades: 'Forms 1–4',
      description: 'Laboratories, humanities & NECTA prep.',
      icon: <GraduationCap size={24} className="text-[#851010]" />,
      accentBg: 'bg-[#851010]/8 border-[#851010]/20',
      badgeClass: 'bg-[#851010]/8 text-[#851010] border-[#851010]/20',
      studentCount: sectionStats.secondaryCount,
    },
  ];

  return (
    <div className="min-h-full py-6 sm:py-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-8 px-4">
        <div className="inline-flex items-center justify-center mb-3.5">
          <div className="w-16 h-16 rounded-2xl bg-white p-2 border border-slate-200/90 shadow-sm flex items-center justify-center">
            <img
              src="/favour-logo.png"
              alt="Favour Schools Crest"
              className="w-full h-full object-contain filter drop-shadow-2xs"
            />
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-[#161938] tracking-tight uppercase mb-1">
          Favour Schools
        </h1>

        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Select division:
        </p>
      </div>

      {/* 3 Division Cards */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {sections.map((sec) => (
            <div
              key={sec.id}
              onClick={() => onSelectSection(sec.id)}
              className="group relative rounded-2xl p-6 bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all duration-150 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border font-mono tracking-tight ${sec.badgeClass}`}>
                    {sec.ageBadge}
                  </span>
                  <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                    <Users size={13} className="text-slate-400" />
                    <span className="font-mono text-slate-900 tabular-nums">{sec.studentCount}</span>
                  </span>
                </div>

                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform ${sec.accentBg}`}>
                  {sec.icon}
                </div>

                <h2 className="text-lg font-bold text-slate-900 tracking-tight mb-1 group-hover:text-[#161938] transition-colors">
                  {sec.title}
                </h2>
                <p className="text-xs text-slate-500 font-medium mb-2">
                  {sec.grades}
                </p>

                <p className="text-xs text-slate-600 leading-relaxed mb-5">
                  {sec.description}
                </p>
              </div>

              <button
                type="button"
                className="w-full py-2.5 px-3 rounded-xl bg-[#161938] group-hover:bg-[#222754] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <span>Enter</span>
                <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Consolidated Campus */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-8">
        <div
          onClick={() => onSelectSection('all')}
          className="group rounded-2xl p-5 bg-[#161938] text-white border border-[#161938] shadow-sm hover:shadow-md transition-all duration-150 cursor-pointer flex flex-col md:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4 text-left">
            <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#d49b14] shrink-0">
              <Building2 size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider bg-[#d49b14]/20 text-[#d49b14] border border-[#d49b14]/30">
                  Consolidated
                </span>
                <span className="text-xs text-slate-400">
                  All Divisions
                </span>
              </div>
              <h3 className="text-base font-bold text-white tracking-tight">
                All Divisions
              </h3>
              <p className="text-xs text-slate-300 max-w-xl leading-normal mt-0.5">
                Campus roster, bursar ledger, stores & procurement.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 w-full md:w-auto">
            <div className="hidden lg:block text-right pr-2">
              <div className="text-lg font-bold text-white font-mono tabular-nums">
                {sectionStats.totalCount}
              </div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">
                Total Enrolled
              </div>
            </div>
            <button
              type="button"
              className="w-full md:w-auto py-2.5 px-4 rounded-xl bg-[#d49b14] hover:bg-[#be890d] text-[#161938] font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <span>Enter</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-2xl mx-auto px-4 text-center border-t border-slate-200 pt-5">
        <p className="text-xs text-slate-500 font-medium mb-1">
          <strong className="text-slate-800">{currentUser.name}</strong> • <span className="font-semibold text-slate-700">{activeRole.replace('_', ' ').toUpperCase()}</span>
        </p>
        <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck size={13} className="text-[#657b0c]" />
          <span>Favour Schools</span>
        </div>
      </div>
    </div>
  );
};
