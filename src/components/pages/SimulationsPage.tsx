import React, { useState, useEffect } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { SimulationId } from '../../types/aetheron';
import {
  DEFAULT_SIM_PARAMS,
  SimulationEngine,
  type SimParams,
} from '../simulations/SimulationEngine';
import { useNavigation } from '../../context/NavigationContext';

interface SimMeta {
  id: SimulationId;
  code: string;
  title: string;
  category: string;
  formula: string;
  description: string;
  simplification: string;
}

export const SIMULATIONS_META: SimMeta[] = [
  {
    id: 'orbital',
    code: 'SIM-01',
    title: 'Orbital Mechanics & Gravity',
    category: 'Astrodynamics',
    formula: 'a = −μ r / |r|³   ·   E = ½v² − μ/r',
    description: '2D Velocity Verlet numerical integration illustrating closed elliptical orbits vs unbounded escape trajectories.',
    simplification: 'Point-mass two-body planar gravity (no J2 oblateness or atmospheric drag).',
  },
  {
    id: 'gears',
    code: 'SIM-02',
    title: 'Gear Transmission',
    category: 'Mechanical',
    formula: 'i = Z₂ / Z₁   ·   τ₂ = η · i · τ₁',
    description: 'Animated conjugate gear mesh calculating output speed and torque multiplication from tooth counts.',
    simplification: 'Assumes constant 96% stage efficiency; visual teeth approximate involute profiles.',
  },
  {
    id: 'motor',
    code: 'SIM-03',
    title: 'Electric Motor Operation',
    category: 'Electrical',
    formula: 'n_s = 120f / P   ·   τ ∝ B·I·sin(δ)',
    description: 'Synchronized 3-phase stator field wave driving a permanent-magnet rotor with variable load angle δ.',
    simplification: 'Steady-state 4-pole synchronous model neglecting magnetic saturation and inverter harmonics.',
  },
  {
    id: 'fluid',
    code: 'SIM-04',
    title: 'Bernoulli Venturi Flow',
    category: 'Fluid Mechanics',
    formula: 'A₁v₁ = A₂v₂   ·   P + ½ρv² = const',
    description: 'Streamline velocity acceleration and static pressure drop inside a converging-diverging duct.',
    simplification: 'Steady, inviscid, incompressible air (ρ = 1.225 kg/m³); no boundary-layer separation.',
  },
  {
    id: 'projectile',
    code: 'SIM-05',
    title: 'Projectile Motion',
    category: 'Kinematics',
    formula: 'F_d = −½ ρ C_d A |v| v',
    description: 'Side-by-side comparison of exact vacuum parabola against numerical quadratic air resistance.',
    simplification: 'Flat ground, constant gravitational acceleration g = 9.81 m/s², zero crosswind.',
  },
  {
    id: 'waves',
    code: 'SIM-06',
    title: 'Wave Superposition',
    category: 'Acoustics / Optics',
    formula: 'y(x,t) = A sin(kx − ω₁t) + A sin(kx + ω₂t)',
    description: 'Live interference sum of counter-propagating harmonic waves forming nodes and antinodes.',
    simplification: 'Linear non-dispersive 1D medium with equal component amplitudes.',
  },
  {
    id: 'circuit',
    code: 'SIM-07',
    title: 'RC Transient Circuit',
    category: 'Electronics',
    formula: 'V_c(t) = V_s (1 − e^(−t / RC))',
    description: 'First-order step response plotting capacitor voltage rise and current decay across time constant τ.',
    simplification: 'Ideal lumped resistance and capacitance with negligible lead inductance.',
  },
  {
    id: 'robotics',
    code: 'SIM-08',
    title: '2-DOF Robotic Arm IK',
    category: 'Robotics',
    formula: 'cos θ₂ = (x² + y² − L₁² − L₂²) / (2L₁L₂)',
    description: 'Drag directly inside the workspace to solve exact analytical inverse kinematics and Jacobian determinant.',
    simplification: 'Planar rigid links with unit lengths L₁=1.0, L₂=0.85; ignores joint dynamics.',
  },
  {
    id: 'harmonic',
    code: 'SIM-09',
    title: 'Damped Harmonic Oscillator',
    category: 'Dynamics',
    formula: 'mẍ + cẋ + kx = 0   ·   ζ = c / (2√mk)',
    description: 'Analytical displacement response across underdamped, critically damped, and overdamped regimes.',
    simplification: 'Linear viscous damping and constant Hookean spring stiffness.',
  },
  {
    id: 'rocket',
    code: 'SIM-10',
    title: 'Rocket Equation (Δv)',
    category: 'Propulsion',
    formula: 'Δv = I_sp · g₀ · ln(m₀ / m_f)',
    description: 'Interactive single-stage velocity budget plotting logarithmic mass-ratio diminishing returns.',
    simplification: 'Ideal vacuum Δv; omits gravity drag (~1.5 km/s) and aerodynamic losses.',
  },
];

