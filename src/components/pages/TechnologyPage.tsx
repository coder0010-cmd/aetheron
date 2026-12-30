import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { TECH_PILLARS } from '../../data/science';
import { useNavigation } from '../../context/NavigationContext';

export const TechnologyPage: React.FC = () => {
  const { navigate } = useNavigation();
  const [plasmaKeV, setPlasmaKeV] = useState(15);

  // Qualitative D-T ignition ease normalized curve (minimum required triple product near 14 keV)
  const relDifficulty = (() => {
    const opt = 14.5;
    return Math.exp(Math.pow(Math.log(plasmaKeV / opt) * 1.15, 2));
  })();

  const fusionCurvePath = (() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const T = 5 + (i / 80) * 45; // 5 -> 50 keV
      const diff = Math.exp(Math.pow(Math.log(T / 14.5) * 1.15, 2));
      const x = 36 + (i / 80) * 432;
      const y = Math.max(18, Math.min(138, 128 - (diff - 1) * 30));
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  })();

  const dotX = 36 + ((plasmaKeV - 5) / 45) * 432;
  const dotY = Math.max(18, Math.min(138, 128 - (relDifficulty - 1) * 30));

  return (
    <div className="pt-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
      <div className="mb-12">
        <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
          Frontier Systems &amp; Materials
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#E8EEEC]">
          Future Technology
        </h1>
        <p className="mt-3 text-[15px] text-[#87938E] max-w-2xl">
          Five transformative engineering domains redefining computation, energy density, materials
          resilience, and nanoscale fabrication.
        </p>
      </div>

      {/* Interactive Fusion Window */}
      <div className="ae-card rounded-sm p-6 mb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 space-y-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#42C9E8]">
            Interactive Concept // Lawson D–T Reactivity Window
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#E8EEEC]">
            Why Fusion Peaks Near 15 keV
          </h2>
          <p className="text-[13px] leading-relaxed text-[#87938E]">
            Below 10 keV, Coulomb repulsion suppresses deuterium–tritium tunneling probability.
            Above 25 keV, radiation losses and reduced reaction cross-section increase the
            required triple product n·T·τ_E again.
          </p>
          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-[12px]">
              <span className="text-[#B8C2BF]">Plasma Ion Temperature</span>
              <span className="font-mono text-[#16C784]">
                {plasmaKeV} keV (≈ {(plasmaKeV * 11.6).toFixed(0)} million K)
              </span>
            </div>
            <input
              type="range"
              className="ae-slider"
              min={5}
              max={50}
              step={0.5}
              value={plasmaKeV}
              onChange={(e) => setPlasmaKeV(parseFloat(e.target.value))}
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <svg viewBox="0 0 500 165" className="w-full bg-[#080B0C] border border-[#B8C2BF]/12 rounded-sm">
            <line x1="36" y1="14" x2="36" y2="144" stroke="rgba(184,194,191,0.25)" />
            <line x1="36" y1="144" x2="470" y2="144" stroke="rgba(184,194,191,0.25)" />
            <line x1="127" y1="14" x2="127" y2="144" stroke="rgba(22,199,132,0.25)" strokeDasharray="4 4" />
            <path d={fusionCurvePath} fill="none" stroke="#16C784" strokeWidth="2.5" />
            <circle cx={dotX} cy={dotY} r="6" fill="#42C9E8" stroke="#080B0C" strokeWidth="2" />
            <text x="132" y="28" fill="#16C784" fontSize="10" fontFamily="JetBrains Mono, monospace">
              OPTIMUM ~14.5 keV
            </text>
            <text x="42" y="157" fill="#87938E" fontSize="9" fontFamily="JetBrains Mono, monospace">
              5 keV
            </text>
            <text x="434" y="157" fill="#87938E" fontSize="9" fontFamily="JetBrains Mono, monospace">
              50 keV
            </text>
          </svg>
          <p className="mt-2 font-mono text-[10px] text-[#87938E]">
            Relative ignition efficiency curve (illustrative educational plot — inverted triple-product difficulty).
          </p>
        </div>
      </div>

      {/* Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {TECH_PILLARS.map((tech) => (
          <div key={tech.id} className="ae-card rounded-sm p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#16C784]">
                  {tech.code}
                </span>
                <span className="font-mono text-[10px] px-2 py-0.5 bg-[#10251E] border border-[#16C784]/35 text-[#B8C2BF] rounded-xs">
                  {tech.horizon}
                </span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#E8EEEC]">{tech.title}</h2>
              <p className="text-[14px] leading-relaxed text-[#B8C2BF]">{tech.summary}</p>
              <ul className="space-y-1.5 pt-1">
                {tech.breakthroughs.map((b) => (
                  <li key={b} className="text-[13px] text-[#87938E] flex items-start gap-2">
                    <span className="text-[#16C784] mt-1.5 w-1.5 h-1.5 rounded-full bg-[#16C784] shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#B8C2BF]/10 space-y-2">
              <div className="flex justify-between text-[12px]">
                <span className="text-[#87938E]">{tech.keyMetricLabel}</span>
                <span className="font-mono text-[#42C9E8]">{tech.keyMetricValue}</span>
              </div>
              <p className="text-[12px] text-[#87938E]">
                <strong className="text-[#B8C2BF] font-medium">Primary Constraint:</strong>{' '}
                {tech.challenges}
              </p>
            </div>
          </div>
        ))}

        {/* Link card to Simulations */}
        <div className="ae-card rounded-sm p-6 bg-[#10251E]/45 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#42C9E8]">
              CROSS-DISCIPLINE SANDBOX
            </span>
            <h2 className="font-display text-2xl font-semibold text-[#E8EEEC]">
              Test the Underlying Physics Live
            </h2>
            <p className="text-[14px] leading-relaxed text-[#B8C2BF]">
              Future technologies rely directly on classical wave interference, orbital dynamics,
              electromagnetism, and control loops. Open the Simulation Lab to manipulate the math.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/simulations')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#16C784] hover:bg-[#19d68e] text-[#080B0C] font-semibold text-[13px] rounded-sm w-fit"
          >
            <span>Launch Simulation Lab</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
