import React, { useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { EXPERIMENTS, LIBRARY_ENTRIES, RESEARCH_BRIEFS } from '../../data/science';
import type { LibraryEntry } from '../../types/aetheron';
import { useNavigation } from '../../context/NavigationContext';

const CATEGORIES: Array<'All' | LibraryEntry['category']> = [
  'All',
  'Mechanics',
  'Thermodynamics',
  'Propulsion',
  'Electromagnetism',
  'Control',
  'Quantum',
];

export const ResearchPage: React.FC = () => {
  const { navigate } = useNavigation();
  const [cat, setCat] = useState<'All' | LibraryEntry['category']>('All');

  const filteredEq =
    cat === 'All' ? LIBRARY_ENTRIES : LIBRARY_ENTRIES.filter((e) => e.category === cat);

  return (
    <div className="pt-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
          R&amp;D Programs · Library · Experiments
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#E8EEEC]">
          Research &amp; Knowledge Library
        </h1>
        <p className="mt-3 text-[15px] text-[#87938E] max-w-2xl">
          Structured analytical studies, verified SI reference equations, and reproducible
          interactive experiments.
        </p>
      </div>

      {/* Research Briefs */}
      <section>
        <h2 className="font-display text-2xl font-semibold text-[#E8EEEC] mb-5">
          Scientific Research &amp; Development
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {RESEARCH_BRIEFS.map((rb) => (
            <article key={rb.id} className="ae-card rounded-sm p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#16C784]">
                  {rb.code} · {rb.department}
                </span>
                <span className="font-mono text-[10px] px-2 py-0.5 bg-[#10251E] border border-[#16C784]/35 text-[#B8C2BF] rounded-xs">
                  {rb.status}
                </span>
              </div>
              <h3 className="font-display text-xl font-medium text-[#E8EEEC]">{rb.title}</h3>
              <p className="text-[13px] leading-relaxed text-[#B8C2BF]">{rb.abstract}</p>
              <div className="pt-3 border-t border-[#B8C2BF]/10 space-y-1.5 text-[12px]">
                <p className="text-[#87938E]">
                  <strong className="text-[#B8C2BF] font-medium">Method:</strong> {rb.methodology}
                </p>
                <p className="text-[#87938E]">
                  <strong className="text-[#16C784] font-medium">Key Result:</strong> {rb.keyFinding}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Filterable Equation Library */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#42C9E8]">
              Technical Reference
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#E8EEEC]">
              Technical Knowledge Library
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-2.5 py-1 text-[11px] font-mono uppercase border rounded-xs transition-colors ${
                  cat === c
                    ? 'bg-[#16C784] border-[#16C784] text-[#080B0C] font-semibold'
                    : 'bg-[#0D1211] border-[#B8C2BF]/14 text-[#87938E] hover:text-[#E8EEEC]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEq.map((entry) => (
            <div key={entry.id} className="ae-card rounded-sm p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#16C784]">{entry.code}</span>
                <span className="font-mono text-[10px] text-[#87938E] uppercase">{entry.category}</span>
              </div>
              <h3 className="font-display text-[17px] text-[#E8EEEC]">{entry.title}</h3>
              <div className="px-3 py-2 bg-[#080B0C] border border-[#16C784]/30 rounded-xs font-mono text-[14px] text-[#16C784]">
                {entry.equation}
              </div>
              <p className="text-[12px] text-[#87938E]">{entry.variables}</p>
              <p className="text-[12px] text-[#B8C2BF]">
                <span className="text-[#42C9E8] font-mono text-[10px] uppercase mr-1.5">Use:</span>
                {entry.application}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Experiments */}
      <section>
        <h2 className="font-display text-2xl font-semibold text-[#E8EEEC] mb-5">
          Featured Interactive Experiments
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {EXPERIMENTS.map((exp) => (
            <div key={exp.id} className="ae-card rounded-sm p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-[#16C784]">{exp.code}</span>
                  <span className="text-[#87938E]">{exp.duration}</span>
                </div>
                <h3 className="font-display text-lg text-[#E8EEEC]">{exp.title}</h3>
                <p className="text-[12px] text-[#87938E] leading-relaxed">{exp.hypothesis}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/simulations/${exp.simulationId}`)}
                className="inline-flex items-center justify-between w-full px-3 py-2 bg-[#10251E] border border-[#16C784]/40 hover:bg-[#16C784] hover:text-[#080B0C] text-[#E8EEEC] text-[12px] font-mono uppercase rounded-sm transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Play className="w-3 h-3 fill-current" /> Run Lab
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
