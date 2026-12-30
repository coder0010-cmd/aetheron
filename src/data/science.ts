import type {
  DiscoveryEntry,
  ExperimentCard,
  LibraryEntry,
  ResearchBrief,
  ScienceDomain,
  TechPillar,
} from '../types/aetheron';

export const SCIENCE_DOMAINS: ScienceDomain[] = [
  {
    id: 'physics',
    code: 'SCI-P01',
    title: 'Physics',
    subtitle: 'Quantum structure, spacetime geometry, fields, and conservation laws.',
    overview:
      'From Newton’s laws governing orbital trajectories to Maxwell’s unified field equations and the Schrödinger wave function, physics provides the invariant mathematical substrate underneath every engineering discipline.',
    topics: [
      { name: 'Quantum Mechanics', summary: 'Discrete energy eigenstates, wave-particle duality, superposition, and tunneling probabilities.', equation: 'iℏ ∂ψ/∂t = Ĥψ' },
      { name: 'Special & General Relativity', summary: 'Spacetime curvature couples energy-momentum to geodesic motion and time dilation.', equation: 'E² = (pc)² + (mc²)²' },
      { name: 'Electromagnetism', summary: 'Coupled electric and magnetic fields propagate transversely at speed c in vacuum.', equation: '∇ × E = −∂B/∂t' },
      { name: 'Optics & Photonics', summary: 'Wave interference, diffraction limits, refraction, and coherent stimulated emission.', equation: 'n₁ sin θ₁ = n₂ sin θ₂' },
      { name: 'Classical & Nuclear Physics', summary: 'Lagrangian action principles, binding energy per nucleon, fission, and fusion.', equation: 'ΔE = Δm · c²' },
    ],
    constants: [
      { label: 'Speed of Light (c)', value: '299,792,458 m/s' },
      { label: 'Planck Constant (h)', value: '6.626 × 10⁻³⁴ J·s' },
      { label: 'Elementary Charge (e)', value: '1.602 × 10⁻¹⁹ C' },
    ],
  },
  {
    id: 'chemistry',
    code: 'SCI-C02',
    title: 'Chemistry',
    subtitle: 'Electronic bonding, molecular architecture, catalysis, and reaction kinetics.',
    overview:
      'Chemistry translates quantum orbital shapes into tangible material behavior — determining why superalloys resist creep at 1,100 °C, how solid-state electrolytes conduct lithium ions, and how enzymes accelerate catalysis.',
    topics: [
      { name: 'Molecular Geometry', summary: 'VSEPR repulsion and orbital hybridization determine bond angles and polarity.' },
      { name: 'Chemical Bonding', summary: 'Covalent electron sharing, ionic lattices, metallic electron seas, and van der Waals forces.' },
      { name: 'Thermochemistry & Equilibrium', summary: 'Gibbs free energy governs spontaneity at constant temperature and pressure.', equation: 'ΔG = ΔH − TΔS' },
      { name: 'Reaction Kinetics', summary: 'Activation energy barriers dictate rate sensitivity exponentially with temperature.', equation: 'k = A · e^(−E_a / RT)' },
      { name: 'Electrochemistry', summary: 'Redox half-cells convert chemical potential directly into electrical potential difference.' },
    ],
    constants: [
      { label: 'Avogadro Constant (N_A)', value: '6.022 × 10²³ mol⁻¹' },
      { label: 'Gas Constant (R)', value: '8.314 J/(mol·K)' },
      { label: 'Faraday Constant (F)', value: '96,485 C/mol' },
    ],
  },
  {
    id: 'biology',
    code: 'SCI-B03',
    title: 'Biology',
    subtitle: 'Cellular machines, genetic information coding, and systemic physiology.',
    overview:
      'Living systems operate as exquisite nano-scale soft robotics — synthesizing ATP via rotary proton turbines, replicating base-paired DNA with proofreading polymerases, and maintaining thermal and electrical homeostasis.',
    topics: [
      { name: 'DNA & Molecular Genetics', summary: 'Antiparallel double helix pairing Adenine–Thymine and Guanine–Cytosine stores hereditary code.' },
      { name: 'Cellular Bioenergetics', summary: 'Mitochondrial ATP synthase couples electrochemical proton gradients to mechanical rotation.' },
      { name: 'Human Systems Physiology', summary: 'Cardiovascular pressure dynamics, neural action potentials, and pulmonary gas diffusion.' },
      { name: 'Protein Folding', summary: 'Amino acid sequences fold into 3D catalytic conformations governed by hydrophobic collapse.' },
      { name: 'Synthetic Bioengineering', summary: 'Engineered genetic logic gates enable targeted therapeutics and biosynthetic materials.' },
    ],
    constants: [
      { label: 'Human Nuclear Genome', value: '≈ 3.2 billion bp' },
      { label: 'Resting Membrane Potential', value: '≈ −70 mV' },
      { label: 'Base Pair Pitch (B-DNA)', value: '3.4 nm / turn (10.5 bp)' },
    ],
  },
  {
    id: 'astronomy',
    code: 'SCI-A04',
    title: 'Astronomy & Space',
    subtitle: 'Celestial mechanics, stellar evolution, relativistic compact objects, and cosmology.',
    overview:
      'Observational astrophysics tests fundamental physics across extreme density, gravity, and time scales — from Keplerian planetary orbits inside our solar system to gravitational waves radiating from merging black holes.',
    topics: [
      { name: 'Solar System Dynamics', summary: 'Elliptical Keplerian orbits balance gravitational attraction against tangential inertia.', equation: 'v = √(GM(2/r − 1/a))' },
      { name: 'Stellar Fusion Cycles', summary: 'Main-sequence stars fuse hydrogen into helium via proton-proton chains or CNO cycles.' },
      { name: 'Galaxies & Dark Matter', summary: 'Flat galactic rotation curves imply extensive non-luminous gravitational halos.' },
      { name: 'Black Holes & Event Horizons', summary: 'Compact masses collapse within their Schwarzschild radius where escape speed equals c.', equation: 'r_s = 2GM / c²' },
      { name: 'Space Exploration Systems', summary: 'Deep-space probes combine Hohmann transfer trajectories, gravity assists, and RTG power.' },
    ],
    constants: [
      { label: 'Gravitational Constant (G)', value: '6.674 × 10⁻¹¹ m³/(kg·s²)' },
      { label: 'Astronomical Unit (AU)', value: '1.496 × 10¹¹ m' },
      { label: 'Solar Mass (M_☉)', value: '1.989 × 10³⁰ kg' },
    ],
  },
];

