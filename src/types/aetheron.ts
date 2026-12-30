export type RoutePath =
  | '/'
  | '/engineering'
  | '/projects'
  | '/simulations'
  | '/science'
  | '/technology'
  | '/research'
  | '/discover';

export type DepartmentId =
  | 'aerospace'
  | 'mechanical'
  | 'electrical'
  | 'robotics'
  | 'civil'
  | 'computer';

export type SimulationId =
  | 'orbital'
  | 'gears'
  | 'motor'
  | 'fluid'
  | 'projectile'
  | 'waves'
  | 'circuit'
  | 'robotics'
  | 'harmonic'
  | 'rocket';

export interface Equation {
  name: string;
  formula: string;
  variables: string;
  note?: string;
}

export interface Department {
  id: DepartmentId;
  code: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  topics: string[];
  featuredProjectSlug: string;
  relatedProjects: string[];
  relatedSimulations: SimulationId[];
  keyEquation: Equation;
  image?: string;
  schematicKey?: 'rocket' | 'wing' | 'hydraulic' | 'jet' | 'bridge';
  metrics: { label: string; value: string }[];
  principles: { title: string; summary: string }[];
}

export interface ProjectComponentItem {
  id: string;
  code: string;
  name: string;
  role: string;
  material: string;
  zone: string;
  x: number; // % for hotspot overlay
  y: number; // % for hotspot overlay
}

export interface ProjectSpec {
  label: string;
  value: string;
  basis: 'Typical Class Range' | 'Educational Reference' | 'Physical Constant';
}

export interface EngineeringProject {
  slug: string;
  code: string;
  title: string;
  department: DepartmentId;
  category: string;
  summary: string;
  overview: string;
  image?: string;
  schematicKey?: 'hydraulic' | 'jet' | 'wing' | 'rocket' | 'bridge';
  specs: ProjectSpec[];
  components: ProjectComponentItem[];
  workingPrinciples: { step: string; title: string; detail: string }[];
  equations: Equation[];
  interactiveControl: {
    label: string;
    unit: string;
    min: number;
    max: number;
    defaultVal: number;
    outputLabel: string;
    outputUnit: string;
    computeDesc: string;
  };
  relatedConcepts: string[];
  simulationId: SimulationId;
  accuracyNote: string;
}

export interface ScienceDomain {
  id: 'physics' | 'chemistry' | 'biology' | 'astronomy';
  code: string;
  title: string;
  subtitle: string;
  overview: string;
  topics: { name: string; summary: string; equation?: string }[];
  constants: { label: string; value: string }[];
}

export interface TechPillar {
  id: string;
  code: string;
  title: string;
  horizon: string;
  summary: string;
  breakthroughs: string[];
  challenges: string;
  keyMetricLabel: string;
  keyMetricValue: string;
}

export interface ResearchBrief {
  id: string;
  code: string;
  department: string;
  title: string;
  status: 'Active Study' | 'Simulation Model' | 'Reference Archive';
  abstract: string;
  methodology: string;
  keyFinding: string;
}

export interface LibraryEntry {
  id: string;
  code: string;
  category: 'Mechanics' | 'Thermodynamics' | 'Electromagnetism' | 'Propulsion' | 'Control' | 'Quantum';
  title: string;
  equation: string;
  variables: string;
  application: string;
}

export interface DiscoveryEntry {
  year: string;
  domain: string;
  title: string;
  summary: string;
  impact: string;
}

export interface ExperimentCard {
  id: string;
  code: string;
  title: string;
  simulationId: SimulationId;
  duration: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Advanced';
  hypothesis: string;
  takeaway: string;
}
