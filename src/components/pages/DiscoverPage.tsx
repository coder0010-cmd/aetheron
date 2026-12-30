import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DISCOVERIES } from '../../data/science';
import { useNavigation } from '../../context/NavigationContext';

export const DiscoverPage: React.FC = () => {
  const { navigate } = useNavigation();

  return (
    <div className="pt-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
      <div className="mb-12">
        <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
          Historical Continuum // 1687 — Present
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#E8EEEC]">
          Innovation &amp; Discoveries
        </h1>
        <p className="mt-3 text-[15px] text-[#87938E] max-w-2xl">
          Key inflection points where theoretical insight fused with precision instrumentation to
          redefine what engineering can build.
        </p>
      </div>

      {/* Vertical editorial timeline */}
      <div className="relative pl-6 sm:pl-10 border-l border-[#16C784]/35 space-y-8 max-w-4xl">
        {DISCOVERIES.map((d) => (
          <div key={d.year + d.title} className="relative">
            <span className="absolute -left-[29px] sm:-left-[45px] top-5 w-2.5 h-2.5 rounded-full bg-[#16C784] ring-4 ring-[#080B0C]" />
            <div className="ae-card rounded-sm p-6 space-y-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-lg font-semibold text-[#16C784]">{d.year}</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] px-2 py-0.5 bg-[#10251E] border border-[#16C784]/30 text-[#B8C2BF] rounded-xs">
                  {d.domain}
                </span>
              </div>
              <h2 className="font-display text-2xl font-medium text-[#E8EEEC]">{d.title}</h2>
              <p className="text-[14px] leading-relaxed text-[#B8C2BF]">{d.summary}</p>
              <div className="pt-2 border-t border-[#B8C2BF]/10 text-[12px] text-[#42C9E8]">
                Impact: <span className="text-[#87938E]">{d.impact}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-14 ae-card rounded-sm p-8 bg-[#10251E]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#16C784]">
            Continue Exploring
          </div>
          <h3 className="font-display text-2xl font-semibold text-[#E8EEEC] mt-1">
            Inspect the Hardware These Breakthroughs Enabled
          </h3>
        </div>
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-[#16C784] hover:bg-[#19d68e] text-[#080B0C] font-semibold text-[13px] rounded-sm"
        >
          <span>Browse 10 Projects</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