export const TECH_PILLARS: TechPillar[] = [
  {
    id: 'quantum-computing',
    code: 'TECH-01',
    title: 'Quantum Computing',
    horizon: 'Active Lab → Fault-Tolerant',
    summary:
      'Harnesses coherent superposition and entanglement across superconducting transmon, trapped-ion, or photonic qubits to accelerate select linear-algebra and molecular simulation problems.',
    breakthroughs: [
      'Surface-code error suppression demonstrating logical error rates dropping below physical qubits in controlled benchmarks.',
      'Modular cryogenic interconnects scaling dilution refrigerators beyond single-chip wiring limits.',
    ],
    challenges: 'Decoherence, cryogenic heat load at ~15 mK, and steep physical-to-logical qubit overhead.',
    keyMetricLabel: 'Operating Stage',
    keyMetricValue: '10–20 mK (Superconducting)',
  },
  {
    id: 'nuclear-fusion',
    code: 'TECH-02',
    title: 'Nuclear Fusion',
    horizon: 'Experimental Q > 1 → Grid Pilot',
    summary:
      'Confines deuterium–tritium plasma via superconducting toroidal magnets (tokamaks/stellarators) or inertial laser compression to fuse light nuclei with vast energy release per kilogram.',
    breakthroughs: [
      'High-temperature superconducting (HTS) REBCO magnets enabling stronger magnetic fields inside compact tokamaks.',
      'Target-gain ignition achieved transiently via indirect-drive inertial confinement.',
    ],
    challenges: 'Sustaining plasma stability, neutron-resistant divertor materials, and closed-loop tritium breeding.',
    keyMetricLabel: 'Peak Reactivity Temp (D–T)',
    keyMetricValue: '≈ 150 million K (~15 keV)',
  },
  {
    id: 'nanotechnology',
    code: 'TECH-03',
    title: 'Nanotechnology',
    horizon: 'Production & Frontier',
    summary:
      'Engineers matter at the 1–100 nm scale where surface-to-volume ratios dominate reactivity, quantum confinement tunes bandgaps, and mechanical strength approaches theoretical lattice limits.',
    breakthroughs: [
      'Atomic layer deposition (ALD) constructing single-atom-thick dielectric barriers inside modern CMOS transistors.',
      'Engineered lipid and polymeric nanoparticles enabling targeted cellular delivery.',
    ],
    challenges: 'Yield consistency, defect sensitivity at scale, and lifecycle environmental characterization.',
    keyMetricLabel: 'Scale Regime',
    keyMetricValue: '1 – 100 nm',
  },
  {
    id: 'superconductors',
    code: 'TECH-04',
    title: 'Superconductors',
    horizon: 'Cryogenic Deployment',
    summary:
      'Materials exhibiting strictly zero DC electrical resistance and magnetic flux expulsion (Meissner effect) below critical temperature T_c, enabling lossless high-field coils and MRI/fusion magnets.',
    breakthroughs: [
      'HTS coated-conductor tapes operating reliably at 20–77 K instead of liquid helium 4.2 K.',
      'Ultra-sensitive SQUID magnetometers detecting femtotesla biological magnetic fields.',
    ],
    challenges: 'Brittle ceramic crystal grain boundaries and cost of continuous cryogenic cooling.',
    keyMetricLabel: 'NbTi / YBCO T_c',
    keyMetricValue: '9.2 K / ≈ 92 K',
  },
  {
    id: 'advanced-materials',
    code: 'TECH-05',
    title: 'Advanced Materials',
    horizon: 'Aerospace & Energy Critical',
    summary:
      'Designs single-crystal nickel superalloys, ceramic matrix composites (CMCs), metamaterials, and high-entropy alloys tailored simultaneously for extreme heat, mass reduction, and fatigue life.',
    breakthroughs: [
      'SiC/SiC ceramic matrix composites saving mass and reducing cooling air demand inside turbine hot sections.',
      'Additive-manufactured lattice structures optimizing stiffness-to-weight topology organically.',
    ],
    challenges: 'Non-destructive flaw inspection inside complex internal lattices and certification repeatability.',
    keyMetricLabel: 'Single-Crystal Advantage',
    keyMetricValue: 'Eliminates grain-boundary creep',
  },
];

