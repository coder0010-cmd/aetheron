import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import { AetheronMark } from './Navbar';
import { DEPARTMENTS } from '../../data/departments';

export const Footer: React.FC = () => {
  const { navigate } = useNavigation();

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
              Independent digital engineering institute created by{' '}
              <a
                href="https://github.com/coder0010-cmd"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#E8EEEC] hover:text-[#16C784] font-medium transition-colors"
              >
                Abhishek
              </a>{' '}
              — exploring propulsion, mechanics, electrical systems, robotics, civil
              infrastructure, computing, and fundamental science.
            </p>
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#16C784]">
              Precision · Intelligence · Engineering Excellence
            </p>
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

          {/* Platform */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B8C2BF]">
              Institute
            </h3>
            <ul className="space-y-2">
              {[
                { label: 'Projects Showcase', path: '/projects' },
                { label: 'Simulation Lab', path: '/simulations' },
                { label: 'Science Archive', path: '/science' },
                { label: 'Future Technology', path: '/technology' },
                { label: 'R&D & Library', path: '/research' },
                { label: 'Discover Timeline', path: '/discover' },
              ].map((l) => (
                <li key={l.path}>
                  <button
                    type="button"
                    onClick={() => navigate(l.path)}
                    className="text-[13px] text-[#87938E] hover:text-[#16C784] transition-colors inline-flex items-center gap-1"
                  >
                    <span>{l.label}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Accuracy notice */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B8C2BF]">
              Scientific Integrity
            </h3>
            <div className="p-4 bg-[#0D1211] border border-[#B8C2BF]/12 rounded-sm space-y-2">
              <p className="text-[12px] leading-relaxed text-[#87938E]">
                Interactive simulations execute real analytical or numerical physics models with
                explicitly stated simplifications. Hardware specs represent typical class ranges
                for education — not certified manufacturer CAD data.
              </p>
              <div className="font-mono text-[10px] text-[#42C9E8] uppercase tracking-wider">
                SI Units · Verified Equations
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#B8C2BF]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] text-[#87938E]">
          <span>
            © 2026 AETHERON · Created by{' '}
            <a
              href="https://github.com/coder0010-cmd"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#16C784] hover:underline"
            >
              Abhishek
            </a>
          </span>
          <span>Standalone Engineering Platform</span>
        </div>
      </div>
    </footer>
  );
};
