import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Layers, Pause, Play, RotateCcw } from 'lucide-react';

interface HeroTurbineCanvasProps {
  className?: string;
}

const VectorFallback: React.FC = () => (
  <svg
    viewBox="0 0 560 560"
    className="w-full h-full max-w-[480px] mx-auto"
    role="img"
    aria-label="Quantum-Tokamak magnetic fusion core schematic"
  >
    <defs>
      <radialGradient id="aeTokamakGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#16C784" stopOpacity="0.28" />
        <stop offset="52%" stopColor="#42C9E8" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#080B0C" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="280" cy="280" r="245" fill="url(#aeTokamakGlow)" />
    <circle cx="280" cy="280" r="210" fill="none" stroke="rgba(184,194,191,0.25)" strokeWidth="1.5" strokeDasharray="6 6" />
    <ellipse cx="280" cy="280" rx="158" ry="86" fill="none" stroke="#16C784" strokeWidth="20" strokeOpacity="0.22" />
    <ellipse cx="280" cy="280" rx="158" ry="86" fill="none" stroke="#16C784" strokeWidth="2.5" strokeOpacity="0.9" />
    <ellipse cx="280" cy="280" rx="195" ry="72" transform="rotate(-28 280 280)" fill="none" stroke="#42C9E8" strokeOpacity="0.65" strokeWidth="1.4" />
    <ellipse cx="280" cy="280" rx="195" ry="72" transform="rotate(28 280 280)" fill="none" stroke="#B8C2BF" strokeOpacity="0.45" strokeWidth="1.2" />
    <rect x="256" y="160" width="48" height="240" rx="8" fill="#10251E" stroke="#B8C2BF" strokeWidth="2" />
    <circle cx="280" cy="280" r="14" fill="#16C784" />
  </svg>
);

function buildHelicalCurve(
  majorR: number,
  minorR: number,
  poloidalTurns: number,
  phase: number,
  samples = 240
): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= samples; i++) {
    const u = (i / samples) * Math.PI * 2;
    const v = u * poloidalTurns + phase;
    const r = majorR + minorR * Math.cos(v);
    pts.push(new THREE.Vector3(r * Math.cos(u), minorR * Math.sin(v), r * Math.sin(u)));
  }
  return new THREE.CatmullRomCurve3(pts, true);
}

