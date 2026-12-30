import React from 'react';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { DEPARTMENTS, getDepartmentById } from '../../data/departments';
import { getProjectsByDepartment } from '../../data/projects';
import { useNavigation } from '../../context/NavigationContext';
import { ProjectVisual } from '../visuals/ProjectVisual';
import { SchematicPreview } from '../visuals/SchematicPreview';
import { SIMULATIONS_META } from './SimulationsPage';

export const EngineeringPage: React.FC = () => {
  const { route, navigate } = useNavigation();
  const activeDept = route.param ? getDepartmentById(route.param) : undefined;

  if (activeDept) {
    const deptProjects = getProjectsByDepartment(activeDept.id);
    const deptSims = SIMULATIONS_META.filter((s) =>
      activeDept.relatedSimulations.includes(s.id)
    );

    return (
      <div className="pt-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 font-mono text-[11px] text-[#87938E] mb-6" aria-label="Breadcrumb">
          <button type="button" onClick={() => navigate('/')} className="hover:text-[#16C784]">
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button type="button" onClick={() => navigate('/engineering')} className="hover:text-[#16C784]">
            Engineering
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#E8EEEC]">{activeDept.shortName}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
          <div className="lg:col-span-6 space-y-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#16C784]">
              {activeDept.code} // Department Dossier
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#E8EEEC]">
              {activeDept.name}
            </h1>
            <p className="text-[16px] leading-relaxed text-[#B8C2BF]">{activeDept.description}</p>
            <div className="flex flex-wrap gap-2">
              {activeDept.topics.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 text-[11px] font-mono bg-[#10251E] border border-[#16C784]/30 text-[#E8EEEC] rounded-sm"
                >
                  {t}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate('/engineering')}
              className="inline-flex items-center gap-2 text-[13px] text-[#87938E] hover:text-[#16C784]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Engineering Departments</span>
            </button>
          </div>

          <div className="lg:col-span-6 ae-card rounded-sm overflow-hidden">
            <div className="aspect-video bg-[#080B0C] relative overflow-hidden">
              {activeDept.image ? (
                <img
                  src={activeDept.image}
                  alt={activeDept.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <SchematicPreview kind={activeDept.schematicKey ?? 'bridge'} />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080B0C]/70 via-transparent to-transparent" />
            </div>
            <div className="grid grid-cols-3 divide-x divide-[#B8C2BF]/10 border-t border-[#B8C2BF]/10 bg-[#0D1211]">
              {activeDept.metrics.map((m) => (
                <div key={m.label} className="px-3.5 py-3">
                  <div className="font-mono text-[9px] uppercase tracking-wider text-[#87938E]">
                    {m.label}
                  </div>
                  <div className="text-[12px] text-[#E8EEEC] font-medium mt-0.5">{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Principles & Key Equation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-14">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {activeDept.principles.map((p, idx) => (
              <div key={p.title} className="ae-card rounded-sm p-5 space-y-2">
                <div className="font-mono text-[10px] text-[#16C784]">0{idx + 1}</div>
                <h3 className="font-display text-[16px] font-medium text-[#E8EEEC]">{p.title}</h3>
                <p className="text-[13px] leading-relaxed text-[#87938E]">{p.summary}</p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 ae-card rounded-sm p-5 flex flex-col justify-between bg-[#10251E]/40">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#16C784] mb-1">
                Foundational Relation
              </div>
              <h3 className="font-display text-lg text-[#E8EEEC]">{activeDept.keyEquation.name}</h3>
              <div className="mt-3 px-4 py-3 bg-[#080B0C] border border-[#16C784]/35 rounded-sm font-mono text-[15px] text-[#E8EEEC]">
                {activeDept.keyEquation.formula}
              </div>
              <p className="mt-2.5 text-[12px] text-[#87938E]">{activeDept.keyEquation.variables}</p>
            </div>
            {activeDept.keyEquation.note && (
              <p className="mt-3 pt-3 border-t border-[#B8C2BF]/10 font-mono text-[10px] text-[#42C9E8]">
                {activeDept.keyEquation.note}
              </p>
            )}
          </div>
        </div>

        {/* Department Projects */}
        <section className="mb-14">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#16C784]">
                Systems Archive
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#E8EEEC]">
                Department Projects
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {deptProjects.map((proj) => (
              <button
                key={proj.slug}
                type="button"
                onClick={() => navigate(`/projects/${proj.slug}`)}
                className="group ae-card rounded-sm overflow-hidden text-left flex flex-col"
              >
                <ProjectVisual project={proj} />
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="font-mono text-[10px] text-[#16C784] tracking-wider mb-1">
                      {proj.code} · {proj.category}
                    </div>
                    <h3 className="font-display text-lg font-medium text-[#E8EEEC] group-hover:text-[#16C784] transition-colors">
                      {proj.title}
                    </h3>
                    <p className="text-[13px] text-[#87938E] mt-1.5 line-clamp-2">{proj.summary}</p>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#B8C2BF] group-hover:text-[#16C784]">
                    <span>Inspect System</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Related Simulations */}
        <section>
          <h2 className="font-display text-xl font-semibold text-[#E8EEEC] mb-4">
            Related Interactive Simulations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {deptSims.map((sim) => (
              <button
                key={sim.id}
                type="button"
                onClick={() => navigate(`/simulations/${sim.id}`)}
                className="ae-card rounded-sm p-5 text-left hover:border-[#16C784]/50 transition-colors group"
              >
                <div className="font-mono text-[10px] text-[#42C9E8] mb-1">{sim.code}</div>
                <div className="font-display text-[16px] text-[#E8EEEC] group-hover:text-[#16C784]">
                  {sim.title}
                </div>
                <div className="font-mono text-[11px] text-[#87938E] mt-2">{sim.formula}</div>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="pt-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
      <div className="mb-12">
        <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
          Six Core Disciplines
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#E8EEEC]">
          Engineering Departments
        </h1>
        <p className="mt-3 text-[15px] text-[#87938E] max-w-2xl">
          Dedicated engineering divisions linking fundamental physical equations to cutaway hardware
          studies and real-time simulation sandboxes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DEPARTMENTS.map((dept) => (
          <button
            key={dept.id}
            type="button"
            onClick={() => navigate(`/engineering/${dept.id}`)}
            className="group ae-card rounded-sm overflow-hidden text-left flex flex-col"
          >
            <div className="aspect-[16/10] bg-[#080B0C] relative overflow-hidden">
              {dept.image ? (
                <img
                  src={dept.image}
                  alt={dept.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              ) : (
                <SchematicPreview kind={dept.schematicKey ?? 'bridge'} />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080B0C]/85 via-transparent to-transparent" />
              <span className="absolute top-3 left-3 font-mono text-[10px] tracking-[0.18em] px-2 py-0.5 bg-[#080B0C]/90 border border-[#16C784]/40 text-[#16C784] rounded-xs">
                {dept.code}
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#E8EEEC] group-hover:text-[#16C784] transition-colors">
                  {dept.name}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#87938E]">{dept.tagline}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {dept.topics.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="text-[10px] font-mono px-2 py-0.5 bg-[#080B0C] border border-[#B8C2BF]/12 text-[#B8C2BF] rounded-xs"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#B8C2BF]/10 font-mono text-[11px] text-[#16C784]">
                <span>Open Department</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
