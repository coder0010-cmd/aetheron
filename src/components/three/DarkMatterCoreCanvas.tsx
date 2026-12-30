import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Minus, Pause, Play, Plus, RotateCcw, Waves } from 'lucide-react';

interface DarkMatterCoreCanvasProps {
  className?: string;
}

const DarkMatterFallback: React.FC = () => (
  <svg
    viewBox="0 0 800 800"
    className="w-full h-full object-cover"
    role="img"
    aria-label="Dark Matter Core gravitational field visualization"
  >
    <defs>
      <radialGradient id="dmHalo" cx="56%" cy="50%" r="48%">
        <stop offset="0%" stopColor="#020405" stopOpacity="1" />
        <stop offset="30%" stopColor="#081410" stopOpacity="0.92" />
        <stop offset="46%" stopColor="#16C784" stopOpacity="0.28" />
        <stop offset="68%" stopColor="#42C9E8" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#080B0C" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="800" height="800" fill="#080B0C" />
    <circle cx="448" cy="400" r="360" fill="url(#dmHalo)" />
    <circle cx="448" cy="400" r="118" fill="#030607" stroke="#16C784" strokeOpacity="0.55" strokeWidth="1.8" />
    <ellipse cx="448" cy="400" rx="220" ry="72" transform="rotate(-18 448 400)" fill="none" stroke="#B8C2BF" strokeOpacity="0.35" strokeWidth="1.2" />
    <ellipse cx="448" cy="400" rx="275" ry="96" transform="rotate(24 448 400)" fill="none" stroke="#16C784" strokeOpacity="0.3" strokeWidth="1" />
    <ellipse cx="448" cy="400" rx="185" ry="185" fill="none" stroke="#42C9E8" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="6 8" />
  </svg>
);

// Custom GLSL shaders for the Dark Matter Core sphere
const CORE_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;
  varying vec3 vObjPos;
  uniform float uTime;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    vObjPos = position;
    float n1 = noise(position * 1.45 + vec3(uTime * 0.14, -uTime * 0.09, uTime * 0.11));
    float n2 = noise(position * 3.1 - vec3(uTime * 0.18, uTime * 0.12, -uTime * 0.1));
    float disp = (n1 * 0.65 + n2 * 0.35 - 0.5) * 0.14;
    vec3 displaced = position + normal * disp;
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    vec4 mvPos = viewMatrix * worldPosition;
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_FRAG = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;
  varying vec3 vObjPos;
  uniform float uTime;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float ndv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndv, 3.1);
    float rimTight = pow(1.0 - ndv, 6.2);

    float flow = noise(vObjPos * 2.1 + vec3(uTime * 0.16, uTime * 0.1, -uTime * 0.12));
    float veins = smoothstep(0.56, 0.84, noise(vObjPos * 4.4 - vec3(uTime * 0.12, -uTime * 0.15, uTime * 0.18)));

    vec3 obsidian = vec3(0.012, 0.019, 0.021);
    vec3 forest = vec3(0.03, 0.11, 0.085);
    vec3 emerald = vec3(0.086, 0.78, 0.517);
    vec3 cyan = vec3(0.258, 0.788, 0.91);
    vec3 silver = vec3(0.76, 0.81, 0.79);

    vec3 col = mix(obsidian, forest, flow * 0.45 * (1.0 - ndv * 0.7));
    col += emerald * veins * (0.28 + fresnel * 0.95);
    col += mix(emerald, cyan, smoothstep(-0.6, 0.8, vObjPos.y + flow * 0.4)) * fresnel * 0.82;
    col += silver * rimTight * 0.75;

    gl_FragColor = vec4(col, 1.0);
  }
`;

// Volumetric gravitational lensing outer shell
const HALO_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HALO_FRAG = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  uniform float uTime;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 3.6);
    float pulse = 0.86 + 0.14 * sin(uTime * 1.15);
    vec3 emerald = vec3(0.086, 0.78, 0.517);
    vec3 cyan = vec3(0.258, 0.788, 0.91);
    vec3 col = mix(emerald, cyan, rim * 0.42) * rim * 0.85 * pulse;
    gl_FragColor = vec4(col, rim * 0.55 * pulse);
  }
`;

