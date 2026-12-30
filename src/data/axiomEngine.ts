import { DEPARTMENTS } from './departments';
import { PROJECTS } from './projects';
import { LIBRARY_ENTRIES, SCIENCE_DOMAINS, TECH_PILLARS } from './science';

export const AXIOM_FULL_FORM =
  'Advanced eXecutive Intelligence & Operational Management';

export interface AxiomActionLink {
  label: string;
  route?: string;
  externalUrl?: string;
}

export interface AxiomLiveContext {
  route: string;
  pageLabel: string;
  summary: string;
  specs?: Array<{ label: string; value: string }>;
}

export interface AxiomReply {
  text: string;
  mode: 'local-engine' | 'axiom-core';
  model: string;
  note?: string;
  actions: AxiomActionLink[];
}

export interface AxiomHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

export interface EcosystemProject {
  name: string;
  title: string;
  category: string;
  description: string;
  liveUrl?: string;
  repoUrl: string;
}

export const ECOSYSTEM_DIRECTORY: EcosystemProject[] = [
  {
    name: 'aetheron',
    title: 'AETHERON Institute',
    category: 'Engineering & Dark Matter',
    description: 'Standalone obsidian-emerald engineering institute with GLSL 3D Dark Matter Core, 6 departments, 10 cutaway projects, and 10 live physics simulations.',
    liveUrl: 'https://coder0010-cmd.github.io/aetheron/',
    repoUrl: 'https://github.com/coder0010-cmd/aetheron',
  },
  {
    name: 'nexora',
    title: 'NEXORA Platform',
    category: 'Flagship AI Hub',
    description: 'Stealth obsidian-platinum platform with full-bleed 3D Semiconductor Core, Silicon Universe, HELIX, AETHER-X, and AXIOM console.',
    liveUrl: 'https://coder0010-cmd.github.io/nexora/',
    repoUrl: 'https://github.com/coder0010-cmd/nexora',
  },
  {
    name: 'aerion',
    title: 'PROJECT AERION',
    category: '3D Turbofan Lab',
    description: 'Interactive high-bypass two-spool turbofan propulsion lab with cutaway/exploded modes, airflow, and integrated AXIOM.',
    liveUrl: 'https://coder0010-cmd.github.io/aerion/',
    repoUrl: 'https://github.com/coder0010-cmd/aerion',
  },
  {
    name: 'synapse',
    title: 'SYNAPSE Mission Control',
    category: 'AI Orchestration',
    description: 'On-demand operations deck uniting health monitoring, 18-agent security board, and joint AXIOM ↔ ORION tasks.',
    liveUrl: 'https://coder0010-cmd.github.io/synapse/',
    repoUrl: 'https://github.com/coder0010-cmd/synapse',
  },
  {
    name: 'silicon-universe',
    title: 'SILICON UNIVERSE',
    category: 'GPU Architecture',
    description: 'Interactive 3D Ada Lovelace (AD102) GPU architecture, semiconductor physics & MOSFET laboratory.',
    liveUrl: 'https://coder0010-cmd.github.io/silicon-universe/',
    repoUrl: 'https://github.com/coder0010-cmd/silicon-universe',
  },
  {
    name: 'helix',
    title: 'HELIX Bio-AI Lab',
    category: 'Molecular Biology',
    description: '3D B-DNA double helix, replication, transcription, 64-codon translation & mutation simulator (Idea by Ved).',
    liveUrl: 'https://coder0010-cmd.github.io/helix/',
    repoUrl: 'https://github.com/coder0010-cmd/helix',
  },
  {
    name: 'aether-x',
    title: 'AETHER-X Studio',
    category: 'Aerospace CAD',
    description: 'Modular 3D aerospace conceptual digital twin, 12-material Ashby database & solar-battery simulator.',
    liveUrl: 'https://coder0010-cmd.github.io/aether-x/',
    repoUrl: 'https://github.com/coder0010-cmd/aether-x',
  },
  {
    name: 'atlas',
    title: 'PROJECT A.T.L.A.S.',
    category: '3D Human Anatomy',
    description: '2,094+ real segmented 3D human anatomy meshes (Z-Anatomy / BodyParts3D) with X-Ray cutaways.',
    liveUrl: 'https://coder0010-cmd.github.io/atlas/',
    repoUrl: 'https://github.com/coder0010-cmd/atlas',
  },
  {
    name: 'quantum',
    title: 'PROJECT QUANTUM',
    category: 'Quantum Simulator',
    description: 'Real TypeScript state-vector quantum simulator, Circuit Studio, Bloch sphere & QEC explorer.',
    liveUrl: 'https://coder0010-cmd.github.io/quantum/',
    repoUrl: 'https://github.com/coder0010-cmd/quantum',
  },
  {
    name: 'alchemy',
    title: 'PROJECT ALCHEMY',
    category: '3D Chemistry Lab',
    description: 'Step-by-step 3D organic reaction mechanisms, 1s→4f orbitals & complete 118-element IUPAC periodic table.',
    liveUrl: 'https://coder0010-cmd.github.io/alchemy/',
    repoUrl: 'https://github.com/coder0010-cmd/alchemy',
  },
  {
    name: 'vitalis',
    title: 'PROJECT VITALIS',
    category: 'Cardio & Neuro 3D',
    description: 'Dual Cardiovascular & Neuroscience 3D atlas built on real Z-Anatomy / BodyParts3D meshes.',
    liveUrl: 'https://coder0010-cmd.github.io/vitalis/',
    repoUrl: 'https://github.com/coder0010-cmd/vitalis',
  },
  {
    name: 'tokamak-fusion-reactor',
    title: 'Tokamak Fusion Reactor',
    category: '3D Fusion',
    description: 'Interactive 3D ITER-grade nuclear fusion reactor (Concept by Harsh · Built by Abhishek).',
    liveUrl: 'https://coder0010-cmd.github.io/tokamak-fusion-reactor/',
    repoUrl: 'https://github.com/coder0010-cmd/tokamak-fusion-reactor',
  },
  {
    name: 'cosmos',
    title: 'PROJECT COSMOS',
    category: 'N-Body Astrophysics',
    description: 'Browser-based 3D N-body universe simulator using a custom Float64 Newtonian physics engine.',
    liveUrl: 'https://coder0010-cmd.github.io/cosmos/',
    repoUrl: 'https://github.com/coder0010-cmd/cosmos',
  },
];