export const RESEARCH_BRIEFS: ResearchBrief[] = [
  {
    id: 'rb-01',
    code: 'RES-101',
    department: 'Aerospace Propulsion',
    title: 'Ultra-High Bypass Ratio Trade Study',
    status: 'Simulation Model',
    abstract: 'Evaluates how raising bypass ratio from 6:1 to 14:1 impacts fan diameter drag, core thermal efficiency, and ideal propulsive efficiency at subsonic cruise.',
    methodology: 'One-dimensional ideal cycle balance paired with simplified nacelle wetted-area drag penalty terms.',
    keyFinding: 'Propulsive gains plateau once nacelle drag and structural pylon weight offset exhaust velocity reduction.',
  },
  {
    id: 'rb-02',
    code: 'RES-102',
    department: 'Robotics & Control',
    title: 'Singularity-Robust Damped Least-Squares IK',
    status: 'Active Study',
    abstract: 'Compares analytical inverse kinematics against damped Jacobian pseudo-inverses near full-extension manipulator boundaries.',
    methodology: 'Planar 2-DOF test bench measuring end-effector tracking error and peak joint velocity spikes.',
    keyFinding: 'Adding a modest damping factor λ prevents unbounded joint rates at the expense of millimeter-scale path lag.',
  },
  {
    id: 'rb-03',
    code: 'RES-103',
    department: 'Energy & Fusion',
    title: 'Lawson Triple Product Sensitivity in D–T Plasmas',
    status: 'Reference Archive',
    abstract: 'Charts required confinement n·T·τ_E across temperatures from 5 keV to 50 keV against bremsstrahlung radiation losses.',
    methodology: 'Empirical Bosch-Hale reactivity approximation compared against classic thermal conduction scaling.',
    keyFinding: 'Minimum required triple product for D–T ignition occurs near 13–15 keV (~150 million K).',
  },
  {
    id: 'rb-04',
    code: 'RES-104',
    department: 'Mechanical Dynamics',
    title: 'Critical Damping Thresholds for Structural Isolation',
    status: 'Simulation Model',
    abstract: 'Quantifies settling time and peak overshoot across damping ratios ζ ∈ [0.1, 2.0] subjected to step and harmonic base excitation.',
    methodology: 'Second-order linear ODE integration comparing phase portraits and energy dissipation envelopes.',
    keyFinding: 'Critically damped systems (ζ = 1.0) achieve fastest monotonic equilibrium without oscillatory overshoot.',
  },
];