// Curved spacetime gravitational potential well grid
const GRID_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uStrength;
  varying float vDist;
  varying float vWave;
  void main() {
    vec3 p = position;
    float r = length(p.xz);
    vDist = r;
    float well = -2.35 * uStrength / sqrt(r * r + 1.55);
    float ripple = sin(r * 1.8 - uTime * 1.35) * 0.065 * exp(-r * 0.16) * uStrength;
    p.y += well + ripple;
    vWave = ripple;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const GRID_FRAG = /* glsl */ `
  varying float vDist;
  varying float vWave;
  uniform float uStrength;
  void main() {
    float fadeEdge = 1.0 - smoothstep(4.2, 10.6, vDist);
    float fadeCenter = smoothstep(0.65, 2.2, vDist);
    float alpha = fadeEdge * fadeCenter * (0.34 + 0.18 * uStrength);
    float innerEm = 1.0 - smoothstep(1.2, 5.2, vDist);
    vec3 silver = vec3(0.55, 0.62, 0.60);
    vec3 emerald = vec3(0.086, 0.78, 0.517);
    vec3 cyan = vec3(0.258, 0.788, 0.91);
    vec3 col = mix(silver, emerald, innerEm * 0.88);
    col += cyan * clamp(vWave * 9.0, 0.0, 0.4);
    gl_FragColor = vec4(col, alpha);
  }
`;

// GPU Particle system vertex + fragment shader (zero CPU particle loop!)
const PARTICLE_VERT = /* glsl */ `
  attribute float aRadius;
  attribute float aAngle;
  attribute float aSpeed;
  attribute float aSize;
  attribute float aInclination;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float ang = aAngle + uTime * aSpeed;
    // Slight breathing gravitational pulse
    float rad = aRadius * (1.0 + 0.035 * sin(uTime * 0.9 + aPhase));

    // Orbital plane coordinates
    float x0 = cos(ang) * rad;
    float z0 = sin(ang) * rad;
    float y0 = sin(ang * 2.0 + aPhase) * 0.16 * (rad / 3.0);

    // Tilt orbit by inclination & azimuthal rotation
    float ci = cos(aInclination);
    float si = sin(aInclination);
    float y = y0 * ci - z0 * si;
    float z1 = y0 * si + z0 * ci;

    float cp = cos(aPhase);
    float sp = sin(aPhase);
    vec3 pos = vec3(x0 * cp - z1 * sp, y, x0 * sp + z1 * cp);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float depth = max(1.5, -mvPos.z);
    float twinkle = 0.72 + 0.28 * sin(uTime * 2.2 + aPhase * 3.1 + aAngle);

    vColor = aColor;
    vAlpha = twinkle * (0.35 + 0.65 * clamp(1.0 - (aRadius - 1.5) / 6.5, 0.0, 1.0));

    gl_PointSize = clamp(aSize * uPixelRatio * (10.5 / depth), 1.0, 11.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float soft = pow(clamp(1.0 - d * 2.0, 0.0, 1.0), 1.9);
    gl_FragColor = vec4(vColor, soft * vAlpha * 0.88);
  }
`;

export const DarkMatterCoreCanvas: React.FC<DarkMatterCoreCanvasProps> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [fieldBoost, setFieldBoost] = useState(true);

  const stateRef = useRef({
    playing: true,
    fieldBoost: true,
    targetZoom: 8.6,
    resetRequested: false,
  });

  useEffect(() => {
    stateRef.current.playing = playing;
  }, [playing]);

  useEffect(() => {
    stateRef.current.fieldBoost = fieldBoost;
  }, [fieldBoost]);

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
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 1.35, 8.6);

    const disposables: Array<{ dispose: () => void }> = [];

    // Master offset group — centered on mobile, framed right-of-center on desktop
    const anchor = new THREE.Group();
    scene.add(anchor);

    const root = new THREE.Group();
    root.rotation.set(0.22, -0.35, 0.08);
    anchor.add(root);

    // 1. Central Dark Matter Core sphere (custom GLSL)
    const coreGeo = new THREE.SphereGeometry(1.18, isCoarse ? 40 : 64, isCoarse ? 32 : 48);
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: CORE_VERT,
      fragmentShader: CORE_FRAG,
      uniforms: { uTime: { value: 0 } },
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    root.add(coreMesh);
    disposables.push(coreGeo, coreMat);

    // 2. Refractive Gravitational Lensing Outer Halo
    const haloGeo = new THREE.SphereGeometry(1.48, 40, 32);
    const haloMat = new THREE.ShaderMaterial({
      vertexShader: HALO_VERT,
      fragmentShader: HALO_FRAG,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    root.add(haloMesh);
    disposables.push(haloGeo, haloMat);

    // Subtle secondary dark shell wireframe lattice
    const cageGeo = new THREE.IcosahedronGeometry(1.62, 2);
    const cageWireGeo = new THREE.WireframeGeometry(cageGeo);
    const cageMat = new THREE.LineBasicMaterial({
      color: 0x16c784,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const cage = new THREE.LineSegments(cageWireGeo, cageMat);
    root.add(cage);
    disposables.push(cageGeo, cageWireGeo, cageMat);

    // 3. Curved Spacetime Potential Well Grid (lower + subtle upper halo plane)
    const gridGeo = new THREE.PlaneGeometry(19.5, 19.5, isCoarse ? 34 : 52, isCoarse ? 34 : 52);
    gridGeo.rotateX(-Math.PI / 2);
    const gridMat = new THREE.ShaderMaterial({
      vertexShader: GRID_VERT,
      fragmentShader: GRID_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uStrength: { value: 1.0 },
      },
      wireframe: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const lowerGrid = new THREE.Mesh(gridGeo, gridMat);
    lowerGrid.position.y = -0.35;
    root.add(lowerGrid);
    disposables.push(gridGeo, gridMat);

    // 4. Gravitational Lensing Arcs & Einstein Rings
    const lensGroup = new THREE.Group();
    const ringConfigs = [
      { radius: 2.15, tube: 0.012, color: 0xb8c2bf, opacity: 0.42, rx: Math.PI / 2.2, ry: 0.25 },
      { radius: 2.65, tube: 0.009, color: 0x16c784, opacity: 0.48, rx: 1.18, ry: -0.52 },
      { radius: 3.15, tube: 0.007, color: 0x42c9e8, opacity: 0.32, rx: -0.92, ry: 0.65 },
    ];
    for (const rc of ringConfigs) {
      const tGeo = new THREE.TorusGeometry(rc.radius, rc.tube, 10, 128);
      const tMat = new THREE.MeshBasicMaterial({
        color: rc.color,
        transparent: true,
        opacity: rc.opacity,
        depthWrite: false,
      });
      const m = new THREE.Mesh(tGeo, tMat);
      m.rotation.set(rc.rx, rc.ry, 0);
      lensGroup.add(m);
      disposables.push(tGeo, tMat);
    }
    root.add(lensGroup);

    // 5. Cosmic Filament Web (Curved interconnected gravitational streamers)
    const filamentGroup = new THREE.Group();
    const filamentCount = isCoarse ? 10 : 18;
    for (let i = 0; i < filamentCount; i++) {
      const baseTheta = (i / filamentCount) * Math.PI * 2;
      const basePhi = ((i % 5) - 2) * 0.48;
      const pts: THREE.Vector3[] = [];
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps; // 0 inner -> 1 outer cosmic halo
        const r = 1.42 + u * 3.85;
        const twist = u * (i % 2 === 0 ? 1.55 : -1.35) + Math.sin(u * Math.PI * 2) * 0.22;
        const phi = basePhi + Math.sin(u * Math.PI + i) * 0.45;
        const cp = Math.cos(phi);
        pts.push(
          new THREE.Vector3(
            r * cp * Math.cos(baseTheta + twist),
            r * Math.sin(phi),
            r * cp * Math.sin(baseTheta + twist)
          )
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const cPts = curve.getPoints(48);
      const fGeo = new THREE.BufferGeometry().setFromPoints(cPts);
      const colArr = new Float32Array(cPts.length * 3);
      const cStart = i % 3 === 0 ? new THREE.Color(0x42c9e8) : new THREE.Color(0x16c784);
      const cMid = new THREE.Color(0xb8c2bf);
      const cEnd = new THREE.Color(0x0b1613);
      const tmp = new THREE.Color();
      for (let k = 0; k < cPts.length; k++) {
        const f = k / (cPts.length - 1);
        if (f < 0.45) tmp.copy(cStart).lerp(cMid, f / 0.45);
        else tmp.copy(cMid).lerp(cEnd, (f - 0.45) / 0.55);
        colArr[k * 3] = tmp.r;
        colArr[k * 3 + 1] = tmp.g;
        colArr[k * 3 + 2] = tmp.b;
      }
      fGeo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
      const fMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.44,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      filamentGroup.add(new THREE.Line(fGeo, fMat));
      disposables.push(fGeo, fMat);
    }
    root.add(filamentGroup);

    // 6. Adaptive Multi-Layer GPU Particle Field (thousands of organic halo particles)
    const count = isCoarse ? 2200 : 6200;
    const dummyPos = new Float32Array(count * 3);
    const aRadius = new Float32Array(count);
    const aAngle = new Float32Array(count);
    const aSpeed = new Float32Array(count);
    const aSize = new Float32Array(count);
    const aInclination = new Float32Array(count);
    const aPhase = new Float32Array(count);
    const aColor = new Float32Array(count * 3);

    const cEmerald = new THREE.Color(0x16c784);
    const cSilver = new THREE.Color(0xc5cfcb);
    const cCyan = new THREE.Color(0x42c9e8);
    const cDeep = new THREE.Color(0x2d6e56);

    for (let i = 0; i < count; i++) {
      const layer = Math.random();
      let rad: number;
      let inc: number;
      let sz: number;
      let spd: number;
      let col: THREE.Color;

      if (layer < 0.52) {
        // Dense inner gravitational halo shell
        rad = 1.6 + Math.pow(Math.random(), 1.35) * 2.2;
        inc = (Math.random() - 0.5) * 2.2;
        sz = 1.3 + Math.random() * 2.1;
        spd = (0.28 / Math.sqrt(rad)) * (Math.random() > 0.1 ? 1 : -0.7);
        col = Math.random() < 0.62 ? cEmerald : Math.random() < 0.65 ? cSilver : cCyan;
      } else if (layer < 0.84) {
        // Equatorial swirling dark matter disc
        rad = 2.0 + Math.random() * 4.4;
        inc = (Math.random() - 0.5) * 0.42;
        sz = 1.1 + Math.random() * 2.2;
        spd = 0.24 / Math.sqrt(rad);
        col = Math.random() < 0.5 ? cSilver : Math.random() < 0.6 ? cDeep : cEmerald;
      } else {
        // Deep outer cosmic dust halo for spatial parallax
        rad = 3.8 + Math.random() * 4.8;
        inc = (Math.random() - 0.5) * Math.PI;
        sz = 0.8 + Math.random() * 1.4;
        spd = 0.08 + Math.random() * 0.06;
        col = Math.random() < 0.65 ? cSilver : cCyan;
      }

      aRadius[i] = rad;
      aAngle[i] = Math.random() * Math.PI * 2;
      aSpeed[i] = spd;
      aSize[i] = sz;
      aInclination[i] = inc;
      aPhase[i] = Math.random() * Math.PI * 2;
      aColor[i * 3] = col.r;
      aColor[i * 3 + 1] = col.g;
      aColor[i * 3 + 2] = col.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(dummyPos, 3));
    pGeo.setAttribute('aRadius', new THREE.BufferAttribute(aRadius, 1));
    pGeo.setAttribute('aAngle', new THREE.BufferAttribute(aAngle, 1));
    pGeo.setAttribute('aSpeed', new THREE.BufferAttribute(aSpeed, 1));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(aSize, 1));
    pGeo.setAttribute('aInclination', new THREE.BufferAttribute(aInclination, 1));
    pGeo.setAttribute('aPhase', new THREE.BufferAttribute(aPhase, 1));
    pGeo.setAttribute('aColor', new THREE.BufferAttribute(aColor, 3));

    const pMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    root.add(particles);
    disposables.push(pGeo, pMat);

    // Responsive sizing & desktop right-of-center framing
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
      if (aspect >= 1.25) {
        // Desktop full-bleed: push core right so it dominates beside left headline
        anchor.position.set(1.65, -0.05, 0);
        stateRef.current.targetZoom = 8.4;
      } else if (aspect >= 0.9) {
        anchor.position.set(0.85, -0.1, 0);
        stateRef.current.targetZoom = 9.4;
      } else {
        // Mobile portrait: center core cleanly in lower-middle backdrop
        anchor.position.set(0, -0.75, 0);
        stateRef.current.targetZoom = 11.4;
      }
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

    // Pointer drag orbit + gentle cursor parallax
    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.35;
    let targetRotX = 0.22;
    let hoverX = 0;
    let hoverY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      hoverX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 0.24;
      hoverY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 0.14;
      if (!dragging) return;
      targetRotY += (e.clientX - prevX) * 0.006;
      targetRotX = Math.max(-0.75, Math.min(0.85, targetRotX + (e.clientY - prevY) * 0.005));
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
      { threshold: 0.02 }
    );
    io.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let strengthT = 1;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (contextLost || document.hidden || !visible) {
        lastTime = now;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (stateRef.current.resetRequested) {
        targetRotX = 0.22;
        targetRotY = -0.35;
        stateRef.current.targetZoom = camera.aspect >= 1.25 ? 8.4 : camera.aspect >= 0.9 ? 9.4 : 11.4;
        stateRef.current.resetRequested = false;
      }

      const targetStrength = stateRef.current.fieldBoost ? 1.0 : 0.28;
      strengthT += (targetStrength - strengthT) * Math.min(1, dt * 4);
      gridMat.uniforms.uStrength.value = strengthT;

      const motion = stateRef.current.playing && !prefersReduced ? 1 : 0;
      elapsed += dt * motion;

      coreMat.uniforms.uTime.value = elapsed;
      haloMat.uniforms.uTime.value = elapsed;
      gridMat.uniforms.uTime.value = elapsed;
      pMat.uniforms.uTime.value = elapsed;

      if (motion > 0) {
        lensGroup.rotation.y += dt * 0.09;
        lensGroup.rotation.z -= dt * 0.035;
        filamentGroup.rotation.y -= dt * 0.055;
        cage.rotation.y += dt * 0.04;
        cage.rotation.x += dt * 0.02;
      }

      camera.position.z += (stateRef.current.targetZoom - camera.position.z) * Math.min(1, dt * 5);

      const finalY = targetRotY + hoverX;
      const finalX = targetRotX + hoverY;
      root.rotation.y += (finalY - root.rotation.y) * Math.min(1, dt * 4.5);
      root.rotation.x += (finalX - root.rotation.x) * Math.min(1, dt * 4.5);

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
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  const zoom = (delta: number) => {
    stateRef.current.targetZoom = Math.max(5.2, Math.min(14.5, stateRef.current.targetZoom + delta));
  };

  return (
    <div className={`relative w-full h-full ${className}`}>
      {webglOk ? (
        <div
          ref={containerRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D Dark Matter Core — drag to orbit"
        />
      ) : (
        <DarkMatterFallback />
      )}

      {/* Subtle instrumentation controls (bottom-right) */}
      <div className="absolute bottom-5 right-4 sm:right-6 lg:right-10 flex items-center gap-1.5 z-20">
        <button
          type="button"
          onClick={() => setFieldBoost((v) => !v)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider border rounded-sm transition-colors ${
            fieldBoost
              ? 'bg-[#10251E]/90 border-[#16C784]/65 text-[#E8EEEC]'
              : 'bg-[#080B0C]/85 border-[#B8C2BF]/18 text-[#87938E] hover:border-[#16C784]/45'
          }`}
          title="Toggle gravitational field curvature depth"
        >
          <Waves className="w-3.5 h-3.5 text-[#16C784]" />
          <span className="hidden sm:inline">{fieldBoost ? 'Field High' : 'Field Low'}</span>
        </button>
        <button
          type="button"
          onClick={() => zoom(-1.0)}
          className="p-1.5 bg-[#080B0C]/85 border border-[#B8C2BF]/18 text-[#B8C2BF] hover:border-[#16C784]/55 rounded-sm transition-colors"
          aria-label="Zoom in"
          title="Zoom in"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => zoom(1.0)}
          className="p-1.5 bg-[#080B0C]/85 border border-[#B8C2BF]/18 text-[#B8C2BF] hover:border-[#16C784]/55 rounded-sm transition-colors"
          aria-label="Zoom out"
          title="Zoom out"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="p-1.5 bg-[#080B0C]/85 border border-[#B8C2BF]/18 text-[#B8C2BF] hover:border-[#16C784]/55 rounded-sm transition-colors"
          aria-label={playing ? 'Pause simulation' : 'Play simulation'}
          title={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => {
            stateRef.current.resetRequested = true;
            setFieldBoost(true);
          }}
          className="p-1.5 bg-[#080B0C]/85 border border-[#B8C2BF]/18 text-[#B8C2BF] hover:border-[#16C784]/55 rounded-sm transition-colors"
          aria-label="Reset camera"
          title="Reset view"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
