import React, { useEffect, useRef } from 'react';

export type SchematicKey = 'rocket' | 'wing' | 'hydraulic' | 'bridge' | 'jet';

interface SchematicPreviewProps {
  kind: SchematicKey;
  className?: string;
}

export const SchematicPreview: React.FC<SchematicPreviewProps> = ({ kind, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1 : 1.5);

    let w = 640;
    let h = 360;
    const syncSize = () => {
      const rw = canvas.clientWidth || 640;
      const rh = canvas.clientHeight || 360;
      w = rw;
      h = rh;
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

    let rafId = 0;
    let t = 0;
    let last = performance.now();

    const drawGrid = () => {
      ctx.fillStyle = '#080B0C';
      ctx.fillRect(0, 0, w, h);

      const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.62);
      g.addColorStop(0, 'rgba(16, 37, 30, 0.55)');
      g.addColorStop(1, 'rgba(8, 11, 12, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(184, 194, 191, 0.06)';
      ctx.lineWidth = 1;
      const step = Math.max(24, Math.round(w / 22));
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

    const drawRocket = () => {
      const cx = w * 0.5;
      const s = Math.min(w / 640, h / 360);
      ctx.save();
      ctx.translate(cx, h * 0.44);
      ctx.scale(s, s);

      // Exhaust plume + Mach diamonds
      const plumeG = ctx.createLinearGradient(0, 72, 0, 195);
      plumeG.addColorStop(0, 'rgba(66, 201, 232, 0.72)');
      plumeG.addColorStop(0.35, 'rgba(22, 199, 132, 0.35)');
      plumeG.addColorStop(1, 'rgba(22, 199, 132, 0)');
      ctx.fillStyle = plumeG;
      ctx.beginPath();
      ctx.moveTo(-46, 72);
      ctx.quadraticCurveTo(-52, 132, -26, 195);
      ctx.lineTo(26, 195);
      ctx.quadraticCurveTo(52, 132, 46, 72);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < 4; i++) {
        const y = 90 + i * 26 + ((t * 48) % 26) * 0.2;
        const rx = 18 - i * 3;
        ctx.strokeStyle = `rgba(232, 238, 236, ${0.55 - i * 0.11})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, y - 9);
        ctx.lineTo(rx, y);
        ctx.lineTo(0, y + 9);
        ctx.lineTo(-rx, y);
        ctx.closePath();
        ctx.stroke();
      }

      // Bell nozzle & chamber cross section
      const drawWall = (sign: number) => {
        ctx.beginPath();
        ctx.moveTo(sign * 34, -108);
        ctx.lineTo(sign * 42, -55);
        ctx.bezierCurveTo(sign * 42, -16, sign * 21, -12, sign * 18, 6);
        ctx.bezierCurveTo(sign * 20, 26, sign * 58, 52, sign * 62, 82);
        ctx.stroke();
      };
      ctx.strokeStyle = '#B8C2BF';
      ctx.lineWidth = 6;
      drawWall(1);
      drawWall(-1);

      ctx.strokeStyle = '#16C784';
      ctx.lineWidth = 1.6;
      drawWall(1);
      drawWall(-1);

      // Injector plate
      ctx.fillStyle = '#121A17';
      ctx.strokeStyle = '#B8C2BF';
      ctx.lineWidth = 2;
      ctx.fillRect(-38, -108, 76, 20);
      ctx.strokeRect(-38, -108, 76, 20);

      // Gimbal cross
      ctx.strokeStyle = '#42C9E8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-18, -124);
      ctx.lineTo(18, -124);
      ctx.moveTo(0, -138);
      ctx.lineTo(0, -108);
      ctx.stroke();

      // Cooling ribs indicator particles moving upward
      for (let i = 0; i < 6; i++) {
        const p = (t * 0.6 + i / 6) % 1;
        const y = 78 - p * 170;
        const xOff = y > 6 ? 18 + ((y - 6) / 76) * 44 : 18 + ((-y + 6) / 100) * 24;
        ctx.fillStyle = '#42C9E8';
        ctx.beginPath();
        ctx.arc(-xOff - 8, y, 2.5, 0, Math.PI * 2);
        ctx.arc(xOff + 8, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawWing = () => {
      const s = Math.min(w / 640, h / 360);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.52);
      ctx.scale(s, s);

      // Animated streamlines around supercritical profile
      for (let i = -5; i <= 5; i++) {
        if (i === 0) continue;
        const baseY = i * 24;
        ctx.strokeStyle =
          i < 0 ? 'rgba(66, 201, 232, 0.45)' : 'rgba(22, 199, 132, 0.36)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let x = -290; x <= 290; x += 10) {
          const factor = Math.exp(-(x * x) / (155 * 155));
          const deflection = i < 0 ? -factor * (38 / Math.max(1, Math.abs(i) * 0.72)) : factor * (14 / Math.max(1, Math.abs(i)));
          const wave = Math.sin((x * 0.03) - t * 3.4 + i) * 1.4;
          const y = baseY + deflection + wave;
          if (x === -290) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Moving flow dot
        const px = -280 + ((t * (i < 0 ? 185 : 135) + (i + 5) * 65) % 560);
        const factor = Math.exp(-(px * px) / (155 * 155));
        const def = i < 0 ? -factor * (38 / Math.max(1, Math.abs(i) * 0.72)) : factor * (14 / Math.max(1, Math.abs(i)));
        ctx.fillStyle = i < 0 ? '#42C9E8' : '#16C784';
        ctx.beginPath();
        ctx.arc(px, baseY + def, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Supercritical airfoil section
      ctx.fillStyle = '#121A17';
      ctx.strokeStyle = '#E8EEEC';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-195, 4);
      ctx.bezierCurveTo(-185, -34, -80, -32, 30, -24);
      ctx.bezierCurveTo(100, -18, 155, 0, 200, 14);
      ctx.bezierCurveTo(145, 28, 70, 8, -20, 26);
      ctx.bezierCurveTo(-110, 34, -188, 28, -195, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Internal structural spars
      ctx.strokeStyle = 'rgba(22, 199, 132, 0.7)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-90, -24);
      ctx.lineTo(-90, 24);
      ctx.moveTo(45, -18);
      ctx.lineTo(45, 16);
      ctx.stroke();

      // Weak shock tick line
      ctx.strokeStyle = 'rgba(255, 165, 80, 0.65)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(32, -26);
      ctx.lineTo(32, -108);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    };

    const drawHydraulic = () => {
      const s = Math.min(w / 640, h / 360);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(s, s);

      const pistonX = Math.sin(t * 1.4) * 38;

      // Supply lines
      ctx.strokeStyle = 'rgba(184, 194, 191, 0.35)';
      ctx.lineWidth = 12;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-220, 70);
      ctx.lineTo(-10, 70);
      ctx.lineTo(-10, -20);
      ctx.lineTo(80, -20);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(66, 201, 232, 0.45)';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -t * 44;
      ctx.stroke();
      ctx.setLineDash([]);

      // Return line
      ctx.strokeStyle = 'rgba(22, 199, 132, 0.42)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(190, 20);
      ctx.lineTo(190, 95);
      ctx.lineTo(-220, 95);
      ctx.stroke();

      // Pump
      ctx.fillStyle = '#121A17';
      ctx.strokeStyle = '#B8C2BF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-220, 82, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.translate(-220, 82);
      ctx.rotate(t * 2.8);
      ctx.strokeStyle = '#16C784';
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.lineTo(20, 0);
      ctx.moveTo(0, -20);
      ctx.lineTo(0, 20);
      ctx.stroke();
      ctx.restore();

      // 4/3 Directional Spool Valve
      ctx.fillStyle = '#10251E';
      ctx.strokeStyle = '#16C784';
      ctx.lineWidth = 2;
      ctx.fillRect(-62, -46, 104, 56);
      ctx.strokeRect(-62, -46, 104, 56);

      // Accumulator
      ctx.fillStyle = '#121A17';
      ctx.strokeStyle = '#42C9E8';
      ctx.beginPath();
      ctx.roundRect(70, -118, 42, 74, 18);
      ctx.fill();
      ctx.stroke();

      // Actuator Cylinder
      ctx.fillStyle = '#0D1211';
      ctx.strokeStyle = '#E8EEEC';
      ctx.lineWidth = 2.5;
      ctx.fillRect(80, -48, 175, 62);
      ctx.strokeRect(80, -48, 175, 62);

      // Moving fluid fill left side
      ctx.fillStyle = 'rgba(22, 199, 132, 0.25)';
      ctx.fillRect(82, -46, Math.max(8, 84 + pistonX), 58);

      // Piston head + rod
      ctx.fillStyle = '#B8C2BF';
      ctx.fillRect(160 + pistonX, -44, 16, 54);
      ctx.fillRect(176 + pistonX, -23, 128, 12);
      ctx.restore();
    };

    const drawBridge = () => {
      const s = Math.min(w / 640, h / 360);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.56);
      ctx.scale(s, s);

      // Calm water line
      ctx.strokeStyle = 'rgba(66, 201, 232, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-310, 96);
      ctx.lineTo(310, 96);
      ctx.stroke();

      // Stay cables with subtle pulsing tension wave
      const cables = 8;
      for (let i = 1; i <= cables; i++) {
        const dx = i * 28;
        const pulse = 0.28 + 0.22 * Math.sin(t * 2 - i * 0.5);
        ctx.strokeStyle = `rgba(22, 199, 132, ${pulse + 0.25})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, -135 + i * 7);
        ctx.lineTo(-dx, 28);
        ctx.moveTo(0, -135 + i * 7);
        ctx.lineTo(dx, 28);
        ctx.stroke();
      }

      // Main pylon tower
      ctx.fillStyle = '#121A17';
      ctx.strokeStyle = '#E8EEEC';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, -148);
      ctx.lineTo(12, -148);
      ctx.lineTo(22, 118);
      ctx.lineTo(-22, 118);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Aerodynamic box-girder deck
      ctx.fillStyle = '#17221E';
      ctx.strokeStyle = '#B8C2BF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-290, 28);
      ctx.lineTo(290, 28);
      ctx.lineTo(278, 42);
      ctx.lineTo(-278, 42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Foundation caisson
      ctx.fillStyle = '#0D1211';
      ctx.strokeStyle = '#16C784';
      ctx.fillRect(-38, 108, 76, 22);
      ctx.strokeRect(-38, 108, 76, 22);

      // Moving traffic light nodes across deck
      for (let i = 0; i < 4; i++) {
        const px = -270 + ((t * 95 + i * 145) % 540);
        ctx.fillStyle = '#42C9E8';
        ctx.beginPath();
        ctx.arc(px, 24, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawFrame = (now: number) => {
      rafId = requestAnimationFrame(drawFrame);
      if (document.hidden || !visible) {
        last = now;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!prefersReduced) t += dt;

      drawGrid();
      if (kind === 'rocket' || kind === 'jet') drawRocket();
      else if (kind === 'wing') drawWing();
      else if (kind === 'hydraulic') drawHydraulic();
      else drawBridge();
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [kind]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full block bg-[#080B0C] ${className}`}
      aria-label={`Animated technical schematic: ${kind}`}
    />
  );
};