const SliderRow: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step, unit = '', onChange }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-[12px]">
      <span className="text-[#B8C2BF]">{label}</span>
      <span className="font-mono text-[#16C784]">
        {value.toFixed(step < 0.01 ? 3 : step < 1 ? 2 : 0)}
        {unit}
      </span>
    </div>
    <input
      type="range"
      className="ae-slider"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
  </div>
);

export const SimulationsPage: React.FC = () => {
  const { route, navigate } = useNavigation();
  const initial = (SIMULATIONS_META.find((s) => s.id === route.param)?.id ?? 'orbital') as SimulationId;
  const [simId, setSimId] = useState<SimulationId>(initial);
  const [params, setParams] = useState<SimParams>(DEFAULT_SIM_PARAMS);
  const [playing, setPlaying] = useState(true);
  const [resetToken, setResetToken] = useState(0);

  useEffect(() => {
    if (route.param && SIMULATIONS_META.some((s) => s.id === route.param)) {
      setSimId(route.param as SimulationId);
    }
  }, [route.param]);

  const meta = SIMULATIONS_META.find((s) => s.id === simId) ?? SIMULATIONS_META[0];
  const update = <K extends keyof SimParams>(key: K, val: SimParams[K]) => {
    setParams((prev) => ({ ...prev, [key]: val }));
  };

  // Compute live engineering readouts
  const readouts: Array<{ label: string; value: string }> = (() => {
    switch (simId) {
      case 'orbital': {
        const specE = 0.5 * params.vFactor * params.vFactor - 1;
        return [
          { label: 'Specific Energy (ε)', value: specE.toFixed(3) },
          { label: 'Trajectory Class', value: specE >= 0 ? 'Escape / Hyperbolic' : 'Bound Ellipse' },
          { label: 'Escape Threshold', value: 'v₀ / v_c = 1.414' },
        ];
      }
      case 'gears': {
        const ratio = params.z2 / params.z1;
        return [
          { label: 'Gear Ratio (Z₂/Z₁)', value: `${ratio.toFixed(2)} : 1` },
          { label: 'Output Speed', value: `${(params.inputRpm / ratio).toFixed(1)} RPM` },
          { label: 'Torque Gain (96% η)', value: `${(ratio * 0.96).toFixed(2)}×` },
        ];
      }
      case 'motor': {
        const syncRpm = (120 * params.freqHz) / 4;
        const omega = (syncRpm * Math.PI) / 30;
        return [
          { label: '4-Pole Sync Speed', value: `${syncRpm.toFixed(0)} RPM` },
          { label: 'Mech Power (P=τω)', value: `${((params.loadTorque * omega) / 1000).toFixed(2)} kW` },
          { label: 'Load Angle (δ)', value: `${((Math.min(0.95, params.loadTorque / 90) * 180) / Math.PI).toFixed(1)}°` },
        ];
      }
      case 'fluid': {
        const v2 = params.inletV / (params.throatRatio * params.throatRatio);
        const dp = 0.5 * 1.225 * (v2 * v2 - params.inletV * params.inletV);
        return [
          { label: 'Throat Velocity (v₂)', value: `${v2.toFixed(1)} m/s` },
          { label: 'Static ΔP (Air)', value: `−${(dp / 1000).toFixed(2)} kPa` },
          { label: 'Area Ratio', value: `${(1 / (params.throatRatio * params.throatRatio)).toFixed(2)}×` },
        ];
      }
      case 'projectile': {
        const rad = (params.launchDeg * Math.PI) / 180;
        const rangeVac = (params.launchV * params.launchV * Math.sin(2 * rad)) / 9.81;
        const apexVac = Math.pow(params.launchV * Math.sin(rad), 2) / (2 * 9.81);
        return [
          { label: 'Vacuum Range', value: `${rangeVac.toFixed(1)} m` },
          { label: 'Vacuum Apex', value: `${apexVac.toFixed(1)} m` },
          { label: 'Flight Time (Vac)', value: `${((2 * params.launchV * Math.sin(rad)) / 9.81).toFixed(2)} s` },
        ];
      }
      case 'waves':
        return [
          { label: 'Spatial Freq k₁', value: `${params.waveF1.toFixed(1)} cycles` },
          { label: 'Spatial Freq k₂', value: `${params.waveF2.toFixed(1)} cycles` },
          { label: 'Pattern Type', value: Math.abs(params.waveF1 - params.waveF2) < 0.05 ? 'Standing Wave' : 'Beating Superposition' },
        ];
      case 'circuit': {
        const tauMs = params.resOhm * (params.capUf * 1e-6) * 1000;
        return [
          { label: 'Time Constant (τ=RC)', value: `${tauMs.toFixed(0)} ms` },
          { label: '99% Charged (≈5τ)', value: `${(tauMs * 5).toFixed(0)} ms` },
          { label: 'Initial Current (5V)', value: `${(5000 / params.resOhm).toFixed(2)} mA` },
        ];
      }
      case 'robotics': {
        const L1 = 1.0, L2 = 0.85;
        const r = Math.min(L1 + L2 - 0.03, Math.max(0.19, Math.hypot(params.targetX, params.targetY)));
        const cosT2 = Math.max(-1, Math.min(1, (r * r - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
        const t2 = Math.acos(cosT2);
        const detJ = L1 * L2 * Math.sin(t2);
        return [
          { label: 'Elbow Angle (θ₂)', value: `${((t2 * 180) / Math.PI).toFixed(1)}°` },
          { label: 'Jacobian det(J)', value: detJ.toFixed(3) },
          { label: 'Reach Status', value: Math.abs(detJ) < 0.16 ? 'Near Singularity' : 'Well-Conditioned' },
        ];
      }
      case 'harmonic': {
        const regime = params.zeta < 0.98 ? 'Underdamped' : params.zeta > 1.02 ? 'Overdamped' : 'Critically Damped';
        return [
          { label: 'Damping Ratio (ζ)', value: params.zeta.toFixed(2) },
          { label: 'Natural Freq (ω₀)', value: `${params.omega0.toFixed(1)} rad/s` },
          { label: 'Response Regime', value: regime },
        ];
      }
      case 'rocket': {
        const dv = (params.isp * 9.80665 * Math.log(params.massRatio)) / 1000;
        const propFrac = (1 - 1 / params.massRatio) * 100;
        return [
          { label: 'Ideal Δv', value: `${dv.toFixed(2)} km/s` },
          { label: 'Propellant Fraction', value: `${propFrac.toFixed(1)}%` },
          { label: 'Orbit Feasibility', value: dv >= 9.3 ? 'Exceeds LEO Budget' : 'Suborbital / Upper' },
        ];
      }
    }
  })();

  return (
    <div className="pt-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
      <div className="mb-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#16C784] mb-2">
          Interactive Simulation Laboratory // 10 Live Models
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#E8EEEC]">
          Physics &amp; Systems Sandbox
        </h1>
        <p className="mt-3 text-[15px] text-[#87938E] max-w-2xl">
          Adjust physical parameters in real time across ten analytical and numerical engineering
          models. Every simulation declares its mathematical basis and simplifying assumptions.
        </p>
      </div>

      {/* Selector rail */}
      <div className="flex flex-wrap gap-2 mb-6">
        {SIMULATIONS_META.map((s) => {
          const active = s.id === simId;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSimId(s.id);
                navigate(`/simulations/${s.id}`);
              }}
              className={`px-3 py-2 text-[12px] font-medium border rounded-sm transition-colors ${
                active
                  ? 'bg-[#10251E] border-[#16C784] text-[#E8EEEC]'
                  : 'bg-[#0D1211] border-[#B8C2BF]/12 text-[#87938E] hover:border-[#B8C2BF]/35 hover:text-[#E8EEEC]'
              }`}
            >
              <span className="font-mono text-[10px] text-[#16C784] mr-1.5">{s.code}</span>
              {s.title}
            </button>
          );
        })}
      </div>

      {/* Main lab workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: live canvas + readouts */}
        <div className="lg:col-span-8 space-y-4">
          <div className="ae-card rounded-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-[#B8C2BF]/10 flex flex-wrap items-center justify-between gap-2 bg-[#0D1211]">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#16C784]">
                  {meta.code} · {meta.category}
                </div>
                <h2 className="font-display text-lg font-medium text-[#E8EEEC]">{meta.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying((v) => !v)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono uppercase border border-[#B8C2BF]/18 bg-[#121A17] hover:border-[#16C784] text-[#E8EEEC] rounded-sm"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setParams(DEFAULT_SIM_PARAMS);
                    setResetToken((v) => v + 1);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono uppercase border border-[#B8C2BF]/18 bg-[#121A17] hover:border-[#16C784] text-[#B8C2BF] rounded-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <SimulationEngine
              simId={simId}
              params={params}
              playing={playing}
              resetToken={resetToken}
              onTargetChange={(x, y) => setParams((prev) => ({ ...prev, targetX: x, targetY: y }))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#B8C2BF]/10 border-t border-[#B8C2BF]/10 bg-[#0D1211]">
              {readouts.map((r) => (
                <div key={r.label} className="px-4 py-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#87938E]">
                    {r.label}
                  </div>
                  <div className="font-mono text-[16px] text-[#E8EEEC] mt-0.5">{r.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Mathematical basis & model scope */}
          <div className="ae-card rounded-sm p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#16C784] mb-1.5">
                Governing Equation
              </div>
              <div className="font-mono text-[14px] text-[#E8EEEC] bg-[#080B0C] border border-[#B8C2BF]/12 px-3 py-2 rounded-sm">
                {meta.formula}
              </div>
              <p className="mt-2.5 text-[13px] leading-relaxed text-[#87938E]">
                {meta.description}
              </p>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#42C9E8] mb-1.5">
                Educational Model Assumptions
              </div>
              <p className="text-[13px] leading-relaxed text-[#B8C2BF]">{meta.simplification}</p>
            </div>
          </div>
        </div>

        {/* Right: parameter panel */}
        <aside className="lg:col-span-4 ae-card rounded-sm p-5 space-y-5">
          <div className="border-b border-[#B8C2BF]/10 pb-3">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#16C784]">
              Control Parameters
            </div>
            <p className="text-[12px] text-[#87938E] mt-1">
              Changes propagate immediately into the numerical solver.
            </p>
          </div>

          {simId === 'orbital' && (
            <SliderRow
              label="Initial Velocity Ratio (v / v_c)"
              value={params.vFactor}
              min={0.7}
              max={1.6}
              step={0.02}
              unit="×"
              onChange={(v) => {
                update('vFactor', v);
                setResetToken((n) => n + 1);
              }}
            />
          )}

          {simId === 'gears' && (
            <div className="space-y-4">
              <SliderRow label="Driver Teeth (Z₁)" value={params.z1} min={8} max={24} step={1} onChange={(v) => update('z1', v)} />
              <SliderRow label="Driven Teeth (Z₂)" value={params.z2} min={16} max={48} step={1} onChange={(v) => update('z2', v)} />
              <SliderRow label="Input Speed" value={params.inputRpm} min={30} max={360} step={10} unit=" RPM" onChange={(v) => update('inputRpm', v)} />
            </div>
          )}

          {simId === 'motor' && (
            <div className="space-y-4">
              <SliderRow label="Supply Frequency (f)" value={params.freqHz} min={15} max={180} step={5} unit=" Hz" onChange={(v) => update('freqHz', v)} />
              <SliderRow label="Shaft Load Torque" value={params.loadTorque} min={5} max={85} step={1} unit=" N·m" onChange={(v) => update('loadTorque', v)} />
            </div>
          )}

          {simId === 'fluid' && (
            <div className="space-y-4">
              <SliderRow label="Inlet Velocity (v₁)" value={params.inletV} min={2} max={25} step={0.5} unit=" m/s" onChange={(v) => update('inletV', v)} />
              <SliderRow label="Throat Width Ratio" value={params.throatRatio} min={0.38} max={0.88} step={0.02} onChange={(v) => update('throatRatio', v)} />
            </div>
          )}

          {simId === 'projectile' && (
            <div className="space-y-4">
              <SliderRow label="Launch Angle" value={params.launchDeg} min={15} max={75} step={1} unit="°" onChange={(v) => update('launchDeg', v)} />
              <SliderRow label="Muzzle Speed" value={params.launchV} min={20} max={85} step={1} unit=" m/s" onChange={(v) => update('launchV', v)} />
              <SliderRow label="Drag Factor (k)" value={params.dragC} min={0} max={0.025} step={0.001} onChange={(v) => update('dragC', v)} />
            </div>
          )}

          {simId === 'waves' && (
            <div className="space-y-4">
              <SliderRow label="Wave 1 Frequency" value={params.waveF1} min={0.5} max={5} step={0.1} onChange={(v) => update('waveF1', v)} />
              <SliderRow label="Wave 2 Frequency" value={params.waveF2} min={0.5} max={5} step={0.1} onChange={(v) => update('waveF2', v)} />
            </div>
          )}

          {simId === 'circuit' && (
            <div className="space-y-4">
              <SliderRow label="Resistance (R)" value={params.resOhm} min={200} max={5000} step={100} unit=" Ω" onChange={(v) => update('resOhm', v)} />
              <SliderRow label="Capacitance (C)" value={params.capUf} min={100} max={1000} step={10} unit=" µF" onChange={(v) => update('capUf', v)} />
            </div>
          )}

          {simId === 'robotics' && (
            <div className="space-y-4">
              <SliderRow label="Target X" value={params.targetX} min={-1.6} max={1.6} step={0.05} unit=" m" onChange={(v) => update('targetX', v)} />
              <SliderRow label="Target Y" value={params.targetY} min={-0.8} max={1.6} step={0.05} unit=" m" onChange={(v) => update('targetY', v)} />
              <p className="text-[12px] text-[#87938E]">
                Tip: You can also click and drag directly inside the dark workspace canvas.
              </p>
            </div>
          )}

          {simId === 'harmonic' && (
            <div className="space-y-4">
              <SliderRow label="Damping Ratio (ζ)" value={params.zeta} min={0.05} max={1.8} step={0.05} onChange={(v) => update('zeta', v)} />
              <SliderRow label="Natural Freq (ω₀)" value={params.omega0} min={1.5} max={8.0} step={0.25} unit=" rad/s" onChange={(v) => update('omega0', v)} />
            </div>
          )}

          {simId === 'rocket' && (
            <div className="space-y-4">
              <SliderRow label="Specific Impulse (I_sp)" value={params.isp} min={240} max={465} step={5} unit=" s" onChange={(v) => update('isp', v)} />
              <SliderRow label="Mass Ratio (m₀ / m_f)" value={params.massRatio} min={2} max={18} step={0.5} unit=":1" onChange={(v) => update('massRatio', v)} />
            </div>
          )}

          <div className="pt-4 border-t border-[#B8C2BF]/10 space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#87938E]">
              Quick Switch
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {SIMULATIONS_META.slice(0, 6).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => navigate(`/simulations/${s.id}`)}
                  className="text-left px-2.5 py-1.5 text-[11px] bg-[#080B0C] border border-[#B8C2BF]/10 hover:border-[#16C784]/45 text-[#B8C2BF] rounded-sm truncate"
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
