import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Compass,
  FolderGit2,
  Send,
  Settings2,
  X,
} from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import {
  AXIOM_FULL_FORM,
  ECOSYSTEM_DIRECTORY,
  askAxiom,
  getSavedProxyUrl,
  saveProxyUrl,
  type AxiomActionLink,
  type AxiomHistoryTurn,
  type AxiomLiveContext,
} from '../../data/axiomEngine';
import { getDepartmentById } from '../../data/departments';
import { getProjectBySlug } from '../../data/projects';

interface MessageEntry {
  id: string;
  role: 'user' | 'axiom';
  text: string;
  meta?: string;
  note?: string;
  actions?: AxiomActionLink[];
}

function renderFormatted(text: string) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
    return (
      <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={j} className="font-semibold text-[#E8EEEC]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return (
              <em key={j} className="italic text-[#B8C2BF]">
                {part.slice(1, -1)}
              </em>
            );
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={j}
                className="rounded-xs bg-[#080B0C] border border-[#B8C2BF]/14 px-1.5 py-0.5 font-mono text-[11px] text-[#42C9E8]"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return <span key={j}>{part}</span>;
        })}
      </p>
    );
  });
}

const QUICK_PROMPTS = [
  'ORION kaun hai?',
  'SCAR kaun hai?',
  'Main kahan hun?',
  'Compare Turbofan vs Rocket',
  'Brayton cycle samjhao',
  'Abhishek ke projects',
];