export const LIBRARY_ENTRIES: LibraryEntry[] = [
  { id: 'lib-1', code: 'EQ-01', category: 'Mechanics', title: 'Newton’s Second Law (Constant Mass)', equation: 'F = m · a', variables: 'F: net force (N), m: mass (kg), a: acceleration (m/s²)', application: 'Rigid-body dynamics & structural load cases' },
  { id: 'lib-2', code: 'EQ-02', category: 'Mechanics', title: 'Damped Harmonic Oscillator', equation: 'mẍ + cẋ + kx = 0', variables: 'm: mass, c: damping, k: stiffness, ζ = c / (2√mk)', application: 'Suspensions, bridge sway, MEMS resonators' },
  { id: 'lib-3', code: 'EQ-03', category: 'Thermodynamics', title: 'Ideal Brayton Cycle Efficiency', equation: 'η = 1 − r_p^((1−γ)/γ)', variables: 'r_p: pressure ratio, γ = c_p / c_v ≈ 1.4', application: 'Gas turbines & jet propulsion cores' },
  { id: 'lib-4', code: 'EQ-04', category: 'Thermodynamics', title: 'First Law (Closed System)', equation: 'ΔU = Q − W', variables: 'ΔU: internal energy change, Q: heat added, W: work done', application: 'Engine cylinders, heat exchangers, vessels' },
  { id: 'lib-5', code: 'EQ-05', category: 'Propulsion', title: 'Tsiolkovsky Rocket Equation', equation: 'Δv = I_sp · g₀ · ln(m₀ / m_f)', variables: 'I_sp: specific impulse (s), g₀ = 9.80665 m/s²', application: 'Launch vehicle staging & orbital transfers' },
  { id: 'lib-6', code: 'EQ-06', category: 'Propulsion', title: 'Incompressible Bernoulli Equation', equation: 'P + ½ρv² + ρgh = const', variables: 'P: static pressure, ρ: density, v: flow speed', application: 'Venturi tubes, airfoils (low Mach), ducts' },
  { id: 'lib-7', code: 'EQ-07', category: 'Electromagnetism', title: 'Faraday’s Law of Induction', equation: 'ε = −N · dΦ_B / dt', variables: 'ε: induced EMF (V), N: turns, Φ_B: magnetic flux (Wb)', application: 'Transformers, generators, back-EMF in motors' },
  { id: 'lib-8', code: 'EQ-08', category: 'Electromagnetism', title: 'CMOS Dynamic Power', equation: 'P_dyn = α · C · V² · f', variables: 'α: activity, C: capacitance, V: supply, f: clock', application: 'CPU/GPU thermal design & voltage scaling' },
  { id: 'lib-9', code: 'EQ-09', category: 'Control', title: 'Continuous PID Controller', equation: 'u(t) = K_p e + K_i ∫e dt + K_d (de/dt)', variables: 'e(t): setpoint error, K_p/K_i/K_d: loop gains', application: 'Robotic joints, flight stabilization, thermal ovens' },
  { id: 'lib-10', code: 'EQ-10', category: 'Quantum', title: 'de Broglie Wavelength', equation: 'λ = h / p', variables: 'h: Planck constant, p = mv: momentum', application: 'Electron microscopy & wave interference' },
];

export const DISCOVERIES: DiscoveryEntry[] = [
  { year: '1687', domain: 'Mechanics & Space', title: 'Universal Gravitation & Laws of Motion', summary: 'Unified terrestrial projectile arcs and celestial planetary orbits under one predictive mathematical framework.', impact: 'Foundation for orbital mechanics and structural statics.' },
  { year: '1865', domain: 'Electromagnetism', title: 'Maxwell’s Unified Field Equations', summary: 'Predicted self-propagating electromagnetic waves traveling at the measured speed of light.', impact: 'Enabled radio, power grids, radar, and optical fiber.' },
  { year: '1903', domain: 'Aerospace', title: 'Controlled Powered Flight', summary: 'Solved three-axis aerodynamic control alongside an aluminum lightweight propulsion system.', impact: 'Opened global aviation and aerodynamic tunnel testing.' },
  { year: '1926', domain: 'Quantum Mechanics', title: 'Wave Equation of Quantum States', summary: 'Formulated how confined quantum particles evolve probabilistically in quantized energy levels.', impact: 'Underpins semiconductors, lasers, and MRI.' },
  { year: '1947', domain: 'Computer Engineering', title: 'Point-Contact Transistor', summary: 'Replaced fragile vacuum tubes with solid-state semiconductor current amplification.', impact: 'Triggered integrated circuits and modern computing.' },
  { year: '1953', domain: 'Biology', title: 'Double-Helix Structure of DNA', summary: 'Revealed complementary base pairing as the physical copying mechanism of biological heredity.', impact: 'Sparked genomics, PCR, and synthetic biology.' },
  { year: '1969', domain: 'Space Engineering', title: 'Crewed Lunar Landing & Return', summary: 'Validated real-time digital guidance, staged cryogenic propulsion, and precision orbital rendezvous.', impact: 'Benchmark in systems reliability engineering.' },
  { year: '2015', domain: 'Astrophysics', title: 'Direct Gravitational-Wave Detection', summary: 'Laser interferometry measured sub-proton spacetime strain from colliding black holes.', impact: 'Opened an entirely new observational window on the cosmos.' },
];

