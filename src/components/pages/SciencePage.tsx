import React, { useState, useEffect } from 'react';
import { PERIODIC_SUBSET, SCIENCE_DOMAINS } from '../../data/science';
import { useNavigation } from '../../context/NavigationContext';

export const SciencePage: React.FC = () => {
  const { route } = useNavigation();
  const [activeId, setActiveId] = useState<'physics' | 'chemistry' | 'biology' | 'astronomy'>('physics');
  const [selectedEl, setSelectedEl] = useState(PERIODIC_SUBSET[7]); // Titanium
  const [quantumN, setQuantumN] = useState(3);

  useEffect(() => {
    if (
      route.param === 'physics' ||
      route.param === 'chemistry' ||
      route.param === 'biology' ||
      route.param === 'astronomy'
    ) {
      setActiveId(route.param);
    }
  }, [route.param]);

  const active = SCIENCE_DOMAINS.find((d) => d.id === activeId) ?? SCIENCE_DOMAINS[0];

  // Generate particle-in-a-box |ψ_n(x)|² curve
  const wavePath = (() => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const prob = Math.pow(Math.sin(quantumN * Math.PI * u), 2);
      const x = 16 + u * 468;
      const y = 128 - prob * 92;
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  })();

  return (
    <div className="pt-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
      <div className="mb-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
          Fundamental Natural Sciences
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#E8EEEC]">
          Science Exploration
        </h1>
        <p className="mt-3 text-[15px] text-[#87938E] max-w-2xl">
          The physical, chemical, biological, and astronomical principles beneath modern
          engineering systems — with interactive reference modules.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {SCIENCE_DOMAINS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setActiveId(d.id)}
            className={`px-4 py-2 text-[13px] font-medium border rounded-sm transition-colors ${
              activeId === d.id
                ? 'bg-[#10251E] border-[#16C784] text-[#E8EEEC]'
                : 'bg-[#0D1211] border-[#B8C2BF]/14 text-[#87938E] hover:text-[#E8EEEC]'
            }`}
          >
            <span className="font-mono text-[10px] text-[#16C784] mr-2">{d.code}</span>
            {d.title}
          </button>
        ))}
      </div>

      {/* Active domain */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
        <div className="lg:col-span-7 space-y-5">
          <div className="ae-card rounded-sm p-6">
            <h2 className="font-display text-2xl font-semibold text-[#E8EEEC]">{active.title}</h2>
            <p className="text-[14px] text-[#16C784] mt-1">{active.subtitle}</p>
            <p className="text-[14px] leading-relaxed text-[#B8C2BF] mt-4">{active.overview}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {active.topics.map((t) => (
              <div key={t.name} className="ae-card rounded-sm p-5 space-y-2">
                <h3 className="font-display text-[16px] font-medium text-[#E8EEEC]">{t.name}</h3>
                <p className="text-[13px] leading-relaxed text-[#87938E]">{t.summary}</p>
                {t.equation && (
                  <div className="mt-2 px-2.5 py-1.5 bg-[#080B0C] border border-[#16C784]/30 rounded-xs font-mono text-[12px] text-[#16C784]">
                    {t.equation}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          {/* Reference Constants */}
          <div className="ae-card rounded-sm p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#42C9E8] mb-3">
              Fundamental Constants
            </div>
            <div className="divide-y divide-[#B8C2BF]/10">
              {active.constants.map((c) => (
                <div key={c.label} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-[13px] text-[#B8C2BF]">{c.label}</span>
                  <span className="font-mono text-[12px] text-[#E8EEEC]">{c.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Quantum Eigenstate Box */}
          <div className="ae-card rounded-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#16C784]">
                1D Infinite Well |ψₙ(x)|²
              </span>
              <span className="font-mono text-[11px] text-[#E8EEEC]">n = {quantumN}</span>
            </div>
            <svg viewBox="0 0 500 145" className="w-full bg-[#080B0C] border border-[#B8C2BF]/10 rounded-xs">
              <line x1="16" y1="128" x2="484" y2="128" stroke="rgba(184,194,191,0.28)" strokeWidth="1" />
              <line x1="16" y1="14" x2="16" y2="128" stroke="#42C9E8" strokeWidth="2" />
              <line x1="484" y1="14" x2="484" y2="128" stroke="#42C9E8" strokeWidth="2" />
              <path d={wavePath} fill="none" stroke="#16C784" strokeWidth="2.4" />
            </svg>
            <input
              type="range"
              className="ae-slider"
              min={1}
              max={6}
              step={1}
              value={quantumN}
              onChange={(e) => setQuantumN(parseInt(e.target.value, 10))}
            />
            <p className="text-[11px] text-[#87938E]">
              Probability density vanishes at x = 0, L and at {quantumN - 1} internal node{quantumN - 1 === 1 ? '' : 's'}; energy scales as n².
            </p>
          </div>
        </div>
      </div>

      {/* Engineering Periodic Table Subset */}
      <section className="ae-card rounded-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#16C784]">
              Interactive Materials Reference
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#E8EEEC]">
              Key Engineering Elements
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#87938E]">Select an element tile</span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2 mb-5">
          {PERIODIC_SUBSET.map((el) => {
            const activeEl = selectedEl.z === el.z;
            return (
              <button
                key={el.z}
                type="button"
                onClick={() => setSelectedEl(el)}
                className={`p-2.5 rounded-sm border text-left transition-colors ${
                  activeEl
                    ? 'bg-[#10251E] border-[#16C784] text-[#E8EEEC]'
                    : 'bg-[#080B0C] border-[#B8C2BF]/14 text-[#B8C2BF] hover:border-[#16C784]/45'
                }`}
              >
                <div className="font-mono text-[9px] text-[#87938E]">{el.z}</div>
                <div className="font-display text-lg font-semibold text-[#16C784]">{el.sym}</div>
                <div className="text-[9px] truncate">{el.name}</div>
              </button>
            );
          })}
        </div>

        <div className="p-4 bg-[#080B0C] border border-[#B8C2BF]/12 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-display text-2xl font-semibold text-[#E8EEEC]">
                {selectedEl.name} ({selectedEl.sym})
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 border border-[#16C784]/40 text-[#16C784] rounded-xs">
                Z = {selectedEl.z} · {selectedEl.mass} u
              </span>
            </div>
            <p className="text-[13px] text-[#87938E] mt-1">{selectedEl.use}</p>
          </div>
          <div className="font-mono text-[11px] text-[#42C9E8] shrink-0 uppercase tracking-wider">
            {selectedEl.group}
          </div>
        </div>
      </section>
    </div>
  );
};
