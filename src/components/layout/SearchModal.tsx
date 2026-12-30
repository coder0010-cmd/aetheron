import React, { useMemo, useState, useEffect, useRef } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import { DEPARTMENTS } from '../../data/departments';
import { PROJECTS } from '../../data/projects';
import { LIBRARY_ENTRIES, RESEARCH_BRIEFS, SCIENCE_DOMAINS, TECH_PILLARS } from '../../data/science';

interface SearchResult {
  id: string;
  kind: string;
  title: string;
  subtitle: string;
  path: string;
}

const SIM_ITEMS: Array<{ id: string; title: string; subtitle: string }> = [
  { id: 'orbital', title: 'Orbital Mechanics & Gravity', subtitle: 'Keplerian ellipse, escape threshold & Verlet integrator' },
  { id: 'gears', title: 'Gear Transmission', subtitle: 'Meshing ratio, torque multiplication & RPM' },
  { id: 'motor', title: 'Electric Motor Operation', subtitle: 'Rotating flux, back-EMF & Lorentz torque' },
  { id: 'fluid', title: 'Bernoulli Venturi Flow', subtitle: 'Continuity, velocity acceleration & static pressure drop' },
  { id: 'projectile', title: 'Projectile Motion (Drag vs Vacuum)', subtitle: 'Quadratic air resistance & range optimization' },
  { id: 'waves', title: 'Wave Superposition', subtitle: 'Standing & traveling waves, constructive interference' },
  { id: 'circuit', title: 'RC Transient Circuit', subtitle: 'Ohm’s law, time constant τ = RC & step response' },
  { id: 'robotics', title: '2-DOF Robotic Arm IK', subtitle: 'Interactive target dragging & Jacobian singularities' },
  { id: 'harmonic', title: 'Damped Harmonic Oscillator', subtitle: 'Underdamped, critical & overdamped envelopes' },
  { id: 'rocket', title: 'Rocket Equation (Δv)', subtitle: 'Tsiolkovsky staging & specific impulse trade-off' },
];

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, navigate } = useNavigation();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const index = useMemo<SearchResult[]>(() => {
    return [
      ...DEPARTMENTS.map((d) => ({
        id: `d-${d.id}`,
        kind: 'Department',
        title: d.name,
        subtitle: d.tagline,
        path: `/engineering/${d.id}`,
      })),
      ...PROJECTS.map((p) => ({
        id: `p-${p.slug}`,
        kind: 'Project',
        title: p.title,
        subtitle: `${p.category} · ${p.summary}`,
        path: `/projects/${p.slug}`,
      })),
      ...SIM_ITEMS.map((s) => ({
        id: `s-${s.id}`,
        kind: 'Simulation',
        title: s.title,
        subtitle: s.subtitle,
        path: `/simulations/${s.id}`,
      })),
      ...SCIENCE_DOMAINS.map((sc) => ({
        id: `sc-${sc.id}`,
        kind: 'Science',
        title: sc.title,
        subtitle: sc.subtitle,
        path: `/science/${sc.id}`,
      })),
      ...TECH_PILLARS.map((t) => ({
        id: `t-${t.id}`,
        kind: 'Technology',
        title: t.title,
        subtitle: t.summary,
        path: '/technology',
      })),
      ...RESEARCH_BRIEFS.map((r) => ({
        id: `r-${r.id}`,
        kind: 'Research',
        title: r.title,
        subtitle: r.abstract,
        path: '/research',
      })),
      ...LIBRARY_ENTRIES.map((l) => ({
        id: `l-${l.id}`,
        kind: 'Equation',
        title: `${l.title} (${l.equation})`,
        subtitle: l.application,
        path: '/research',
      })),
    ];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 8);
    return index
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.kind.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [index, query]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center pt-[12vh] px-4 bg-[#080B0C]/85"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Search AETHERON"
    >
      <div
        className="w-full max-w-2xl bg-[#0D1211] border border-[#B8C2BF]/22 rounded-sm shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#B8C2BF]/12">
          <Search className="w-4 h-4 text-[#16C784] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search engines, equations, departments, simulations..."
            className="w-full bg-transparent text-[#E8EEEC] placeholder:text-[#87938E] text-[14px] outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1 text-[#87938E] hover:text-[#E8EEEC]"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55svh] overflow-y-auto divide-y divide-[#B8C2BF]/8">
          {results.length === 0 ? (
            <div className="px-6 py-10 text-center text-[13px] text-[#87938E]">
              No records match “{query}”. Try “turbofan”, “orbital”, “gear”, or “Brayton”.
            </div>
          ) : (
            results.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => navigate(r.path)}
                className="w-full text-left px-4 py-3 hover:bg-[#10251E] transition-colors flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#16C784] border border-[#16C784]/35 px-1.5 py-0.5 rounded-xs">
                      {r.kind}
                    </span>
                    <span className="text-[14px] text-[#E8EEEC] font-medium truncate group-hover:text-[#16C784]">
                      {r.title}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#87938E] truncate">{r.subtitle}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#87938E] group-hover:text-[#16C784] shrink-0" />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 bg-[#080B0C] border-t border-[#B8C2BF]/10 flex items-center justify-between font-mono text-[10px] text-[#87938E]">
          <span>{results.length} RESULT{results.length === 1 ? '' : 'S'}</span>
          <span>ESC TO CLOSE</span>
        </div>
      </div>
    </div>
  );
};
