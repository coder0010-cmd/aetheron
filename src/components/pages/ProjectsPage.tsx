import React, { useState, useEffect } from 'react';
import { ArrowRight, Bot, ChevronRight, Crosshair, Grid, Play } from 'lucide-react';
import { PROJECTS, getProjectBySlug } from '../../data/projects';
import { DEPARTMENTS, getDepartmentById } from '../../data/departments';
import type { DepartmentId, EngineeringProject, ProjectComponentItem } from '../../types/aetheron';
import { useNavigation } from '../../context/NavigationContext';
import { ProjectVisual } from '../visuals/ProjectVisual';

function computeInteractiveOutput(proj: EngineeringProject, val: number): string {
  switch (proj.slug) {
    case 'high-bypass-turbofan': {
      // Illustrative cold bypass thrust share rises smoothly with BPR
      const pct = Math.min(91, 56 + (val / (val + 3.2)) * 40);
      return pct.toFixed(1);
    }
    case 'internal-combustion-engine': {
      const eta = (1 - 1 / Math.pow(val, 0.4)) * 100;
      return eta.toFixed(1);
    }
    case 'electric-motor':
      return ((120 * val) / 4).toFixed(0);
    case 'industrial-robotic-arm':
      return (val / 100).toFixed(2);
    case 'planetary-gearbox':
      return (1 + val).toFixed(1);
    case 'multicore-processor':
      return (val * val * 100).toFixed(0);
    case 'cryogenic-rocket-engine':
      return ((val * 9.80665 * Math.log(6)) / 1000).toFixed(2);
    case 'supercritical-aircraft-wing':
      return ((0.5 * 1.225 * val * val) / 1000).toFixed(2);
    case 'hydraulic-system': {
      const area = (Math.PI * 0.1 * 0.1) / 4; // 100mm bore
      const forceN = val * 1e5 * area;
      return (forceN / 1000).toFixed(1);
    }
    case 'cable-stayed-bridge': {
      const ratio = 1 / (2 * Math.sin((val * Math.PI) / 180));
      return ratio.toFixed(2);
    }
    default:
      return val.toFixed(1);
  }
}

