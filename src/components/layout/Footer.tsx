import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import { AetheronMark } from './Navbar';
import { DEPARTMENTS } from '../../data/departments';

const CONNECTED_PLATFORMS = [
  { label: 'ANTHROX Group', href: 'https://coder0010-cmd.github.io/anthrox/' },
  { label: 'NEXORA Platform', href: 'https://coder0010-cmd.github.io/nexora/' },
  { label: 'PROJECT AERION', href: 'https://coder0010-cmd.github.io/aerion/' },
  { label: 'PROJECT QUANTUM', href: 'https://coder0010-cmd.github.io/quantum/' },
  { label: 'PROJECT ALCHEMY', href: 'https://coder0010-cmd.github.io/alchemy/' },
  { label: 'PROJECT COSMOS', href: 'https://coder0010-cmd.github.io/cosmos/' },
  { label: 'Tokamak Reactor', href: 'https://coder0010-cmd.github.io/tokamak-fusion-reactor/' },
  { label: 'Founder Portfolio', href: 'https://coder0010-cmd.github.io/abhishek-jha-portfolio/' },
];

export const Footer: React.FC = () => {
  const { navigate, setAxiomOpen } = useNavigation();

  return (
    <footer className="bg-[#080B0C] border-t border-[#B8C2BF]/12 mt-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5"
            >
              <AetheronMark className="w-6 h-6" />
              <span className="font-display font-semibold tracking-[0.22em] text-[16px] text-[#E8EEEC]">
                AETHERON
              </span>
            </button>
            <p className="text-[13px] leading-relaxed text-[#87938E] max-w-sm">
              Engineering &amp; science institute under{' '}
              <a
                href="https://coder0010-cmd.github.io/anthrox/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#E8EEEC] hover:text-[#16C784] font-medium transition-colors"
              >
                ANTHROX
              </a>
              , built by{' '}
              <a
                href="https://github.com/coder0010-cmd"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#E8EEEC] hover:text-[#16C784] font-medium transition-colors"
              >
                Abhishek Jha
              </a>{' '}
              — featuring a 3D Dark Matter Core, 6 departments, 10 cutaway projects, 10 live
              physics simulations, and integrated AXIOM AI.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#16C784]">
                Precision · Intelligence · Excellence
              </p>
              <button
                type="button"
                onClick={() => setAxiomOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xs border border-[#16C784]/40 bg-[#16C784]/10 px-2.5 py-1 font-mono text-[10px] text-[#16C784] uppercase tracking-wider hover:bg-[#16C784] hover:text-[#080B0C] transition-colors"
              >
                <Sparkles className="w-3 h-3" />
                <span>Ask AXIOM</span>
              </button>
            </div>
          </div>

          {/* Departments */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B8C2BF]">
              Engineering Departments
            </h3>
            <ul className="space-y-2">
              {DEPARTMENTS.map((dept) => (
                <li key={dept.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/engineering/${dept.id}`)}
                    className="text-[13px] text-[#87938E] hover:text-[#16C784] transition-colors flex items-center gap-1"
                  >
                    <span>{dept.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Connected Platforms */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B8C2BF]">
              Connected Labs &amp; Group
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
              {CONNECTED_PLATFORMS.map((p) => (
                <li key={p.label}>
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] text-[#87938E] hover:text-[#16C784] transition-colors inline-flex items-center gap-1"
                  >
                    <span>{p.label}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Institute & Integrity */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B8C2BF]">
              Institute
            </h3>
            <ul className="space-y-2">
              {[
                { label: 'Projects Showcase', path: '/projects' },
                { label: 'Simulation Lab', path: '/simulations' },
                { label: 'Science Archive', path: '/science' },
                { label: 'Future Tech', path: '/technology' },
                { label: 'R&D Library', path: '/research' },
                { label: 'Discover', path: '/discover' },
              ].map((l) => (
                <li key={l.path}>
                  <button
                    type="button"
                    onClick={() => navigate(l.path)}
                    className="text-[13px] text-[#87938E] hover:text-[#16C784] transition-colors inline-flex items-center gap-1"
                  >
                    <span>{l.label}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="pt-2 font-mono text-[10px] text-[#42C9E8] uppercase tracking-wider">
              SI Units · Educational Models
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#B8C2BF]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] text-[#87938E]">
          <span>
            © 2026 AETHERON · Part of ANTHROX Group · Built by{' '}
            <a
              href="https://github.com/coder0010-cmd"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#16C784] hover:underline"
            >
              Abhishek Jha
            </a>
          </span>
          <span>AXIOM Integrated · Updated Dec 2026</span>
        </div>
      </div>
    </footer>
  );
};