export const AxiomConsoleModal: React.FC = () => {
  const { route, navigate, axiomOpen, setAxiomOpen, axiomInitialPrompt, clearAxiomPrompt } =
    useNavigation();

  const [tab, setTab] = useState<'inspector' | 'context' | 'ecosystem'>('inspector');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [proxyInput, setProxyInput] = useState(() => getSavedProxyUrl());
  const [proxyStatus, setProxyStatus] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageEntry[]>([
    {
      id: 'welcome',
      role: 'axiom',
      meta: 'AXIOM Core · Live Sync',
      text: `I'm **AXIOM** — **${AXIOM_FULL_FORM}**.\n\nSynced live inside **AETHERON** (created by **Abhishek Jha**). I directly know **ORION**, **SCAR**, **SYNAPSE**, **NEXORA**, and **AERION** — ask anything in English or Hinglish!`,
      actions: [
        { label: 'Explore 10 Projects', route: '/projects' },
        { label: 'Simulation Lab', route: '/simulations' },
        { label: 'SYNAPSE Control', externalUrl: 'https://coder0010-cmd.github.io/synapse/' },
      ],
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const liveContext = useMemo<AxiomLiveContext>(() => {
    if (route.base === '/projects' && route.param) {
      const p = getProjectBySlug(route.param);
      if (p) {
        return {
          route: route.full,
          pageLabel: `${p.title} (${p.code})`,
          summary: `${p.category} — ${p.summary}`,
          specs: p.specs.slice(0, 4).map((s) => ({ label: s.label, value: s.value })),
        };
      }
    }
    if (route.base === '/engineering' && route.param) {
      const d = getDepartmentById(route.param);
      if (d) {
        return {
          route: route.full,
          pageLabel: d.name,
          summary: d.tagline,
          specs: d.metrics,
        };
      }
    }
    if (route.base === '/simulations') {
      return {
        route: route.full,
        pageLabel: route.param ? `Simulation · ${route.param.toUpperCase()}` : 'Simulation Lab (10 Live Models)',
        summary: 'Interactive analytical & numerical physics workbench with real SI equations.',
      };
    }
    const labels: Record<string, { label: string; summary: string }> = {
      '/': {
        label: 'AETHERON Home · Dark Matter Core',
        summary: 'Full-bleed custom GLSL 3D Dark Matter Core visualization (illustrative gravitational halo model), 6 departments, cutaway archive & simulation preview.',
      },
      '/engineering': {
        label: 'Engineering Departments',
        summary: 'Six core disciplines: Aerospace, Mechanical, Electrical, Robotics, Civil, and Computer Engineering.',
      },
      '/projects': {
        label: 'Engineering Project Showcase',
        summary: '10 cutaway hardware & schematic case studies with interactive pins and live calculators.',
      },
      '/science': {
        label: 'Science Exploration',
        summary: 'Physics, Chemistry, Biology, Astronomy, quantum well visualizer & key engineering elements.',
      },
      '/technology': {
        label: 'Future Technology',
        summary: 'Quantum computing, nuclear fusion (Lawson reactivity curve), nanotech, superconductors & advanced materials.',
      },
      '/research': {
        label: 'Research & Knowledge Library',
        summary: 'Analytical trade studies, filterable SI equations library & featured experiments.',
      },
      '/discover': {
        label: 'Innovation & Discoveries Timeline',
        summary: 'Landmark scientific & engineering breakthroughs from 1687 to present.',
      },
    };
    const info = labels[route.base] ?? labels['/'];
    return { route: route.full, pageLabel: info.label, summary: info.summary };
  }, [route]);

  const sendMessage = async (raw: string) => {
    const text = raw.trim();
    if (!text || sending) return;
    setTab('inspector');
    setInput('');
    const userEntry: MessageEntry = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };
    setMessages((prev) => [...prev, userEntry]);
    setSending(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const history: AxiomHistoryTurn[] = messages.slice(-6).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      text: m.text,
    }));

    const reply = await askAxiom(text, history, {
      signal: controller.signal,
      liveContext,
    });

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'axiom',
        text: reply.text,
        meta: reply.mode === 'axiom-core' ? reply.model : 'AXIOM Core · Local',
        note: reply.note,
        actions: reply.actions,
      },
    ]);
    setSending(false);
  };

  useEffect(() => {
    if (axiomOpen && axiomInitialPrompt) {
      const p = axiomInitialPrompt;
      clearAxiomPrompt();
      void sendMessage(p);
    }
    if (axiomOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      abortRef.current?.abort();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [axiomOpen, axiomInitialPrompt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, tab]);

  const handleSaveProxy = () => {
    const ok = saveProxyUrl(proxyInput);
    setProxyStatus(ok ? 'Saved proxy endpoint.' : 'Invalid URL (use HTTPS or localhost).');
    window.setTimeout(() => setProxyStatus(null), 2600);
  };

  return (
    <>
      {/* Always-visible 1-tap AXIOM Floating Launcher (cleared above hero 3D controls) */}
      {!axiomOpen && (
        <button
          type="button"
          onClick={() => setAxiomOpen(true)}
          className="fixed right-4 bottom-20 sm:right-6 sm:bottom-20 z-[60] flex items-center gap-2 px-3.5 py-2 bg-[#10251E]/95 hover:bg-[#16C784] text-[#E8EEEC] hover:text-[#080B0C] border border-[#16C784]/70 rounded-sm shadow-[0_12px_32px_rgba(0,0,0,0.75)] transition-colors group"
          aria-label="Open AXIOM AI Assistant"
        >
          <span className="w-2 h-2 rounded-full bg-[#16C784] group-hover:bg-[#080B0C]" />
          <Bot className="w-4 h-4" />
          <span className="font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
            AXIOM AI
          </span>
        </button>
      )}

      {/* Full AXIOM Console Drawer */}
      {axiomOpen && (
        <div
          className="fixed inset-0 z-[75] flex justify-end bg-[#080B0C]/75"
          onClick={() => setAxiomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="AXIOM AI Console"
        >
          <div
            className="w-full max-w-[460px] h-full bg-[#0D1211] border-l border-[#B8C2BF]/18 flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-[#080B0C] border-b border-[#B8C2BF]/12 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#16C784]" />
                  <span className="font-display font-semibold tracking-[0.18em] text-[14px] text-[#E8EEEC]">
                    AXIOM
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-[#10251E] border border-[#16C784]/40 text-[#16C784] rounded-xs">
                    LIVE SYNC
                  </span>
                </div>
                <p className="font-mono text-[10px] text-[#87938E] truncate mt-0.5">
                  {liveContext.pageLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAxiomOpen(false)}
                className="p-1.5 bg-[#121A17] border border-[#B8C2BF]/16 hover:border-[#16C784]/60 text-[#B8C2BF] rounded-sm"
                aria-label="Close AXIOM"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 3 Tabs (matching NEXORA AXIOM capabilities) */}
            <div className="grid grid-cols-3 border-b border-[#B8C2BF]/12 bg-[#080B0C] font-mono text-[10px] uppercase tracking-[0.15em]">
              {(
                [
                  { id: 'inspector', label: 'Inspector', icon: Bot },
                  { id: 'context', label: 'Context', icon: Compass },
                  { id: 'ecosystem', label: 'Ecosystem', icon: FolderGit2 },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 border-b-2 transition-colors ${
                    tab === id
                      ? 'border-[#16C784] text-[#16C784] bg-[#10251E]/40'
                      : 'border-transparent text-[#87938E] hover:text-[#E8EEEC]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Tab Body */}
            {tab === 'inspector' && (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-sm p-3.5 text-[13px] leading-relaxed border ${
                        m.role === 'user'
                          ? 'ml-8 bg-[#10251E]/75 border-[#16C784]/35 text-[#E8EEEC]'
                          : 'mr-2 bg-[#080B0C] border-[#B8C2BF]/12 text-[#B8C2BF]'
                      }`}
                    >
                      {m.meta && (
                        <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#16C784] mb-1.5">
                          {m.meta}
                        </div>
                      )}
                      {renderFormatted(m.text)}
                      {m.note && (
                        <div className="mt-2 font-mono text-[9.5px] text-[#87938E]">{m.note}</div>
                      )}
                      {m.actions && m.actions.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {m.actions.map((a) =>
                            a.externalUrl ? (
                              <a
                                key={a.label}
                                href={a.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#121A17] hover:bg-[#10251E] border border-[#B8C2BF]/18 hover:border-[#16C784]/55 text-[#E8EEEC] font-mono text-[10px] rounded-xs"
                              >
                                <span>{a.label}</span>
                                <ArrowUpRight className="w-3 h-3 text-[#16C784]" />
                              </a>
                            ) : (
                              <button
                                key={a.label}
                                type="button"
                                onClick={() => {
                                  if (a.route) navigate(a.route);
                                  setAxiomOpen(false);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#10251E] hover:bg-[#16C784] border border-[#16C784]/40 text-[#E8EEEC] hover:text-[#080B0C] font-mono text-[10px] rounded-xs transition-colors"
                              >
                                <span>{a.label}</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                  {sending && (
                    <div className="mr-8 rounded-sm p-3 bg-[#080B0C] border border-[#16C784]/25 font-mono text-[11px] text-[#16C784]">
                      AXIOM Core thinking...
                    </div>
                  )}
                  <div ref={endRef} />
                </div>

                {/* Quick prompts */}
                <div className="px-4 py-2 border-t border-[#B8C2BF]/10 bg-[#080B0C]/60 flex gap-1.5 overflow-x-auto">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="shrink-0 px-2.5 py-1 bg-[#121A17] hover:bg-[#10251E] border border-[#B8C2BF]/14 hover:border-[#16C784]/50 text-[#B8C2BF] font-mono text-[10px] rounded-xs transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Composer */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void sendMessage(input);
                  }}
                  className="p-3 bg-[#080B0C] border-t border-[#B8C2BF]/12 flex items-center gap-2"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask AXIOM about ORION, SCAR, engines, equations..."
                    className="flex-1 bg-[#121A17] border border-[#B8C2BF]/16 focus:border-[#16C784] rounded-sm px-3 py-2 text-[13px] text-[#E8EEEC] placeholder:text-[#87938E] outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || sending}
                    className="p-2 bg-[#16C784] hover:bg-[#19d68e] disabled:opacity-45 text-[#080B0C] rounded-sm transition-colors"
                    aria-label="Send message to AXIOM"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}

            {tab === 'context' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="ae-card rounded-sm p-4 space-y-2">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#16C784]">
                    Active View Context
                  </div>
                  <div className="font-display text-lg font-medium text-[#E8EEEC]">
                    {liveContext.pageLabel}
                  </div>
                  <div className="font-mono text-[11px] text-[#42C9E8]">{liveContext.route}</div>
                  <p className="text-[12px] text-[#87938E] leading-relaxed">{liveContext.summary}</p>
                  {liveContext.specs && (
                    <div className="pt-2 border-t border-[#B8C2BF]/10 space-y-1.5">
                      {liveContext.specs.map((s) => (
                        <div key={s.label} className="flex justify-between gap-2 text-[11px]">
                          <span className="text-[#87938E]">{s.label}</span>
                          <span className="font-mono text-[#E8EEEC] text-right">{s.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Peer AI Network Status */}
                <div className="ae-card rounded-sm p-4 space-y-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#42C9E8]">
                    Peer AI Network (Abhishek Ecosystem)
                  </div>
                  {[
                    { name: 'AXIOM', role: 'Engineering & UI Intelligence (Active here)', state: 'ONLINE', col: '#16C784' },
                    { name: 'ORION', role: 'Security Commander · 18 Defensive Subagents', state: 'PRIVATE', col: '#42C9E8' },
                    { name: 'SCAR', role: 'Local Linux Laptop Autonomous Agent', state: 'PHASE 2', col: '#87938E' },
                  ].map((node) => (
                    <div
                      key={node.name}
                      className="p-2.5 bg-[#080B0C] border border-[#B8C2BF]/12 rounded-xs flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-mono text-[12px] font-semibold text-[#E8EEEC]">
                          {node.name}
                        </div>
                        <div className="text-[11px] text-[#87938E]">{node.role}</div>
                      </div>
                      <span
                        className="font-mono text-[9px] px-1.5 py-0.5 border rounded-xs shrink-0"
                        style={{ color: node.col, borderColor: `${node.col}55` }}
                      >
                        {node.state}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'ecosystem' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Proxy Endpoint Config */}
                <div className="ae-card rounded-sm p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#16C784]">
                    <Settings2 className="w-3.5 h-3.5" />
                    <span>AXIOM Proxy Endpoint</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={proxyInput}
                      onChange={(e) => setProxyInput(e.target.value)}
                      className="flex-1 bg-[#080B0C] border border-[#B8C2BF]/16 rounded-xs px-2.5 py-1.5 font-mono text-[11px] text-[#E8EEEC] outline-none"
                      placeholder="https://..."
                    />
                    <button
                      type="button"
                      onClick={handleSaveProxy}
                      className="px-3 py-1.5 bg-[#10251E] border border-[#16C784]/45 text-[#16C784] font-mono text-[10px] uppercase rounded-xs hover:bg-[#16C784] hover:text-[#080B0C]"
                    >
                      Save
                    </button>
                  </div>
                  {proxyStatus && (
                    <div className="font-mono text-[10px] text-[#42C9E8]">{proxyStatus}</div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#87938E]">
                    Connected Platforms ({ECOSYSTEM_DIRECTORY.length})
                  </div>
                  {ECOSYSTEM_DIRECTORY.map((item) => (
                    <a
                      key={item.name}
                      href={item.liveUrl ?? item.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block ae-card rounded-sm p-3 hover:border-[#16C784]/50 transition-colors group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-[14px] font-medium text-[#E8EEEC] group-hover:text-[#16C784]">
                          {item.title}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#87938E] group-hover:text-[#16C784]" />
                      </div>
                      <div className="font-mono text-[9.5px] text-[#42C9E8] uppercase mt-0.5">
                        {item.category}
                      </div>
                      <p className="text-[11.5px] text-[#87938E] mt-1 line-clamp-2">
                        {item.description}
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