export const ProjectsPage: React.FC = () => {
  const { route, navigate, openAxiom } = useNavigation();
  const detailProject = route.param ? getProjectBySlug(route.param) : undefined;
  const [filterDept, setFilterDept] = useState<'all' | DepartmentId>('all');

  // Detail state
  const [showHotspots, setShowHotspots] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [selectedComp, setSelectedComp] = useState<ProjectComponentItem | null>(null);
  const [ctrlVal, setCtrlVal] = useState<number>(10);

  useEffect(() => {
    if (detailProject) {
      setSelectedComp(detailProject.components[0] ?? null);
      setCtrlVal(detailProject.interactiveControl.defaultVal);
      setShowHotspots(true);
    }
  }, [detailProject]);

  if (detailProject) {
    const dept = getDepartmentById(detailProject.department);
    const activeOutput = computeInteractiveOutput(detailProject, ctrlVal);
    const relatedProjects = PROJECTS.filter(
      (p) => p.slug !== detailProject.slug && p.department === detailProject.department
    ).slice(0, 3);

    return (
      <div className="pt-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#87938E] mb-6" aria-label="Breadcrumb">
          <button type="button" onClick={() => navigate('/')} className="hover:text-[#16C784]">
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button type="button" onClick={() => navigate('/projects')} className="hover:text-[#16C784]">
            Projects
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#E8EEEC]">{detailProject.title}</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="text-[#16C784] tracking-[0.2em]">{detailProject.code}</span>
              <span className="text-[#87938E]">//</span>
              <button
                type="button"
                onClick={() => navigate(`/engineering/${detailProject.department}`)}
                className="text-[#B8C2BF] hover:text-[#16C784] uppercase tracking-wider"
              >
                {dept?.name ?? detailProject.department}
              </button>
              <span className="text-[#87938E]">·</span>
              <span className="text-[#42C9E8]">{detailProject.category}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#E8EEEC]">
              {detailProject.title}
            </h1>
            <p className="text-[15px] text-[#87938E]">{detailProject.summary}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                openAxiom(
                  selectedComp
                    ? `Explain ${selectedComp.name} inside ${detailProject.title}`
                    : `Explain ${detailProject.title}`
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#10251E] hover:bg-[#16C784] border border-[#16C784]/55 text-[#16C784] hover:text-[#080B0C] font-mono text-[12px] uppercase tracking-wider rounded-sm transition-colors"
            >
              <Bot className="w-4 h-4" />
              <span>Ask AXIOM</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/simulations/${detailProject.simulationId}`)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#16C784] hover:bg-[#19d68e] text-[#080B0C] font-semibold text-[13px] rounded-sm transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Open Related Simulation</span>
            </button>
          </div>
        </div>

        {/* Hero Visual + Component Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
          <div className="lg:col-span-8 ae-card rounded-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#B8C2BF]/10 bg-[#0D1211] flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#87938E]">
                Interactive Cutaway Inspector — Select Pin
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHotspots((v) => !v)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase rounded-xs border ${
                    showHotspots
                      ? 'bg-[#10251E] border-[#16C784]/60 text-[#16C784]'
                      : 'border-[#B8C2BF]/18 text-[#87938E]'
                  }`}
                >
                  <Crosshair className="w-3 h-3" />
                  <span>Pins</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowGrid((v) => !v)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase rounded-xs border ${
                    showGrid
                      ? 'bg-[#10251E] border-[#16C784]/60 text-[#16C784]'
                      : 'border-[#B8C2BF]/18 text-[#87938E]'
                  }`}
                >
                  <Grid className="w-3 h-3" />
                  <span>CAD Grid</span>
                </button>
              </div>
            </div>

            <ProjectVisual
              project={detailProject}
              aspect="aspect-[16/9]"
              showHotspots={showHotspots}
              showGridOverlay={showGrid}
              selectedComponentId={selectedComp?.id ?? null}
              onSelectComponent={(c) => setSelectedComp(c)}
            />

            <div className="px-4 py-3 border-t border-[#B8C2BF]/10 bg-[#0D1211] flex flex-wrap items-center gap-1.5">
              {detailProject.components.map((c) => {
                const active = selectedComp?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedComp(c)}
                    className={`px-2.5 py-1 text-[11px] font-mono rounded-xs border transition-colors ${
                      active
                        ? 'bg-[#16C784] border-[#16C784] text-[#080B0C] font-semibold'
                        : 'bg-[#080B0C] border-[#B8C2BF]/14 text-[#B8C2BF] hover:border-[#16C784]/50'
                    }`}
                  >
                    {c.code} · {c.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected component detail + live engineering slider */}
          <aside className="lg:col-span-4 flex flex-col gap-5">
            <div className="ae-card rounded-sm p-5 flex-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#16C784] mb-1">
                Selected Component
              </div>
              {selectedComp ? (
                <div className="space-y-3 mt-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-xl font-medium text-[#E8EEEC]">
                      {selectedComp.name}
                    </h2>
                    <span className="font-mono text-[11px] px-2 py-0.5 bg-[#10251E] border border-[#16C784]/40 text-[#16C784] rounded-xs">
                      {selectedComp.code}
                    </span>
                  </div>
                  <p className="text-[13px] leading-relaxed text-[#B8C2BF]">{selectedComp.role}</p>
                  <div className="pt-3 border-t border-[#B8C2BF]/10 space-y-2 text-[12px]">
                    <div className="flex justify-between gap-3">
                      <span className="text-[#87938E]">Material Class</span>
                      <span className="text-[#E8EEEC] text-right font-medium">{selectedComp.material}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#87938E]">Assembly Zone</span>
                      <span className="font-mono text-[#42C9E8] text-right">{selectedComp.zone}</span>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Live Engineering Parameter Explorer */}
            <div className="ae-card rounded-sm p-5 bg-[#10251E]/35 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#16C784]">
                Live Parameter Check
              </div>
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#B8C2BF]">{detailProject.interactiveControl.label}</span>
                <span className="font-mono text-[#E8EEEC]">
                  {ctrlVal}
                  {detailProject.interactiveControl.unit}
                </span>
              </div>
              <input
                type="range"
                className="ae-slider"
                min={detailProject.interactiveControl.min}
                max={detailProject.interactiveControl.max}
                step={detailProject.interactiveControl.max <= 2 ? 0.05 : detailProject.interactiveControl.max <= 15 ? 0.5 : 1}
                value={ctrlVal}
                onChange={(e) => setCtrlVal(parseFloat(e.target.value))}
              />
              <div className="p-3 bg-[#080B0C] border border-[#16C784]/35 rounded-sm flex items-baseline justify-between">
                <span className="text-[11px] text-[#87938E]">
                  {detailProject.interactiveControl.outputLabel}
                </span>
                <span className="font-mono text-xl font-semibold text-[#16C784]">
                  {activeOutput}
                  {detailProject.interactiveControl.outputUnit}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#87938E]">
                {detailProject.interactiveControl.computeDesc}
              </p>
            </div>
          </aside>
        </div>

        {/* Overview & Specs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#E8EEEC] mb-3">
                Engineering Overview
              </h2>
              <p className="text-[15px] leading-relaxed text-[#B8C2BF]">{detailProject.overview}</p>
            </div>

            <div>
              <h3 className="font-display text-xl font-semibold text-[#E8EEEC] mb-4">
                Operating Sequence
              </h3>
              <div className="space-y-2.5">
                {detailProject.workingPrinciples.map((wp) => (
                  <div
                    key={wp.step}
                    className="ae-card rounded-sm p-4 flex items-start gap-4"
                  >
                    <span className="font-mono text-[12px] text-[#16C784] pt-0.5">{wp.step}</span>
                    <div>
                      <div className="font-medium text-[#E8EEEC] text-[14px]">{wp.title}</div>
                      <p className="text-[13px] text-[#87938E] mt-0.5">{wp.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="ae-card rounded-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-[#B8C2BF]/10 bg-[#0D1211]">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#16C784]">
                  Technical Specifications
                </h3>
              </div>
              <div className="divide-y divide-[#B8C2BF]/10">
                {detailProject.specs.map((sp) => (
                  <div key={sp.label} className="px-4 py-3 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-[13px] text-[#B8C2BF]">{sp.label}</div>
                      <div className="font-mono text-[9px] uppercase tracking-wider text-[#87938E] mt-0.5">
                        {sp.basis}
                      </div>
                    </div>
                    <div className="font-mono text-[13px] text-[#E8EEEC] text-right shrink-0">
                      {sp.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="ae-card rounded-sm p-5 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#42C9E8]">
                Governing Equations
              </div>
              {detailProject.equations.map((eq) => (
                <div key={eq.name} className="p-3 bg-[#080B0C] border border-[#B8C2BF]/12 rounded-sm space-y-1">
                  <div className="text-[12px] text-[#B8C2BF] font-medium">{eq.name}</div>
                  <div className="font-mono text-[13px] text-[#16C784]">{eq.formula}</div>
                  <div className="text-[11px] text-[#87938E]">{eq.variables}</div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-[#0D1211] border border-[#B8C2BF]/12 rounded-sm">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#87938E] mb-1">
                Model Accuracy Notice
              </div>
              <p className="text-[12px] text-[#87938E] leading-relaxed">
                {detailProject.accuracyNote}
              </p>
            </div>
          </div>
        </div>

        {/* Related concepts & projects */}
        <div className="pt-8 border-t border-[#B8C2BF]/12 space-y-8">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#87938E] mb-3">
              Related Engineering Concepts
            </div>
            <div className="flex flex-wrap gap-2">
              {detailProject.relatedConcepts.map((c) => (
                <span
                  key={c}
                  className="px-3 py-1.5 text-[12px] bg-[#0D1211] border border-[#B8C2BF]/14 text-[#B8C2BF] rounded-sm"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          {relatedProjects.length > 0 && (
            <div>
              <h3 className="font-display text-xl font-semibold text-[#E8EEEC] mb-4">
                More from {dept?.name}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {relatedProjects.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => navigate(`/projects/${p.slug}`)}
                    className="group ae-card rounded-sm overflow-hidden text-left"
                  >
                    <ProjectVisual project={p} />
                    <div className="p-4">
                      <div className="font-mono text-[10px] text-[#16C784]">{p.code}</div>
                      <div className="font-display text-[16px] text-[#E8EEEC] group-hover:text-[#16C784]">
                        {p.title}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const filtered =
    filterDept === 'all' ? PROJECTS : PROJECTS.filter((p) => p.department === filterDept);

  return (
    <div className="pt-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
      <div className="mb-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
          10 Engineered Case Studies
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#E8EEEC]">
          Engineering Project Showcase
        </h1>
        <p className="mt-3 text-[15px] text-[#87938E] max-w-2xl">
          Open any assembly to inspect clickable cutaway components, typical class specifications,
          operating sequences, real governing equations, and live parameter checks.
        </p>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          type="button"
          onClick={() => setFilterDept('all')}
          className={`px-3.5 py-1.5 text-[12px] font-mono uppercase tracking-wider border rounded-sm transition-colors ${
            filterDept === 'all'
              ? 'bg-[#16C784] border-[#16C784] text-[#080B0C] font-semibold'
              : 'bg-[#0D1211] border-[#B8C2BF]/14 text-[#B8C2BF] hover:border-[#16C784]/50'
          }`}
        >
          All ({PROJECTS.length})
        </button>
        {DEPARTMENTS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setFilterDept(d.id)}
            className={`px-3.5 py-1.5 text-[12px] font-mono uppercase tracking-wider border rounded-sm transition-colors ${
              filterDept === d.id
                ? 'bg-[#10251E] border-[#16C784] text-[#16C784]'
                : 'bg-[#0D1211] border-[#B8C2BF]/14 text-[#B8C2BF] hover:border-[#16C784]/50'
            }`}
          >
            {d.shortName}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((proj) => (
          <button
            key={proj.slug}
            type="button"
            onClick={() => navigate(`/projects/${proj.slug}`)}
            className="group ae-card rounded-sm overflow-hidden text-left flex flex-col"
          >
            <div className="relative">
              <ProjectVisual project={proj} aspect="aspect-[16/10]" />
              <span className="absolute top-3 left-3 font-mono text-[10px] tracking-[0.16em] px-2 py-0.5 bg-[#080B0C]/90 border border-[#16C784]/40 text-[#16C784] rounded-xs">
                {proj.code}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#42C9E8] mb-1">
                  {proj.category}
                </div>
                <h2 className="font-display text-xl font-medium text-[#E8EEEC] group-hover:text-[#16C784] transition-colors">
                  {proj.title}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#87938E] line-clamp-2">
                  {proj.summary}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#B8C2BF]/10 font-mono text-[11px] text-[#B8C2BF] group-hover:text-[#16C784]">
                <span>{proj.components.length} Cutaway Pins</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
