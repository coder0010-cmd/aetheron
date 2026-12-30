import React from 'react';
import type { EngineeringProject, ProjectComponentItem } from '../../types/aetheron';
import { SchematicPreview } from './SchematicPreview';

interface ProjectVisualProps {
  project: EngineeringProject;
  aspect?: string;
  showHotspots?: boolean;
  selectedComponentId?: string | null;
  onSelectComponent?: (c: ProjectComponentItem) => void;
  showGridOverlay?: boolean;
  className?: string;
}

export const ProjectVisual: React.FC<ProjectVisualProps> = ({
  project,
  aspect = 'aspect-video',
  showHotspots = false,
  selectedComponentId = null,
  onSelectComponent,
  showGridOverlay = false,
  className = '',
}) => {
  return (
    <div className={`relative w-full ${aspect} overflow-hidden bg-[#080B0C] ${className}`}>
      {project.image ? (
        <img
          src={project.image}
          alt={project.title}
          decoding="async"
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <SchematicPreview kind={project.schematicKey ?? 'rocket'} />
      )}

      {/* Subtle atmospheric vignette for luxury integration */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080B0C]/75 via-transparent to-[#080B0C]/20" />

      {showGridOverlay && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(22,199,132,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(22,199,132,0.12) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
      )}

      {showHotspots &&
        project.components.map((comp) => {
          const active = selectedComponentId === comp.id;
          return (
            <button
              key={comp.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectComponent?.(comp);
              }}
              style={{ left: `${comp.x}%`, top: `${comp.y}%` }}
              className="group/pin absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center"
              aria-label={`Inspect ${comp.name}`}
              title={`${comp.code}: ${comp.name}`}
            >
              <span
                className={`relative flex items-center justify-center rounded-full border font-mono text-[10px] font-semibold transition-all duration-200 ${
                  active
                    ? 'w-7 h-7 bg-[#16C784] border-[#E8EEEC] text-[#080B0C] shadow-[0_0_16px_rgba(22,199,132,0.75)]'
                    : 'w-6 h-6 bg-[#0D1211]/90 border-[#16C784]/80 text-[#E8EEEC] hover:bg-[#16C784] hover:text-[#080B0C]'
                }`}
              >
                {comp.code}
              </span>
            </button>
          );
        })}
    </div>
  );
};