export const EXPERIMENTS: ExperimentCard[] = [
  {
    id: 'exp-1',
    code: 'EXP-01',
    title: 'Orbital Escape Threshold',
    simulationId: 'orbital',
    duration: '3 min',
    difficulty: 'Intermediate',
    hypothesis: 'Raising tangential velocity past √2 × circular speed shifts a closed ellipse into an unbounded hyperbolic escape trajectory.',
    takeaway: 'Bound vs unbound orbits correspond directly to total specific mechanical energy (E < 0 vs E ≥ 0).',
  },
  {
    id: 'exp-2',
    code: 'EXP-02',
    title: 'Quadratic Drag Ballistics',
    simulationId: 'projectile',
    duration: '2 min',
    difficulty: 'Foundational',
    hypothesis: 'Air drag shortens range asymmetrically and lowers the optimal launch angle below the vacuum 45° ideal.',
    takeaway: 'At high speed, quadratic drag dissipates kinetic energy rapidly during the steep initial ascent.',
  },
  {
    id: 'exp-3',
    code: 'EXP-03',
    title: 'Critical Damping Sweet Spot',
    simulationId: 'harmonic',
    duration: '2 min',
    difficulty: 'Intermediate',
    hypothesis: 'Setting damping ratio ζ exactly to 1.0 returns a displaced mass to rest faster than any underdamped or overdamped tuning.',
    takeaway: 'Excess damping resists return velocity; insufficient damping wastes cycles overshooting equilibrium.',
  },
  {
    id: 'exp-4',
    code: 'EXP-04',
    title: 'Constructive Wave Interference',
    simulationId: 'waves',
    duration: '2 min',
    difficulty: 'Foundational',
    hypothesis: 'Two identical counter-propagating waves sum into stationary nodes and antinodes with double peak amplitude.',
    takeaway: 'Superposition governs acoustic resonances, optical cavities, and bridge mode shapes.',
  },
];

export const PERIODIC_SUBSET = [
  { z: 1, sym: 'H', name: 'Hydrogen', mass: '1.008', group: 'Nonmetal', use: 'Cryogenic rocket fuel & fusion isotope precursor' },
  { z: 2, sym: 'He', name: 'Helium', mass: '4.003', group: 'Noble Gas', use: 'Superconducting magnet cryogen & inert purge' },
  { z: 6, sym: 'C', name: 'Carbon', mass: '12.011', group: 'Nonmetal', use: 'CFRP composites, diamond optics, graphene' },
  { z: 7, sym: 'N', name: 'Nitrogen', mass: '14.007', group: 'Nonmetal', use: 'Liquid N₂ cooling & high-pressure accumulators' },
  { z: 8, sym: 'O', name: 'Oxygen', mass: '15.999', group: 'Nonmetal', use: 'Liquid oxidizer (LOX) & biological respiration' },
  { z: 13, sym: 'Al', name: 'Aluminum', mass: '26.982', group: 'Post-Transition', use: 'Lightweight airframes, engine blocks & housings' },
  { z: 14, sym: 'Si', name: 'Silicon', mass: '28.085', group: 'Metalloid', use: 'Monocrystalline wafers, CPUs, SiC CMCs' },
  { z: 22, sym: 'Ti', name: 'Titanium', mass: '47.867', group: 'Transition Metal', use: 'Fan blades, airframe forgings & medical implants' },
  { z: 26, sym: 'Fe', name: 'Iron', mass: '55.845', group: 'Transition Metal', use: 'Structural steels, bearings & silicon-steel cores' },
  { z: 28, sym: 'Ni', name: 'Nickel', mass: '58.693', group: 'Transition Metal', use: 'Inconel & single-crystal turbine superalloys' },
  { z: 29, sym: 'Cu', name: 'Copper', mass: '63.546', group: 'Transition Metal', use: 'Motor windings, TSV interconnects & chamber liners' },
  { z: 74, sym: 'W', name: 'Tungsten', mass: '183.84', group: 'Transition Metal', use: 'Fusion plasma divertors & high-heat electrodes' },
];
