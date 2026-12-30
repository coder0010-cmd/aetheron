import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Compass, Layers, Play } from 'lucide-react';
import { DarkMatterCoreCanvas } from '../three/DarkMatterCoreCanvas';
import { DEPARTMENTS } from '../../data/departments';
import { PROJECTS } from '../../data/projects';
import {
  DISCOVERIES,
  EXPERIMENTS,
  LIBRARY_ENTRIES,
  RESEARCH_BRIEFS,
  TECH_PILLARS,
} from '../../data/science';
import type { SimulationId } from '../../types/aetheron';
import { useNavigation } from '../../context/NavigationContext';
import { ProjectVisual } from '../visuals/ProjectVisual';
import { DEFAULT_SIM_PARAMS, SimulationEngine } from '../simulations/SimulationEngine';

const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.14 },
  transition: { duration: 0.55, ease: 'easeOut' as const },
};

export const HomePage: React.FC = () => {
  const { navigate } = useNavigation();
  const [heroSim, setHeroSim] = useState<SimulationId>('orbital');

  const flagship = PROJECTS.slice(0, 6);

  return (
    <div className="overflow-x-clip">
      {/* 1. CINEMATIC HERO — THE DARK MATTER CORE */}
      <section className="relative w-full min-h-[calc(100svh-64px)] mt-16 border-b border-[#B8C2BF]/10 overflow-hidden bg-[#080B0C] flex flex-col justify-between">
        {/* Full-bleed interactive 3D Dark Matter Core */}
        <div className="absolute inset-0 z-0">
          <DarkMatterCoreCanvas />
        </div>

        {/* Directional obsidian readability scrim (never obscures right-side core) */}
        <div
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(92deg, rgba(8,11,12,0.92) 0%, rgba(8,11,12,0.68) 38%, rgba(8,11,12,0.12) 70%, rgba(8,11,12,0.32) 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 z-[1]"
          style={{
            background: 'linear-gradient(to top, rgba(8,11,12,0.95) 0%, rgba(8,11,12,0) 100%)',
          }}
        />

        {/* Subtle top scientific instrumentation bar */}
        <div className="relative z-10 pointer-events-none max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-7 flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#87938E] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16C784]" />
            <span>DARK MATTER CORE // ACTIVE</span>
          </div>
          <div className="hidden md:flex items-center gap-6 font-mono text-[10px] tracking-[0.2em] uppercase text-[#87938E]">
            <span>GRAVITATIONAL FIELD // VISUALIZATION</span>
            <span className="text-[#42C9E8]/80">COSMIC STRUCTURE // 3D</span>
          </div>
        </div>

        {/* Primary hero copy anchored over left cosmic field */}
        <div className="relative z-10 pointer-events-none max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 my-auto">
          <div className="max-w-xl space-y-6 pointer-events-auto">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2.5 px-3 py-1 bg-[#10251E]/85 border border-[#16C784]/40 rounded-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#16C784]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B8C2BF]">
                AETHERON // Created by Abhishek
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06 }}
              className="font-display font-semibold tracking-[-0.028em] leading-[0.95] text-[clamp(2.45rem,5.4vw,4.9rem)]"
            >
              <span className="ae-metal-text block">BEYOND THE</span>
              <span className="text-[#E8EEEC] block mt-1.5">
                VISIBLE <span className="text-[#16C784]">UNIVERSE.</span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14 }}
              className="text-[15px] sm:text-[17px] leading-relaxed text-[#B8C2BF]/85 max-w-md"
            >
              Exploring the invisible structures, gravitational forces, and scientific mysteries
              shaping our universe.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22 }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#16C784] hover:bg-[#19d68e] text-[#080B0C] font-semibold text-[13px] tracking-wide rounded-sm transition-colors"
              >
                <span>Explore</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/simulations/orbital')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#0D1211]/88 hover:bg-[#10251E] border border-[#B8C2BF]/22 hover:border-[#16C784]/55 text-[#E8EEEC] font-medium text-[13px] tracking-wide rounded-sm transition-colors"
              >
                <Compass className="w-4 h-4 text-[#16C784]" />
                <span>Simulation Lab</span>
              </button>
            </motion.div>

            {/* Precision stat ledger */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.34 }}
              className="grid grid-cols-3 gap-4 pt-5 border-t border-[#B8C2BF]/14 max-w-sm"
            >
              {[
                { v: '06', l: 'Departments' },
                { v: '10', l: 'Live Simulations' },
                { v: '10', l: 'Cutaway Studies' },
              ].map((stat) => (
                <div key={stat.l}>
                  <div className="font-mono text-2xl font-semibold text-[#E8EEEC]">{stat.v}</div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#87938E] mt-0.5">
                    {stat.l}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Bottom-left subtle instrumentation & model disclaimer */}
        <div className="relative z-10 pointer-events-none max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-5 sm:pb-6 flex flex-wrap items-center gap-x-6 gap-y-1.5 pr-48 sm:pr-72">
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#87938E]">
            PARTICLE DISTRIBUTION // <span className="text-[#16C784]">LIVE</span>
          </span>
          <span className="hidden sm:inline font-mono text-[10px] tracking-[0.18em] uppercase text-[#87938E]">
            SPATIAL MAPPING // <span className="text-[#42C9E8]">ENABLED</span>
          </span>
          <span className="hidden lg:inline font-mono text-[9px] tracking-[0.12em] uppercase text-[#87938E]/75">
            Drag to orbit · Illustrative theoretical halo model
          </span>
        </div>
      </section>

      {/* 2. ENGINEERING DISCIPLINES */}
      <motion.section {...reveal} className="py-20 sm:py-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
              02 // Engineering Disciplines
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#E8EEEC]">
              Six Foundational Departments
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/engineering')}
            className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-[#B8C2BF] hover:text-[#16C784]"
          >
            <span>Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => navigate(`/engineering/${dept.id}`)}
              className="group ae-card rounded-sm p-6 text-left flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#16C784]">
                    {dept.code}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#87938E] group-hover:text-[#16C784] transition-colors" />
                </div>
                <h3 className="font-display text-xl font-semibold text-[#E8EEEC] group-hover:text-[#16C784] transition-colors">
                  {dept.name}
                </h3>
                <p className="text-[13px] leading-relaxed text-[#87938E]">{dept.tagline}</p>
              </div>
              <div className="pt-3 border-t border-[#B8C2BF]/10 font-mono text-[11px] text-[#B8C2BF] truncate">
                {dept.keyEquation.formula}
              </div>
            </button>
          ))}
        </div>
      </motion.section>

      <div className="ae-emerald-line h-px max-w-[1440px] mx-auto opacity-40" />

      {/* 3. FEATURED ENGINEERING PROJECTS */}
      <motion.section {...reveal} className="py-20 sm:py-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
              03 // Featured Hardware
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#E8EEEC]">
              Cutaway Engineering Archive
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-[#B8C2BF] hover:text-[#16C784]"
          >
            <span>All 10 Systems</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {flagship.map((proj, idx) => (
            <button
              key={proj.slug}
              type="button"
              onClick={() => navigate(`/projects/${proj.slug}`)}
              className={`group ae-card rounded-sm overflow-hidden text-left flex flex-col ${
                idx === 0 ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div className="relative">
                <ProjectVisual
                  project={proj}
                  aspect={idx === 0 ? 'aspect-[16/9]' : 'aspect-[16/10]'}
                />
                <span className="absolute top-3 left-3 font-mono text-[10px] tracking-[0.18em] px-2 py-0.5 bg-[#080B0C]/90 border border-[#16C784]/45 text-[#16C784] rounded-xs">
                  {proj.code}
                </span>
                <span className="absolute top-3 right-3 inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 bg-[#080B0C]/90 border border-[#B8C2BF]/18 text-[#B8C2BF] rounded-xs">
                  <Layers className="w-3 h-3 text-[#16C784]" />
                  {proj.components.length} Pins
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#42C9E8] mb-1">
                    {proj.category}
                  </div>
                  <h3 className="font-display text-xl font-medium text-[#E8EEEC] group-hover:text-[#16C784] transition-colors">
                    {proj.title}
                  </h3>
                  <p className="text-[13px] text-[#87938E] mt-1.5 line-clamp-2">{proj.summary}</p>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#B8C2BF] group-hover:text-[#16C784]">
                  <span>Inspect Cutaway</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </motion.section>

      {/* 4. INTERACTIVE SIMULATION LABORATORY */}
      <motion.section {...reveal} className="py-20 sm:py-24 bg-[#0D1211] border-y border-[#B8C2BF]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784]">
                04 // Interactive Simulation Lab
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#E8EEEC]">
                Real-Time Physics Models
              </h2>
              <p className="text-[14px] leading-relaxed text-[#87938E]">
                Switch live between numerical orbital integration, meshing gear kinematics, and
                standing wave interference directly below — or launch the complete 10-simulation
                workbench.
              </p>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'orbital', label: 'Orbital Verlet' },
                    { id: 'gears', label: 'Gear Mesh' },
                    { id: 'waves', label: 'Wave Superposition' },
                  ] as Array<{ id: SimulationId; label: string }>
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setHeroSim(s.id)}
                    className={`px-3.5 py-2 text-[12px] font-mono uppercase rounded-sm border transition-colors ${
                      heroSim === s.id
                        ? 'bg-[#10251E] border-[#16C784] text-[#16C784]'
                        : 'bg-[#080B0C] border-[#B8C2BF]/14 text-[#87938E] hover:text-[#E8EEEC]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => navigate(`/simulations/${heroSim}`)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#16C784] hover:bg-[#19d68e] text-[#080B0C] font-semibold text-[13px] rounded-sm"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Open Full 10-Sim Lab</span>
              </button>
            </div>

            <div className="lg:col-span-7 ae-card rounded-sm overflow-hidden">
              <div className="px-4 py-2 bg-[#080B0C] border-b border-[#B8C2BF]/10 flex items-center justify-between font-mono text-[10px] text-[#87938E]">
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16C784]" />
                  LIVE SOLVER // {heroSim.toUpperCase()}
                </span>
                <span className="text-[#42C9E8]">INTERACTIVE CANVAS</span>
              </div>
              <SimulationEngine
                simId={heroSim}
                params={DEFAULT_SIM_PARAMS}
                playing={true}
                resetToken={0}
                compact
              />
            </div>
          </div>
        </div>
      </motion.section>

      {/* 5. SCIENTIFIC RESEARCH & DEVELOPMENT */}
      <motion.section {...reveal} className="py-20 sm:py-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
              05 // Research &amp; Development
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#E8EEEC]">
              Analytical Trade Studies
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/research')}
            className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-[#B8C2BF] hover:text-[#16C784]"
          >
            <span>All Briefs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {RESEARCH_BRIEFS.map((rb) => (
            <button
              key={rb.id}
              type="button"
              onClick={() => navigate('/research')}
              className="ae-card rounded-sm p-6 text-left space-y-2.5 group"
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#16C784]">{rb.code} · {rb.department}</span>
                <span className="text-[#87938E]">{rb.status}</span>
              </div>
              <h3 className="font-display text-xl text-[#E8EEEC] group-hover:text-[#16C784] transition-colors">
                {rb.title}
              </h3>
              <p className="text-[13px] leading-relaxed text-[#87938E]">{rb.abstract}</p>
            </button>
          ))}
        </div>
      </motion.section>

      {/* 6. TECHNOLOGY SHOWCASE */}
      <motion.section {...reveal} className="py-20 sm:py-24 bg-[#10251E]/28 border-y border-[#16C784]/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#42C9E8] mb-2">
                06 // Frontier Technology
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#E8EEEC]">
                Next-Generation Pillars
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/technology')}
              className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-[#B8C2BF] hover:text-[#16C784]"
            >
              <span>Explore Tech</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {TECH_PILLARS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate('/technology')}
                className="ae-card rounded-sm p-5 text-left flex flex-col justify-between gap-4 group"
              >
                <div>
                  <div className="font-mono text-[10px] text-[#16C784] mb-2">{t.code}</div>
                  <h3 className="font-display text-[17px] font-medium text-[#E8EEEC] group-hover:text-[#16C784]">
                    {t.title}
                  </h3>
                  <p className="mt-2 text-[12px] text-[#87938E] line-clamp-3">{t.summary}</p>
                </div>
                <div className="font-mono text-[10px] text-[#42C9E8] pt-3 border-t border-[#B8C2BF]/10">
                  {t.keyMetricValue}
                </div>
              </button>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 7. INNOVATION & DISCOVERIES */}
      <motion.section {...reveal} className="py-20 sm:py-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
              07 // Historical Continuum
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#E8EEEC]">
              Landmark Breakthroughs
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/discover')}
            className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-[#B8C2BF] hover:text-[#16C784]"
          >
            <span>Full Timeline</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DISCOVERIES.slice(4).map((d) => (
            <div key={d.year} className="ae-card rounded-sm p-5 space-y-2">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#16C784] font-semibold">{d.year}</span>
                <span className="text-[#87938E]">{d.domain}</span>
              </div>
              <h3 className="font-display text-[17px] text-[#E8EEEC]">{d.title}</h3>
              <p className="text-[12px] text-[#87938E] leading-relaxed">{d.summary}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* 8. TECHNICAL KNOWLEDGE LIBRARY */}
      <motion.section {...reveal} className="py-20 bg-[#0D1211] border-y border-[#B8C2BF]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
                08 // Reference Archive
              </div>
              <h2 className="font-display text-3xl font-semibold text-[#E8EEEC]">
                Technical Knowledge Library
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/research')}
              className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-[#B8C2BF] hover:text-[#16C784]"
            >
              <span>Filter Equations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {LIBRARY_ENTRIES.slice(0, 4).map((eq) => (
              <div key={eq.id} className="bg-[#080B0C] border border-[#B8C2BF]/12 rounded-sm p-4 space-y-2">
                <div className="font-mono text-[10px] text-[#87938E] uppercase">{eq.category}</div>
                <div className="text-[13px] text-[#E8EEEC] font-medium">{eq.title}</div>
                <div className="font-mono text-[13px] text-[#16C784] pt-1">{eq.equation}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 9. FEATURED EXPERIMENTS */}
      <motion.section {...reveal} className="py-20 sm:py-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="mb-10">
          <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
            09 // Guided Lab Exercises
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#E8EEEC]">
            Featured Experiments
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {EXPERIMENTS.map((exp) => (
            <button
              key={exp.id}
              type="button"
              onClick={() => navigate(`/simulations/${exp.simulationId}`)}
              className="ae-card rounded-sm p-5 text-left flex flex-col justify-between gap-5 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-[#16C784]">{exp.code}</span>
                  <span className="text-[#87938E]">{exp.difficulty}</span>
                </div>
                <h3 className="font-display text-lg text-[#E8EEEC] group-hover:text-[#16C784]">
                  {exp.title}
                </h3>
                <p className="text-[12px] text-[#87938E] leading-relaxed">{exp.hypothesis}</p>
              </div>
              <span className="font-mono text-[11px] text-[#42C9E8] inline-flex items-center gap-1.5">
                <Play className="w-3 h-3 fill-current" /> Run Experiment
              </span>
            </button>
          ))}
        </div>

        {/* Closing manifesto CTA band */}
        <div className="mt-20 ae-card rounded-sm p-8 sm:p-12 ae-dot-bg bg-[#0D1211] border-[#16C784]/25 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#16C784]">
              AETHERON INSTITUTE
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#E8EEEC] tracking-tight">
              Precision. Intelligence. Engineering Excellence.
            </h2>
            <p className="text-[14px] text-[#87938E]">
              Every simulation, cutaway schematic, and equation inside AETHERON is engineered for
              scientific clarity and direct interactive exploration.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/simulations')}
              className="px-6 py-3 bg-[#16C784] hover:bg-[#19d68e] text-[#080B0C] font-semibold text-[13px] rounded-sm"
            >
              Launch Simulations
            </button>
            <button
              type="button"
              onClick={() => navigate('/science')}
              className="px-6 py-3 bg-[#080B0C] border border-[#B8C2BF]/22 hover:border-[#16C784] text-[#E8EEEC] font-medium text-[13px] rounded-sm"
            >
              Explore Science
            </button>
          </div>
        </div>
      </motion.section>
    </div>
  );
};
