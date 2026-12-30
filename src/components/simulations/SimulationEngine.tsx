import React, { useEffect, useRef } from 'react';
import type { SimulationId } from '../../types/aetheron';

export interface SimParams {
  // orbital
  vFactor: number;
  // gears
  z1: number;
  z2: number;
  inputRpm: number;
  // motor
  freqHz: number;
  loadTorque: number;
  // fluid
  inletV: number;
  throatRatio: number;
  // projectile
  launchDeg: number;
  launchV: number;
  dragC: number;
  // waves
  waveF1: number;
  waveF2: number;
  // circuit
  resOhm: number;
  capUf: number;
  // robotics
  targetX: number;
  targetY: number;
  // harmonic
  zeta: number;
  omega0: number;
  // rocket
  isp: number;
  massRatio: number;
}

export const DEFAULT_SIM_PARAMS: SimParams = {
  vFactor: 1.0,
  z1: 14,
  z2: 32,
  inputRpm: 120,
  freqHz: 60,
  loadTorque: 28,
  inletV: 8,
  throatRatio: 0.55,
  launchDeg: 42,
  launchV: 48,
  dragC: 0.008,
  waveF1: 2.0,
  waveF2: 2.0,
  resOhm: 1000,
  capUf: 470,
  targetX: 1.25,
  targetY: 0.72,
  zeta: 0.25,
  omega0: 4.0,
  isp: 350,
  massRatio: 8.0,
};

interface SimulationEngineProps {
  simId: SimulationId;
  params: SimParams;
  playing: boolean;
  resetToken: number;
  onTargetChange?: (x: number, y: number) => void;
  compact?: boolean;
}

function drawGearShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  teeth: number,
  angle: number,
  stroke: string,
  fill: string
) {
  const outer = radius + 6;
  const inner = radius - 6;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.beginPath();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.45;
    const a3 = a0 + step * 0.7;
    if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
    else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
    ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
    ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
    ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Center bore
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(8, radius * 0.22), 0, Math.PI * 2);
  ctx.fillStyle = '#080B0C';
  ctx.fill();
  ctx.stroke();

  // Index spoke line
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(radius - 10, 0);
  ctx.strokeStyle = '#16C784';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export const SimulationEngine: React.FC<SimulationEngineProps> = ({
  simId,
  params,
  playing,
  resetToken,
  onTargetChange,
  compact = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ params, playing });
  const dragRef = useRef(false);

  useEffect(() => {
    stateRef.current = { params, playing };
  }, [params, playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1 : 1.5);
    let w = 720;
    let h = compact ? 290 : 400;

    const syncSize = () => {
      w = canvas.clientWidth || 720;
      h = canvas.clientHeight || (compact ? 290 : 400);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    // Orbital integrator state (dimensionless GM = 1, r0 = 1)
    let orb = { x: 1, y: 0, vx: 0, vy: params.vFactor };
    let trail: Array<{ x: number; y: number }> = [];
    const resetOrb = () => {
      orb = { x: 1, y: 0, vx: 0, vy: stateRef.current.params.vFactor };
      trail = [{ x: orb.x, y: orb.y }];
    };
    resetOrb();

    let simT = 0;
    let last = performance.now();
    let rafId = 0;

    const clearGrid = () => {
      ctx.fillStyle = '#080B0C';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(184, 194, 191, 0.055)';
      ctx.lineWidth = 1;
      const step = 36;
      for (let x = step; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden || !visible) {
        last = now;
        return;
      }
      const rawDt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const p = stateRef.current.params;
      const dt = stateRef.current.playing ? rawDt : 0;
      simT += dt;

      clearGrid();

      if (simId === 'orbital') {
        const sub = 6;
        const hStep = (dt * 1.45) / sub;
        for (let i = 0; i < sub && hStep > 0; i++) {
          const r2 = orb.x * orb.x + orb.y * orb.y;
          const r = Math.max(0.2, Math.sqrt(r2));
          const ax = -orb.x / (r * r2);
          const ay = -orb.y / (r * r2);
          const vxHalf = orb.vx + ax * hStep * 0.5;
          const vyHalf = orb.vy + ay * hStep * 0.5;
          orb.x += vxHalf * hStep;
          orb.y += vyHalf * hStep;
          const nr2 = orb.x * orb.x + orb.y * orb.y;
          const nr = Math.max(0.2, Math.sqrt(nr2));
          orb.vx = vxHalf - (orb.x / (nr * nr2)) * hStep * 0.5;
          orb.vy = vyHalf - (orb.y / (nr * nr2)) * hStep * 0.5;
        }
        if (dt > 0) {
          trail.push({ x: orb.x, y: orb.y });
          if (trail.length > 260) trail.shift();
          if (Math.hypot(orb.x, orb.y) > 4.2) resetOrb();
        }
        const scale = Math.min(w, h) * 0.2;
        const cx = w * 0.5;
        const cy = h * 0.5;

        // Reference circular orbit
        ctx.strokeStyle = 'rgba(184, 194, 191, 0.16)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Trail
        if (trail.length > 1) {
          ctx.beginPath();
          trail.forEach((pt, idx) => {
            const px = cx + pt.x * scale;
            const py = cy + pt.y * scale;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.strokeStyle = p.vFactor >= Math.SQRT2 ? '#42C9E8' : '#16C784';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Central mass
        const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 38);
        glow.addColorStop(0, 'rgba(22, 199, 132, 0.65)');
        glow.addColorStop(1, 'rgba(22, 199, 132, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E8EEEC';
        ctx.beginPath();
        ctx.arc(cx, cy, 12, 0, Math.PI * 2);
        ctx.fill();

        // Satellite
        const sx = cx + orb.x * scale;
        const sy = cy + orb.y * scale;
        ctx.fillStyle = p.vFactor >= Math.SQRT2 ? '#42C9E8' : '#16C784';
        ctx.beginPath();
        ctx.arc(sx, sy, 6, 0, Math.PI * 2);
        ctx.fill();
        // Velocity vector arrow
        ctx.strokeStyle = '#E8EEEC';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + orb.vx * 26, sy + orb.vy * 26);
        ctx.stroke();
      } else if (simId === 'gears') {
        const mod = Math.min(w, h) / ((p.z1 + p.z2) * 1.45);
        const r1 = Math.max(24, p.z1 * mod * 0.5);
        const r2 = Math.max(38, p.z2 * mod * 0.5);
        const total = r1 + r2;
        const cx1 = w * 0.5 - total * 0.5 + (r2 - r1) * 0.15;
        const cx2 = cx1 + r1 + r2 + 2;
        const cy = h * 0.5;
        const omega1 = (p.inputRpm / 60) * Math.PI * 2 * 0.25;
        const a1 = simT * omega1;
        const a2 = -(a1 * (p.z1 / p.z2)) + Math.PI / p.z2;

        drawGearShape(ctx, cx1, cy, r1, p.z1, a1, '#42C9E8', '#121A17');
        drawGearShape(ctx, cx2, cy, r2, p.z2, a2, '#B8C2BF', '#10251E');

        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#42C9E8';
        ctx.textAlign = 'center';
        ctx.fillText(`DRIVER Z₁=${p.z1}`, cx1, cy + r1 + 26);
        ctx.fillStyle = '#16C784';
        ctx.fillText(`DRIVEN Z₂=${p.z2}`, cx2, cy + r2 + 26);
      } else if (simId === 'motor') {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const R = Math.min(w, h) * 0.34;
        const omega = (p.freqHz / 60) * 2.2;
        const statorAngle = simT * omega;
        const loadRad = Math.min(0.95, p.loadTorque / 90);
        const rotorAngle = statorAngle - loadRad;

        // Stator housing
        ctx.strokeStyle = '#B8C2BF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();

        // 6 stator pole windings
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const phase = Math.cos(statorAngle - a);
          const px = cx + Math.cos(a) * (R - 14);
          const py = cy + Math.sin(a) * (R - 14);
          ctx.fillStyle =
            phase > 0
              ? `rgba(22, 199, 132, ${0.22 + phase * 0.65})`
              : `rgba(66, 201, 232, ${0.22 + -phase * 0.65})`;
          ctx.beginPath();
          ctx.arc(px, py, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(232,238,236,0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Rotating stator B-field arrow
        ctx.strokeStyle = '#42C9E8';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(statorAngle) * (R - 26), cy + Math.sin(statorAngle) * (R - 26));
        ctx.stroke();
        ctx.setLineDash([]);

        // PM Rotor bar
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotorAngle);
        ctx.fillStyle = '#16C784';
        ctx.fillRect(0, -14, R * 0.56, 28);
        ctx.fillStyle = '#42C9E8';
        ctx.fillRect(-R * 0.56, -14, R * 0.56, 28);
        ctx.strokeStyle = '#E8EEEC';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-R * 0.56, -14, R * 1.12, 28);
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#080B0C';
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Load angle arc annotation
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#87938E';
        ctx.fillText(`LOAD ANGLE δ = ${((loadRad * 180) / Math.PI).toFixed(1)}°`, 18, 24);
      } else if (simId === 'fluid') {
        const cy = h * 0.48;
        const padX = 48;
        const usableW = w - padX * 2;
        const h1 = Math.min(82, h * 0.24);
        const h2 = h1 * p.throatRatio;

        const wallHalf = (u: number) => {
          const squeeze = Math.exp(-Math.pow((u - 0.5) / 0.16, 2));
          return h1 - (h1 - h2) * squeeze;
        };

        // Pipe walls
        ctx.fillStyle = 'rgba(16, 37, 30, 0.35)';
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const u = i / 60;
          const x = padX + u * usableW;
          const y = cy - wallHalf(u);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        for (let i = 60; i >= 0; i--) {
          const u = i / 60;
          ctx.lineTo(padX + u * usableW, cy + wallHalf(u));
        }
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#B8C2BF';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const u = i / 60;
          const x = padX + u * usableW;
          if (i === 0) ctx.moveTo(x, cy - wallHalf(u));
          else ctx.lineTo(x, cy - wallHalf(u));
        }
        ctx.stroke();
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const u = i / 60;
          const x = padX + u * usableW;
          if (i === 0) ctx.moveTo(x, cy + wallHalf(u));
          else ctx.lineTo(x, cy + wallHalf(u));
        }
        ctx.stroke();

        // Streamlines + accelerating particles
        for (let lane = -3; lane <= 3; lane++) {
          const frac = lane / 4;
          ctx.strokeStyle = 'rgba(66, 201, 232, 0.25)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let i = 0; i <= 60; i++) {
            const u = i / 60;
            const x = padX + u * usableW;
            const y = cy + frac * wallHalf(u);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Particle
          const speedBoost = 0.08 + p.inletV * 0.014;
          const u = ((simT * speedBoost + (lane + 3) * 0.14) % 1);
          const x = padX + u * usableW;
          const y = cy + frac * wallHalf(u);
          const vLocal = p.inletV * (h1 / wallHalf(u));
          const ratio = Math.min(1, (vLocal - p.inletV) / (p.inletV * 1.4 + 0.1));
          ctx.fillStyle = ratio > 0.45 ? '#16C784' : '#42C9E8';
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Pressure bar profile below pipe
        const barBase = h - 22;
        for (let i = 0; i < 18; i++) {
          const u = i / 17;
          const ratio = h1 / wallHalf(u);
          const dpNorm = Math.max(0.15, 1 - (ratio * ratio - 1) * 0.18);
          const bh = dpNorm * 46;
          const x = padX + u * usableW;
          ctx.fillStyle = dpNorm < 0.55 ? '#16C784' : 'rgba(66, 201, 232, 0.65)';
          ctx.fillRect(x - 4, barBase - bh, 8, bh);
        }
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#87938E';
        ctx.fillText('STATIC PRESSURE PROFILE (BERNOULLI)', padX, h - 76);
      } else if (simId === 'projectile') {
        const g = 9.81;
        const rad = (p.launchDeg * Math.PI) / 180;
        const vx0 = p.launchV * Math.cos(rad);
        const vy0 = p.launchV * Math.sin(rad);

        // Compute vacuum curve
        const vac: Array<{ x: number; y: number }> = [];
        const tMaxVac = (2 * vy0) / g;
        for (let i = 0; i <= 80; i++) {
          const tt = (i / 80) * tMaxVac;
          vac.push({ x: vx0 * tt, y: Math.max(0, vy0 * tt - 0.5 * g * tt * tt) });
        }

        // Compute drag curve (quadratic)
        const dragPts: Array<{ x: number; y: number }> = [{ x: 0, y: 0 }];
        let dx = 0, dy = 0, dvx = vx0, dvy = vy0;
        const dtS = 0.04;
        for (let i = 0; i < 600; i++) {
          const spd = Math.hypot(dvx, dvy);
          const ax = -p.dragC * spd * dvx;
          const ay = -g - p.dragC * spd * dvy;
          dvx += ax * dtS;
          dvy += ay * dtS;
          dx += dvx * dtS;
          dy += dvy * dtS;
          if (dy < 0) break;
          dragPts.push({ x: dx, y: dy });
        }

        const maxX = Math.max(60, vac[vac.length - 1].x * 1.08);
        const maxY = Math.max(30, (vy0 * vy0) / (2 * g) * 1.2);
        const padL = 44, padR = 24, padB = 34, padT = 24;
        const sx = (x: number) => padL + (x / maxX) * (w - padL - padR);
        const sy = (y: number) => h - padB - (y / maxY) * (h - padT - padB);

        // Axes
        ctx.strokeStyle = 'rgba(184,194,191,0.3)';
        ctx.beginPath();
        ctx.moveTo(padL, padT);
        ctx.lineTo(padL, h - padB);
        ctx.lineTo(w - padR, h - padB);
        ctx.stroke();

        // Vacuum dashed curve
        ctx.strokeStyle = 'rgba(184,194,191,0.5)';
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        vac.forEach((pt, i) => (i === 0 ? ctx.moveTo(sx(pt.x), sy(pt.y)) : ctx.lineTo(sx(pt.x), sy(pt.y))));
        ctx.stroke();
        ctx.setLineDash([]);

        // Drag curve
        ctx.strokeStyle = '#16C784';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        dragPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(sx(pt.x), sy(pt.y)) : ctx.lineTo(sx(pt.x), sy(pt.y))));
        ctx.stroke();

        // Animated projectile marker
        const idx = Math.floor(((simT * 0.45) % 1) * (dragPts.length - 1));
        const cur = dragPts[idx];
        ctx.fillStyle = '#42C9E8';
        ctx.beginPath();
        ctx.arc(sx(cur.x), sy(cur.y), 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#B8C2BF';
        ctx.fillText('DASHED: VACUUM', padL + 10, padT + 14);
        ctx.fillStyle = '#16C784';
        ctx.fillText('SOLID: QUADRATIC DRAG', padL + 10, padT + 30);
      } else if (simId === 'waves') {
        const midY = h * 0.5;
        const amp = Math.min(54, h * 0.16);
        const pad = 28;
        const len = w - pad * 2;

        // Wave 1
        ctx.strokeStyle = 'rgba(66, 201, 232, 0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const u = i / 140;
          const y = midY + amp * 0.7 * Math.sin(u * p.waveF1 * Math.PI * 2 - simT * 4.2);
          if (i === 0) ctx.moveTo(pad + u * len, y);
          else ctx.lineTo(pad + u * len, y);
        }
        ctx.stroke();

        // Wave 2 (counter-propagating)
        ctx.strokeStyle = 'rgba(184, 194, 191, 0.4)';
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const u = i / 140;
          const y = midY + amp * 0.7 * Math.sin(u * p.waveF2 * Math.PI * 2 + simT * 4.2);
          if (i === 0) ctx.moveTo(pad + u * len, y);
          else ctx.lineTo(pad + u * len, y);
        }
        ctx.stroke();

        // Superposition sum
        ctx.strokeStyle = '#16C784';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const u = i / 140;
          const y1 = Math.sin(u * p.waveF1 * Math.PI * 2 - simT * 4.2);
          const y2 = Math.sin(u * p.waveF2 * Math.PI * 2 + simT * 4.2);
          const y = midY + amp * 0.7 * (y1 + y2);
          if (i === 0) ctx.moveTo(pad + u * len, y);
          else ctx.lineTo(pad + u * len, y);
        }
        ctx.stroke();
      } else if (simId === 'circuit') {
        const tau = p.resOhm * (p.capUf * 1e-6);
        const tSpan = Math.max(0.2, tau * 5.2);
        const padL = 48, padR = 26, padT = 28, padB = 38;
        const gx = (tt: number) => padL + (tt / tSpan) * (w - padL - padR);
        const gy = (frac: number) => h - padB - frac * (h - padT - padB);

        ctx.strokeStyle = 'rgba(184,194,191,0.3)';
        ctx.beginPath();
        ctx.moveTo(padL, padT);
        ctx.lineTo(padL, h - padB);
        ctx.lineTo(w - padR, h - padB);
        ctx.stroke();

        // 1τ marker
        ctx.strokeStyle = 'rgba(66,201,232,0.5)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(gx(tau), padT);
        ctx.lineTo(gx(tau), h - padB);
        ctx.stroke();
        ctx.setLineDash([]);

        // V_c(t) rising
        ctx.strokeStyle = '#16C784';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const tt = (i / 100) * tSpan;
          const vFrac = 1 - Math.exp(-tt / tau);
          if (i === 0) ctx.moveTo(gx(tt), gy(vFrac));
          else ctx.lineTo(gx(tt), gy(vFrac));
        }
        ctx.stroke();

        // I(t) decaying
        ctx.strokeStyle = '#42C9E8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const tt = (i / 100) * tSpan;
          const iFrac = Math.exp(-tt / tau);
          if (i === 0) ctx.moveTo(gx(tt), gy(iFrac));
          else ctx.lineTo(gx(tt), gy(iFrac));
        }
        ctx.stroke();

        const dotT = (simT * 0.25) % 1;
        const currT = dotT * tSpan;
        ctx.fillStyle = '#E8EEEC';
        ctx.beginPath();
        ctx.arc(gx(currT), gy(1 - Math.exp(-currT / tau)), 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#16C784';
        ctx.fillText('V_c(t) = V_s(1 − e^(−t/τ))', padL + 10, padT + 14);
        ctx.fillStyle = '#42C9E8';
        ctx.fillText(`I(t) DECAY  |  τ = ${(tau * 1000).toFixed(0)} ms (63.2%)`, padL + 10, padT + 30);
      } else if (simId === 'robotics') {
        const L1 = 1.0, L2 = 0.85;
        const scale = Math.min(w, h) * 0.24;
        const ox = w * 0.42;
        const oy = h * 0.68;

        const rRaw = Math.hypot(p.targetX, p.targetY);
        const rClamp = Math.min(L1 + L2 - 0.03, Math.max(Math.abs(L1 - L2) + 0.04, rRaw));
        const tx = rRaw > 0.001 ? (p.targetX / rRaw) * rClamp : rClamp;
        const ty = rRaw > 0.001 ? (p.targetY / rRaw) * rClamp : 0;

        const cosT2 = Math.max(-1, Math.min(1, (tx * tx + ty * ty - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
        const t2 = Math.acos(cosT2);
        const t1 = Math.atan2(ty, tx) - Math.atan2(L2 * Math.sin(t2), L1 + L2 * Math.cos(t2));

        const j1x = ox + Math.cos(t1) * L1 * scale;
        const j1y = oy - Math.sin(t1) * L1 * scale;
        const eex = j1x + Math.cos(t1 + t2) * L2 * scale;
        const eey = j1y - Math.sin(t1 + t2) * L2 * scale;

        // Workspace reach ring
        ctx.strokeStyle = 'rgba(184,194,191,0.16)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(ox, oy, (L1 + L2) * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Links
        ctx.strokeStyle = '#B8C2BF';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(j1x, j1y);
        ctx.lineTo(eex, eey);
        ctx.stroke();

        ctx.strokeStyle = '#16C784';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(j1x, j1y);
        ctx.lineTo(eex, eey);
        ctx.stroke();

        // Joints
        for (const [jx, jy, col] of [
          [ox, oy, '#E8EEEC'],
          [j1x, j1y, '#16C784'],
          [eex, eey, '#42C9E8'],
        ] as Array<[number, number, string]>) {
          ctx.fillStyle = '#080B0C';
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(jx, jy, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#87938E';
        ctx.fillText('CLICK / DRAG TARGET ANYWHERE INSIDE WORKSPACE', 16, 22);
      } else if (simId === 'harmonic') {
        const w0 = p.omega0;
        const z = p.zeta;
        const evalX = (tt: number) => {
          if (z < 0.999) {
            const wd = w0 * Math.sqrt(1 - z * z);
            return Math.exp(-z * w0 * tt) * (Math.cos(wd * tt) + ((z * w0) / wd) * Math.sin(wd * tt));
          }
          if (Math.abs(z - 1) <= 0.01) {
            return (1 + w0 * tt) * Math.exp(-w0 * tt);
          }
          const root = Math.sqrt(z * z - 1);
          const r1 = -w0 * (z - root);
          const r2 = -w0 * (z + root);
          const c1 = r2 / (r2 - r1);
          const c2 = -r1 / (r2 - r1);
          return c1 * Math.exp(r1 * tt) + c2 * Math.exp(r2 * tt);
        };

        const tDur = 6.0;
        const loopT = simT % tDur;
        const curX = evalX(loopT);

        // Plot top-to-bottom right side
        const padL = 130, padR = 24, midY = h * 0.5, amp = Math.min(85, h * 0.3);
        ctx.strokeStyle = 'rgba(184,194,191,0.22)';
        ctx.beginPath();
        ctx.moveTo(padL, midY);
        ctx.lineTo(w - padR, midY);
        ctx.stroke();

        ctx.strokeStyle = '#16C784';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const tt = (i / 140) * tDur;
          const x = padL + (tt / tDur) * (w - padL - padR);
          const y = midY - evalX(tt) * amp;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Moving mass block on left
        const massX = 64;
        const massY = midY - curX * amp;
        ctx.strokeStyle = '#42C9E8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(massX, 20);
        for (let i = 0; i < 8; i++) {
          const yy = 20 + ((massY - 36) / 8) * (i + 0.5);
          ctx.lineTo(massX + (i % 2 === 0 ? -12 : 12), yy);
        }
        ctx.lineTo(massX, massY - 16);
        ctx.stroke();

        ctx.fillStyle = '#10251E';
        ctx.strokeStyle = '#16C784';
        ctx.lineWidth = 2;
        ctx.fillRect(massX - 20, massY - 16, 40, 32);
        ctx.strokeRect(massX - 20, massY - 16, 40, 32);

        // Plot cursor dot
        ctx.fillStyle = '#42C9E8';
        ctx.beginPath();
        ctx.arc(padL + (loopT / tDur) * (w - padL - padR), massY, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (simId === 'rocket') {
        const g0 = 9.80665;
        const maxMr = 20;
        const maxDv = 12; // km/s
        const padL = 52, padR = 26, padT = 28, padB = 38;
        const gx = (mr: number) => padL + ((mr - 1) / (maxMr - 1)) * (w - padL - padR);
        const gy = (dv: number) => h - padB - Math.min(1, dv / maxDv) * (h - padT - padB);

        ctx.strokeStyle = 'rgba(184,194,191,0.3)';
        ctx.beginPath();
        ctx.moveTo(padL, padT);
        ctx.lineTo(padL, h - padB);
        ctx.lineTo(w - padR, h - padB);
        ctx.stroke();

        // LEO ~9.3 km/s reference line
        ctx.strokeStyle = 'rgba(66,201,232,0.5)';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(padL, gy(9.3));
        ctx.lineTo(w - padR, gy(9.3));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#42C9E8';
        ctx.fillText('≈ 9.3 km/s TYPICAL LEO BUDGET', padL + 8, gy(9.3) - 6);

        // Single-stage Tsiolkovsky curve
        ctx.strokeStyle = '#16C784';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const mr = 1 + (i / 100) * (maxMr - 1);
          const dv = (p.isp * g0 * Math.log(mr)) / 1000;
          if (i === 0) ctx.moveTo(gx(mr), gy(dv));
          else ctx.lineTo(gx(mr), gy(dv));
        }
        ctx.stroke();

        const currDv = (p.isp * g0 * Math.log(p.massRatio)) / 1000;
        ctx.fillStyle = '#E8EEEC';
        ctx.beginPath();
        ctx.arc(gx(p.massRatio), gy(currDv), 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#16C784';
        ctx.fillText(`Δv = ${currDv.toFixed(2)} km/s`, Math.min(w - 135, gx(p.massRatio) + 10), Math.max(40, gy(currDv) - 8));
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [simId, resetToken, compact]);

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (simId !== 'robotics' || !onTargetChange) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = rect.width * 0.42;
    const oy = rect.height * 0.68;
    const scale = Math.min(rect.width, rect.height) * 0.24;
    const nx = (e.clientX - rect.left - ox) / scale;
    const ny = -(e.clientY - rect.top - oy) / scale;
    onTargetChange(Math.max(-1.8, Math.min(1.8, nx)), Math.max(-1.2, Math.min(1.8, ny)));
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        dragRef.current = true;
        handlePointer(e);
      }}
      onPointerMove={(e) => {
        if (dragRef.current) handlePointer(e);
      }}
      onPointerUp={() => {
        dragRef.current = false;
      }}
      onPointerLeave={() => {
        dragRef.current = false;
      }}
      className={`w-full block bg-[#080B0C] ${compact ? 'h-[260px] sm:h-[290px]' : 'h-[320px] sm:h-[400px]'} ${
        simId === 'robotics' ? 'cursor-crosshair' : ''
      }`}
    />
  );
};