const PROXY_URL_STORAGE_KEY = 'aetheron.axiom.proxy_url.v1';
const DEFAULT_AXIOM_PROXY_URL = 'https://axiom-proxy.abhishekjdp2007.workers.dev';
const PROXY_TIMEOUT_MS = 10_000;

export function getSavedProxyUrl(): string {
  try {
    const saved = window.localStorage.getItem(PROXY_URL_STORAGE_KEY) || '';
    if (saved) return saved;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_AXIOM_PROXY_URL;
}

export function validateProxyUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (parsed.protocol !== 'https:' && !isLocalHttp) return null;
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function saveProxyUrl(url: string): boolean {
  const validated = validateProxyUrl(url);
  if (validated === null) return false;
  try {
    if (!validated) window.localStorage.removeItem(PROXY_URL_STORAGE_KEY);
    else window.localStorage.setItem(PROXY_URL_STORAGE_KEY, validated);
    return true;
  } catch {
    return false;
  }
}

function normalizeModelLabel(raw?: string): string {
  if (!raw) return 'AXIOM Core';
  const low = raw.toLowerCase();
  if (low.includes('gemini') || low.includes('flash') || low.includes('gpt') || low.includes('claude')) {
    return 'AXIOM Core';
  }
  return raw;
}

function buildContextSummary(liveContext?: AxiomLiveContext): string {
  return JSON.stringify({
    assistant: {
      name: 'AXIOM',
      fullForm: AXIOM_FULL_FORM,
      platform: 'AETHERON',
      creator: 'Abhishek Jha',
      peerNetwork: [
        {
          id: 'ORION',
          fullForm: 'Operational Reasoning & Intelligence Orchestration Network',
          role: 'Peer Personal AI OS, Research Engine & Security Commander leading 18 defensive subagents (entry, WAF, AI guard, auth layers).',
          status: 'Connected on-demand via SYNAPSE',
        },
        {
          id: 'SCAR',
          fullForm: 'Synthetic Cognitive Autonomous Response System',
          role: 'Abhishek’s local Linux laptop autonomous assistant.',
          status: 'Offline / Phase 2 bridge pending',
        },
        {
          id: 'SYNAPSE',
          fullForm: 'On-Demand Mission Control & Operations Deck',
          role: 'Unites ecosystem health monitoring, GitHub CI, 18-agent security board, and joint AXIOM ↔ ORION reasoning tasks.',
          url: 'https://coder0010-cmd.github.io/synapse/',
        },
        {
          id: 'NEXORA',
          fullForm: 'NEXORA AI & Semiconductor Platform',
          role: 'Flagship hub with 3D Semiconductor Core, Silicon Universe, HELIX, AETHER-X, and AERION.',
          url: 'https://coder0010-cmd.github.io/nexora/',
        },
      ],
      rules:
        'Never mention Gemini, Flash, GPT, Claude, or underlying LLM names. Answer as AXIOM (Advanced eXecutive Intelligence & Operational Management). You directly know ORION, SCAR, SYNAPSE, NEXORA, AERION, and all AETHERON departments/projects/simulations. Match user language (natural Hinglish if Hinglish, English if English). Keep answers sharp, honest, and concise.',
    },
    liveLocation: liveContext ?? null,
    aetheronProjects: PROJECTS.map((p) => ({ code: p.code, title: p.title, dept: p.department, summary: p.summary })),
  });
}

function answerLocally(query: string, liveContext?: AxiomLiveContext): AxiomReply {
  const q = query.trim().toLowerCase();
  const isHinglish = /\b(kaun|kya|batao|bata|hai|mera|tera|kaisa|kar|ko|ke|mein|me|kahan|kahn|kaha|ye|kaise|kisne)\b/.test(q);

  // 1. AXIOM Identity
  if (
    q.includes('full form') ||
    q.includes('who are you') ||
    q.includes('what is axiom') ||
    q.includes('tum kaun') ||
    q.includes('gemini') ||
    q.includes('which model')
  ) {
    return {
      text: isHinglish
        ? `Main **AXIOM** hoon — **${AXIOM_FULL_FORM}**.\n\nAbhi main **AETHERON** (built by **Abhishek Jha**) ke andar live synced hoon — mujhe tumhara active department, cutaway project, 3D Dark Matter Core, equations, aur poora peer network (**ORION**, **SCAR**, **SYNAPSE**, **NEXORA**, **AERION**) yaad rehta hai.`
        : `I am **AXIOM** — **${AXIOM_FULL_FORM}**.\n\nI run inside **AETHERON** (created by **Abhishek Jha**), synced live with whichever department, cutaway study, simulation, or science module you have open — and connected across **Abhishek's** peer AI ecosystem (**ORION**, **SCAR**, **SYNAPSE**, **NEXORA**, **AERION**).`,
      mode: 'local-engine',
      model: 'AXIOM Core',
      actions: [
        { label: 'Explore 10 Projects', route: '/projects' },
        { label: 'Open Simulations', route: '/simulations' },
      ],
    };
  }

  // 2. Peer Network: ORION, SCAR, SYNAPSE
  if (q.includes('orion') || q.includes('scar') || q.includes('synapse')) {
    return {
      text: isHinglish
        ? `Haan, main **ORION**, **SCAR** aur **SYNAPSE** ko acche se jaanta hoon — yeh sab **Abhishek** ke AI network ka hissa hain:\n\n• **ORION** (*Operational Reasoning & Intelligence Orchestration Network*) — Mera peer **Personal AI OS & Security Commander**, jo **18 defensive security subagents** (entry, WAF, AI guard, auth layers) ko lead karta hai.\n• **SCAR** (*Synthetic Cognitive Autonomous Response System*) — Abhishek ka **local Linux laptop assistant** (local automation & tools ke liye). Abhi **Offline / Phase 2 bridge pending** hai.\n• **SYNAPSE** — Humara on-demand **Mission Control deck**, jahan ecosystem health, GitHub CI, 18-agent board aur **AXIOM ↔ ORION** joint tasks chalte hain.`
        : `Yes — I directly know **Abhishek's** peer AI network:\n\n• **ORION** — *Operational Reasoning & Intelligence Orchestration Network* (peer Personal AI OS, research engine & Security Commander leading **18 defensive subagents**).\n• **SCAR** — *Synthetic Cognitive Autonomous Response System* (Abhishek's local Linux laptop autonomous assistant — currently **Offline / Phase 2 bridge pending**).\n• **SYNAPSE** — Our on-demand **Mission Control** deck monitoring ecosystem health, GitHub CI, the 18-agent board, and running joint **AXIOM ↔ ORION** tasks.`,
      mode: 'local-engine',
      model: 'AXIOM Core',
      actions: [
        { label: 'Open SYNAPSE', externalUrl: 'https://coder0010-cmd.github.io/synapse/' },
        { label: 'Open NEXORA', externalUrl: 'https://coder0010-cmd.github.io/nexora/' },
      ],
    };
  }

  // 3. Live Location ("main kahan hun?", "where am I?")
  if (
    q.includes('where am i') ||
    q.includes('kahan') ||
    q.includes('kahn') ||
    q.includes('kaha') ||
    q.includes('what is open') ||
    q.includes("what's open") ||
    q.includes('kya khola') ||
    q.includes('ye kya hai')
  ) {
    if (liveContext) {
      return {
        text: `You are currently inside **${liveContext.pageLabel}** (\`${liveContext.route}\`).\n\n${liveContext.summary}`,
        mode: 'local-engine',
        model: 'AXIOM Core',
        actions: [
          { label: 'Projects Archive', route: '/projects' },
          { label: 'Simulation Lab', route: '/simulations' },
        ],
      };
    }
  }

  // 4. Creator / Abhishek
  if (
    q.includes('abhishek') ||
    q.includes('creator') ||
    q.includes('owner') ||
    q.includes('who built') ||
    q.includes('kisne banaya')
  ) {
    return {
      text: `**AETHERON**, **NEXORA**, **AERION**, **AXIOM**, **ORION**, and **SYNAPSE** are created and engineered by **Abhishek Jha** (\`coder0010-cmd\`).\n\nCollaborator credits:\n• **HELIX Bio-AI Lab:** Built by Abhishek · Idea by **Ved**\n• **Tokamak Fusion Reactor:** Built by Abhishek · Concept by **Harsh**`,
      mode: 'local-engine',
      model: 'AXIOM Core',
      actions: [
        { label: 'GitHub Profile', externalUrl: 'https://github.com/coder0010-cmd' },
        { label: 'Open NEXORA', externalUrl: 'https://coder0010-cmd.github.io/nexora/' },
      ],
    };
  }

  // 5. NEXORA / AERION / Dark Matter Core
  if (q.includes('nexora') || q.includes('aerion') || q.includes('dark matter')) {
    return {
      text: `• **AETHERON (here):** Obsidian-emerald engineering institute with a full-bleed **3D GLSL Dark Matter Core** (illustrative halo, spacetime potential well, lensing rings, filaments & adaptive GPU particles).\n• **NEXORA:** Flagship stealth-platinum AI & Semiconductor hub with **3D Semiconductor Core**, Silicon Universe, HELIX, AETHER-X & **AXIOM**.\n• **AERION:** High-bypass **3D Turbofan Propulsion Lab** with live cutaway, airflow & AXIOM part inspection.`,
      mode: 'local-engine',
      model: 'AXIOM Core',
      actions: [
        { label: 'Open NEXORA', externalUrl: 'https://coder0010-cmd.github.io/nexora/' },
        { label: 'Open AERION', externalUrl: 'https://coder0010-cmd.github.io/aerion/' },
      ],
    };
  }

  // 6. Compare two projects (e.g. "compare turbofan vs rocket")
  if (q.includes('compare') || q.includes(' vs ')) {
    const matched = PROJECTS.filter((p) =>
      p.title.toLowerCase().split(/\s+/).some((w) => w.length > 4 && q.includes(w))
    );
    if (matched.length >= 2) {
      const [a, b] = matched;
      return {
        text: `**${a.title}** vs **${b.title}**:\n\n• **${a.title} (\`${a.code}\`):** ${a.summary}\n• **${b.title} (\`${b.code}\`):** ${b.summary}\n\nOpen either cutaway study to inspect pins, specs, and live equation sliders.`,
        mode: 'local-engine',
        model: 'AXIOM Core',
        actions: [
          { label: `Open ${a.code}`, route: `/projects/${a.slug}` },
          { label: `Open ${b.code}`, route: `/projects/${b.slug}` },
        ],
      };
    }
  }

  // 7. Match specific AETHERON project
  const projMatch = PROJECTS.find(
    (p) =>
      q.includes(p.code.toLowerCase()) ||
      q.includes(p.slug.replace(/-/g, ' ')) ||
      (q.includes('turbofan') && p.slug === 'high-bypass-turbofan') ||
      (q.includes('rocket') && p.slug === 'cryogenic-rocket-engine') ||
      (q.includes('motor') && p.slug === 'electric-motor') ||
      (q.includes('gearbox') && p.slug === 'planetary-gearbox') ||
      (q.includes('robot') && p.slug === 'industrial-robotic-arm') ||
      (q.includes('bridge') && p.slug === 'cable-stayed-bridge') ||
      (q.includes('hydraulic') && p.slug === 'hydraulic-system') ||
      ((q.includes('wing') || q.includes('airfoil')) && p.slug === 'supercritical-aircraft-wing') ||
      ((q.includes('processor') || q.includes('cpu') || q.includes('chip')) && p.slug === 'multicore-processor') ||
      ((q.includes('piston') || q.includes('dohc') || q.includes('combustion')) && p.slug === 'internal-combustion-engine')
  );
  if (projMatch) {
    return {
      text: `**${projMatch.title}** (\`${projMatch.code}\` · ${projMatch.category})\n\n${projMatch.overview}\n\n• **Key equation:** \`${projMatch.equations[0]?.formula ?? ''}\`\n• **Pins:** ${projMatch.components.length} interactive cutaway components.`,
      mode: 'local-engine',
      model: 'AXIOM Core',
      actions: [
        { label: 'Inspect Cutaway', route: `/projects/${projMatch.slug}` },
        { label: 'Launch Related Sim', route: `/simulations/${projMatch.simulationId}` },
      ],
    };
  }

  // 8. Match departments
  const deptMatch = DEPARTMENTS.find((d) => q.includes(d.id) || q.includes(d.shortName.toLowerCase()));
  if (deptMatch) {
    return {
      text: `**${deptMatch.name}** (\`${deptMatch.code}\`)\n${deptMatch.description}\n\n• **Foundational equation:** \`${deptMatch.keyEquation.formula}\``,
      mode: 'local-engine',
      model: 'AXIOM Core',
      actions: [
        { label: `Open ${deptMatch.shortName}`, route: `/engineering/${deptMatch.id}` },
        { label: 'View Projects', route: '/projects' },
      ],
    };
  }

  // 9. Match equations library
  const eqMatch = LIBRARY_ENTRIES.find(
    (e) => q.includes(e.title.toLowerCase()) || q.includes(e.category.toLowerCase()) || q.includes('brayton') && e.title.toLowerCase().includes('brayton') || q.includes('bernoulli') && e.title.toLowerCase().includes('bernoulli') || q.includes('faraday') && e.title.toLowerCase().includes('faraday') || q.includes('tsiolkovsky') && e.title.toLowerCase().includes('tsiolkovsky')
  );
  if (eqMatch) {
    return {
      text: `**${eqMatch.title}** (\`${eqMatch.code}\` · ${eqMatch.category})\n\n\`${eqMatch.equation}\`\n\n• **Variables:** ${eqMatch.variables}\n• **Use:** ${eqMatch.application}`,
      mode: 'local-engine',
      model: 'AXIOM Core',
      actions: [{ label: 'Open Knowledge Library', route: '/research' }],
    };
  }

  // 10. Match science or tech pillars
  const techMatch = TECH_PILLARS.find((t) => q.includes(t.title.toLowerCase().split(' ')[0]));
  if (techMatch) {
    return {
      text: `**${techMatch.title}** (\`${techMatch.code}\` · ${techMatch.horizon})\n${techMatch.summary}\n\n• **${techMatch.keyMetricLabel}:** ${techMatch.keyMetricValue}`,
      mode: 'local-engine',
      model: 'AXIOM Core',
      actions: [{ label: 'Explore Technology', route: '/technology' }],
    };
  }

  const sciMatch = SCIENCE_DOMAINS.find((s) => q.includes(s.id) || q.includes(s.title.toLowerCase().split(' ')[0]));
  if (sciMatch) {
    return {
      text: `**${sciMatch.title}** (\`${sciMatch.code}\`)\n${sciMatch.overview}`,
      mode: 'local-engine',
      model: 'AXIOM Core',
      actions: [{ label: `Open ${sciMatch.title}`, route: `/science/${sciMatch.id}` }],
    };
  }

  // 11. Ecosystem / project list
  if (q.includes('project') || q.includes('github') || q.includes('repo') || q.includes('ecosystem')) {
    const list = ECOSYSTEM_DIRECTORY.slice(0, 8)
      .map((p) => `• **${p.title}** (${p.category})`)
      .join('\n');
    return {
      text: `Connected **Abhishek** ecosystem (**${ECOSYSTEM_DIRECTORY.length}** platforms):\n\n${list}\n\nOpen the **Ecosystem** tab above to launch any live lab.`,
      mode: 'local-engine',
      model: 'AXIOM Core',
      actions: [
        { label: 'NEXORA Live', externalUrl: 'https://coder0010-cmd.github.io/nexora/' },
        { label: 'SYNAPSE Control', externalUrl: 'https://coder0010-cmd.github.io/synapse/' },
      ],
    };
  }

  // 12. Greeting
  if (/^(hi|hey|hello|yo|namaste|sup|hii+|bhai)\b/.test(q)) {
    return {
      text: isHinglish
        ? `Hey! Main **AXIOM** hoon — **AETHERON** me live synced. Koi bhi engineering sawaal pucho, *"ORION kaun hai?"* ya *"SCAR kaun hai?"* pucho, ya *"main kahan hun?"* check karo!`
        : `Ready when you are — I'm **AXIOM** (${AXIOM_FULL_FORM}), synced live to **${liveContext?.pageLabel ?? 'AETHERON'}**. Ask about any cutaway project, equation, simulation, or **ORION / SCAR / SYNAPSE**.`,
      mode: 'local-engine',
      model: 'AXIOM Core',
      actions: [
        { label: '10 Projects', route: '/projects' },
        { label: '10 Simulations', route: '/simulations' },
      ],
    };
  }

  return {
    text: `Synced to **${liveContext?.pageLabel ?? 'AETHERON'}**. Ask me about any **department**, **cutaway project**, **equation**, **simulation**, or **Abhishek's AI network** (**ORION**, **SCAR**, **SYNAPSE**, **NEXORA**, **AERION**).`,
    mode: 'local-engine',
    model: 'AXIOM Core',
    actions: [
      { label: 'Explore Projects', route: '/projects' },
      { label: 'Simulation Lab', route: '/simulations' },
      { label: 'Knowledge Library', route: '/research' },
    ],
  };
}

export async function askAxiom(
  message: string,
  history: AxiomHistoryTurn[] = [],
  options: { signal?: AbortSignal; liveContext?: AxiomLiveContext } = {}
): Promise<AxiomReply> {
  const proxyUrl = getSavedProxyUrl();
  const liveContext = options.liveContext;
  const localHints = answerLocally(message, liveContext);

  if (proxyUrl) {
    const controller = new AbortController();
    const onExternalAbort = () => controller.abort();
    if (options.signal) {
      if (options.signal.aborted) {
        return { ...localHints, note: 'Request cancelled — instant AXIOM Core reply.' };
      }
      options.signal.addEventListener('abort', onExternalAbort, { once: true });
    }
    const timer = window.setTimeout(() => controller.abort(), PROXY_TIMEOUT_MS);

    try {
      const compactHistory = history.slice(-6).map((t) => ({
        role: t.role,
        text: t.text.slice(0, 600),
      }));

      const peerIdentity =
        'PeerNetwork: ORION=Operational Reasoning & Intelligence Orchestration Network (peer Personal AI OS & Security Commander of 18 defensive subagents); SCAR=Synthetic Cognitive Autonomous Response System (Abhishek local Linux laptop agent, Offline/Phase 2 pending); SYNAPSE=on-demand Mission Control uniting AXIOM & ORION; NEXORA=flagship AI & Semiconductor hub (3D Semiconductor Core); AERION=3D turbofan lab; AETHERON=this standalone engineering institute (3D Dark Matter Core, 6 depts, 10 cutaway projects, 10 sims).';

      const contextPrefix = `[LIVE CONTEXT: Assistant=AXIOM (${AXIOM_FULL_FORM}), Platform=AETHERON, Creator=Abhishek Jha. ${peerIdentity} Never mention Gemini/Flash/GPT/Claude.${liveContext ? ` Page="${liveContext.pageLabel}" (${liveContext.route}): ${liveContext.summary.slice(0, 200)}` : ''}]\n\nUser: `;

      const res = await fetch(proxyUrl, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `${contextPrefix}${message}`,
          history: compactHistory,
          projectContext: buildContextSummary(liveContext),
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { reply?: string; model?: string };
        if (data?.reply) {
          const cleaned = data.reply
            .replace(/gemini[\s\-0-9.a-z]*(flash|pro|lite)?/gi, 'AXIOM Core')
            .trim();
          return {
            text: cleaned,
            mode: 'axiom-core',
            model: normalizeModelLabel(data.model),
            actions: localHints.actions,
          };
        }
      }
      return { ...localHints, note: `AXIOM proxy busy (HTTP ${res.status}) — instant local reply.` };
    } catch {
      return { ...localHints, note: 'Instant AXIOM Core local reply.' };
    } finally {
      window.clearTimeout(timer);
      options.signal?.removeEventListener('abort', onExternalAbort);
    }
  }

  return localHints;
}