export const HeroTurbineCanvas: React.FC<HeroTurbineCanvasProps> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [playing, setPlaying] = useState(true);

  const stateRef = useRef({
    exploded: false,
    playing: true,
    resetRequested: false,
  });

  useEffect(() => {
    stateRef.current.exploded = exploded;
  }, [exploded]);

  useEffect(() => {
    stateRef.current.playing = playing;
  }, [playing]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isCoarse,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglOk(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1 : 1.5);
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.65, 8.2);

    // 4-point calibrated studio lighting
    const keyLight = new THREE.DirectionalLight(0xf1f7f5, 2.7);
    keyLight.position.set(4.5, 5.5, 5);
    scene.add(keyLight);

    const emeraldRim = new THREE.DirectionalLight(0x16c784, 3.4);
    emeraldRim.position.set(-5.5, 2.0, -3.0);
    scene.add(emeraldRim);

    const cyanRim = new THREE.DirectionalLight(0x42c9e8, 2.0);
    cyanRim.position.set(5.0, -3.2, -2.8);
    scene.add(cyanRim);

    const fillLight = new THREE.HemisphereLight(0xb8c2bf, 0x081611, 0.65);
    scene.add(fillLight);

    const plasmaLight = new THREE.PointLight(0x16c784, 5.5, 9);
    plasmaLight.position.set(0, 0.1, 0);
    scene.add(plasmaLight);

    const disposables: Array<{ dispose: () => void }> = [];

    // Materials
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0xc8d2ce,
      metalness: 0.92,
      roughness: 0.22,
    });
    const darkAlloyMat = new THREE.MeshStandardMaterial({
      color: 0x161f1c,
      metalness: 0.88,
      roughness: 0.34,
    });
    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xe0e8e5,
      metalness: 0.96,
      roughness: 0.16,
    });
    const emeraldGlowMat = new THREE.MeshStandardMaterial({
      color: 0x16c784,
      emissive: 0x16c784,
      emissiveIntensity: 1.15,
      metalness: 0.25,
      roughness: 0.2,
    });
    const cyanGlowMat = new THREE.MeshStandardMaterial({
      color: 0x42c9e8,
      emissive: 0x249ec0,
      emissiveIntensity: 0.95,
      metalness: 0.3,
      roughness: 0.22,
    });
    const plasmaShellMat = new THREE.MeshStandardMaterial({
      color: 0x16c784,
      emissive: 0x10a870,
      emissiveIntensity: 0.72,
      metalness: 0.1,
      roughness: 0.15,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const outerGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x42c9e8,
      emissive: 0x093640,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.1,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    disposables.push(
      titaniumMat,
      darkAlloyMat,
      silverMat,
      emeraldGlowMat,
      cyanGlowMat,
      plasmaShellMat,
      outerGlassMat
    );

    // Master assembly group
    const root = new THREE.Group();
    root.rotation.set(0.42, -0.35, 0.08);
    scene.add(root);

    // 1. Central Superconducting Cryogenic Solenoid
    const solenoidGroup = new THREE.Group();
    const coreGeo = new THREE.CylinderGeometry(0.42, 0.42, 2.35, 40);
    disposables.push(coreGeo);
    solenoidGroup.add(new THREE.Mesh(coreGeo, darkAlloyMat));

    // Stacked superconducting induction collars
    const collarGeo = new THREE.TorusGeometry(0.47, 0.045, 14, 48);
    collarGeo.rotateX(Math.PI / 2);
    disposables.push(collarGeo);
    for (let i = -4; i <= 4; i++) {
      const collar = new THREE.Mesh(collarGeo, i % 2 === 0 ? titaniumMat : emeraldGlowMat);
      collar.position.y = i * 0.22;
      solenoidGroup.add(collar);
    }

    // Glowing inner crystal spindle cap rings
    const capGeo = new THREE.CylinderGeometry(0.56, 0.46, 0.18, 36);
    disposables.push(capGeo);
    const capTop = new THREE.Mesh(capGeo, silverMat);
    capTop.position.y = 1.24;
    const capBot = new THREE.Mesh(capGeo, silverMat);
    capBot.rotation.z = Math.PI;
    capBot.position.y = -1.24;
    solenoidGroup.add(capTop, capBot);

    const spireGeo = new THREE.OctahedronGeometry(0.24, 1);
    disposables.push(spireGeo);
    const topCrystal = new THREE.Mesh(spireGeo, cyanGlowMat);
    topCrystal.position.y = 1.56;
    const botCrystal = new THREE.Mesh(spireGeo, emeraldGlowMat);
    botCrystal.position.y = -1.56;
    solenoidGroup.add(topCrystal, botCrystal);

    root.add(solenoidGroup);

    // 2. Magnetic Plasma Torus + Helical Flux Field Coils
    const plasmaGroup = new THREE.Group();
    const R = 1.38;
    const r = 0.44;

    const innerPlasmaGeo = new THREE.TorusGeometry(R, r * 0.62, 24, 72);
    innerPlasmaGeo.rotateX(Math.PI / 2);
    disposables.push(innerPlasmaGeo);
    plasmaGroup.add(new THREE.Mesh(innerPlasmaGeo, plasmaShellMat));

    const outerPlasmaGeo = new THREE.TorusGeometry(R, r * 0.92, 24, 72);
    outerPlasmaGeo.rotateX(Math.PI / 2);
    disposables.push(outerPlasmaGeo);
    plasmaGroup.add(new THREE.Mesh(outerPlasmaGeo, outerGlassMat));

    // Three precision helical magnetic flux tubes winding around torus
    const coilConfigs = [
      { turns: 5, phase: 0, radius: 0.022, mat: emeraldGlowMat },
      { turns: 5, phase: (Math.PI * 2) / 3, radius: 0.018, mat: cyanGlowMat },
      { turns: 5, phase: (Math.PI * 4) / 3, radius: 0.015, mat: silverMat },
    ];
    for (const cfg of coilConfigs) {
      const curve = buildHelicalCurve(R, r * 0.94, cfg.turns, cfg.phase, 220);
      const tubeGeo = new THREE.TubeGeometry(curve, 220, cfg.radius, 8, true);
      disposables.push(tubeGeo);
      plasmaGroup.add(new THREE.Mesh(tubeGeo, cfg.mat));
    }

    // Flowing plasma particles spiraling along the toroidal magnetic surfaces
    const particleCount = isCoarse ? 110 : 190;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const pMeta = new Float32Array(particleCount * 3); // u, speed, rFactor
    const cEmerald = new THREE.Color(0x16c784);
    const cCyan = new THREE.Color(0x42c9e8);
    const cSilver = new THREE.Color(0xe8eeec);

    for (let i = 0; i < particleCount; i++) {
      const u = Math.random() * Math.PI * 2;
      const spd = 0.55 + Math.random() * 0.75;
      const rf = 0.55 + Math.random() * 0.55;
      pMeta[i * 3] = u;
      pMeta[i * 3 + 1] = spd;
      pMeta[i * 3 + 2] = rf;

      const col = i % 5 === 0 ? cSilver : i % 2 === 0 ? cEmerald : cCyan;
      pColors[i * 3] = col.r;
      pColors[i * 3 + 1] = col.g;
      pColors[i * 3 + 2] = col.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: isCoarse ? 0.055 : 0.048,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposables.push(pGeo, pMat);
    const plasmaParticles = new THREE.Points(pGeo, pMat);
    plasmaGroup.add(plasmaParticles);
    root.add(plasmaGroup);

    // 3. 16 Machined Titanium D-Shaped Toroidal Field (TF) Coils
    const coilCount = 16;
    const tfCoils: Array<{ group: THREE.Group; baseAngle: number }> = [];
    const tfOuterGeo = new THREE.TorusGeometry(0.66, 0.048, 12, 36);
    const tfInnerGeo = new THREE.TorusGeometry(0.58, 0.018, 8, 32);
    const footGeo = new THREE.BoxGeometry(0.18, 0.08, 0.24);
    disposables.push(tfOuterGeo, tfInnerGeo, footGeo);

    for (let i = 0; i < coilCount; i++) {
      const angle = (i / coilCount) * Math.PI * 2;
      const g = new THREE.Group();
      const ring = new THREE.Mesh(tfOuterGeo, i % 4 === 0 ? silverMat : titaniumMat);
      ring.scale.set(1.06, 1.18, 1.0);
      ring.position.x = R;
      g.add(ring);

      const accent = new THREE.Mesh(tfInnerGeo, i % 4 === 0 ? emeraldGlowMat : darkAlloyMat);
      accent.scale.set(1.06, 1.18, 1.0);
      accent.position.x = R;
      g.add(accent);

      const topFoot = new THREE.Mesh(footGeo, darkAlloyMat);
      topFoot.position.set(R, 0.78, 0);
      const botFoot = new THREE.Mesh(footGeo, darkAlloyMat);
      botFoot.position.set(R, -0.78, 0);
      g.add(topFoot, botFoot);

      g.rotation.y = angle;
      root.add(g);
      tfCoils.push({ group: g, baseAngle: angle });
    }

    // 4. Upper & Lower Cryostat Crown Rings
    const upperCrown = new THREE.Group();
    const lowerCrown = new THREE.Group();
    const crownGeo = new THREE.TorusGeometry(R, 0.06, 14, 72);
    crownGeo.rotateX(Math.PI / 2);
    const poloidalCoilGeo = new THREE.TorusGeometry(R + 0.68, 0.032, 12, 72);
    poloidalCoilGeo.rotateX(Math.PI / 2);
    disposables.push(crownGeo, poloidalCoilGeo);

    upperCrown.add(new THREE.Mesh(crownGeo, darkAlloyMat));
    upperCrown.add(new THREE.Mesh(poloidalCoilGeo, titaniumMat));
    upperCrown.position.y = 0.86;

    lowerCrown.add(new THREE.Mesh(crownGeo, darkAlloyMat));
    lowerCrown.add(new THREE.Mesh(poloidalCoilGeo, titaniumMat));
    lowerCrown.position.y = -0.86;
    root.add(upperCrown, lowerCrown);

    // 5. Outer Precision Astrolabe Gimbal Rings
    const outerAstrolabe = new THREE.Group();
    const astroGeo = new THREE.TorusGeometry(2.42, 0.028, 14, 96);
    disposables.push(astroGeo);
    outerAstrolabe.add(new THREE.Mesh(astroGeo, silverMat));

    const tickGeo = new THREE.BoxGeometry(0.02, 0.13, 0.04);
    disposables.push(tickGeo);
    const tickCount = 60;
    const ticks = new THREE.InstancedMesh(tickGeo, emeraldGlowMat, tickCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const major = i % 5 === 0;
      dummy.position.set(Math.cos(a) * 2.42, Math.sin(a) * 2.42, 0);
      dummy.rotation.set(0, 0, a + Math.PI / 2);
      dummy.scale.set(major ? 1.4 : 0.65, major ? 1.3 : 0.52, major ? 1.4 : 0.75);
      dummy.updateMatrix();
      ticks.setMatrixAt(i, dummy.matrix);
    }
    outerAstrolabe.add(ticks);
    outerAstrolabe.rotation.set(Math.PI / 2.25, 0.2, 0);
    root.add(outerAstrolabe);

    const diagAstrolabe = new THREE.Group();
    const diagGeo = new THREE.TorusGeometry(2.68, 0.016, 12, 96);
    disposables.push(diagGeo);
    diagAstrolabe.add(new THREE.Mesh(diagGeo, cyanGlowMat));
    diagAstrolabe.rotation.set(-0.62, 0.35, 0.4);
    root.add(diagAstrolabe);

    // Resize handling with mobile portrait camera pullback so label never clips
    let lastW = 0;
    let lastH = 0;
    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h || (w === lastW && h === lastH)) return;
      lastW = w;
      lastH = h;
      const aspect = w / h;
      camera.aspect = aspect;
      // Pull back cleanly on narrow/square viewports so whole astrolabe + label breathe
      camera.position.z = aspect < 0.9 ? 11.2 : aspect < 1.15 ? 9.6 : 8.4;
      camera.position.y = aspect < 0.9 ? 0.9 : 0.7;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    });
    ro.observe(container);

    // Pointer orbit + hover tilt
    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.35;
    let targetRotX = 0.42;
    let hoverX = 0;
    let hoverY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      hoverX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 0.22;
      hoverY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 0.14;
      if (!dragging) return;
      targetRotY += (e.clientX - prevX) * 0.008;
      targetRotX = Math.max(-0.95, Math.min(0.95, targetRotX + (e.clientY - prevY) * 0.006));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let contextLost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onRestored = () => {
      contextLost = false;
    };
    dom.addEventListener('webglcontextlost', onLost);
    dom.addEventListener('webglcontextrestored', onRestored);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let explodeT = 0;

    const updateParticles = (t: number) => {
      const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const u0 = pMeta[i * 3];
        const spd = pMeta[i * 3 + 1];
        const rf = pMeta[i * 3 + 2];
        const u = u0 + t * spd;
        const v = u * 5 + i * 0.27;
        const pr = R + r * rf * 0.85 * Math.cos(v);
        posAttr.setXYZ(i, pr * Math.cos(u), r * rf * 0.85 * Math.sin(v), pr * Math.sin(u));
      }
      posAttr.needsUpdate = true;
    };
    updateParticles(0);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (contextLost || document.hidden || !visible) {
        lastTime = now;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (stateRef.current.resetRequested) {
        targetRotX = 0.42;
        targetRotY = -0.35;
        stateRef.current.resetRequested = false;
      }

      const targetExplode = stateRef.current.exploded ? 1 : 0;
      explodeT += (targetExplode - explodeT) * Math.min(1, dt * 6);

      // Exploded radial TF coil expansion & vertical crown separation
      const coilRadialPush = explodeT * 0.72;
      for (const c of tfCoils) {
        c.group.position.set(
          Math.cos(c.baseAngle) * coilRadialPush,
          0,
          Math.sin(-c.baseAngle) * coilRadialPush
        );
      }
      upperCrown.position.y = 0.86 + explodeT * 0.85;
      lowerCrown.position.y = -0.86 - explodeT * 0.85;
      outerAstrolabe.scale.setScalar(1 + explodeT * 0.14);
      diagAstrolabe.scale.setScalar(1 + explodeT * 0.18);

      const motionFactor = stateRef.current.playing && !prefersReduced ? 1 : 0;
      elapsed += dt * motionFactor;

      if (motionFactor > 0) {
        updateParticles(elapsed);
        plasmaGroup.rotation.y += dt * 0.35;
        solenoidGroup.rotation.y -= dt * 0.18;
        outerAstrolabe.rotation.z += dt * 0.11;
        diagAstrolabe.rotation.y -= dt * 0.16;
        plasmaLight.intensity = 5.2 + Math.sin(elapsed * 2.8) * 1.1;
        topCrystal.rotation.y += dt * 0.9;
        botCrystal.rotation.y -= dt * 0.9;
      }

      const finalY = targetRotY + hoverX;
      const finalX = targetRotX + hoverY;
      root.rotation.y += (finalY - root.rotation.y) * Math.min(1, dt * 5);
      root.rotation.x += (finalX - root.rotation.x) * Math.min(1, dt * 5);

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('webglcontextlost', onLost);
      dom.removeEventListener('webglcontextrestored', onRestored);
      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div className={`relative w-full h-full min-h-[360px] sm:min-h-[440px] lg:min-h-[540px] ${className}`}>
      {webglOk ? (
        <div
          ref={containerRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D Quantum-Tokamak Magnetic Core — drag to rotate"
        />
      ) : (
        <div className="flex items-center justify-center w-full h-full p-6">
          <VectorFallback />
        </div>
      )}

      {/* Minimal engineering viewport controls */}
      <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 flex items-center gap-1.5 z-10">
        <button
          type="button"
          onClick={() => setExploded((v) => !v)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-wider border rounded-sm transition-colors ${
            exploded
              ? 'bg-[#16C784]/20 border-[#16C784]/70 text-[#E8EEEC]'
              : 'bg-[#0D1211]/90 border-[#B8C2BF]/18 text-[#B8C2BF] hover:border-[#16C784]/50'
          }`}
          title="Toggle exploded magnetic core"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{exploded ? 'Assembled' : 'Explode'}</span>
        </button>
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="p-1.5 bg-[#0D1211]/90 border border-[#B8C2BF]/18 text-[#B8C2BF] hover:border-[#16C784]/50 rounded-sm transition-colors"
          aria-label={playing ? 'Pause rotation' : 'Play rotation'}
          title={playing ? 'Pause rotation' : 'Play rotation'}
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => {
            stateRef.current.resetRequested = true;
            setExploded(false);
          }}
          className="p-1.5 bg-[#0D1211]/90 border border-[#B8C2BF]/18 text-[#B8C2BF] hover:border-[#16C784]/50 rounded-sm transition-colors"
          aria-label="Reset camera"
          title="Reset view"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Subtle corner annotation */}
      <div className="absolute top-3 left-3 sm:top-5 sm:left-5 pointer-events-none font-mono text-[10px] tracking-[0.2em] uppercase text-[#87938E] flex items-center gap-2 z-10 bg-[#080B0C]/65 px-2 py-1 rounded-xs">
        <span className="w-1.5 h-1.5 rounded-full bg-[#16C784]" />
        <span>QUANTUM-TOKAMAK CORE // DRAG TO ORBIT</span>
      </div>
    </div>
  );
};
