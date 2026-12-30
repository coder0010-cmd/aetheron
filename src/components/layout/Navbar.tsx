import React, { useState, useRef, useEffect } from 'react';
import { Bot, ChevronDown, Menu, Search, X } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import { DEPARTMENTS } from '../../data/departments';
import { SCIENCE_DOMAINS } from '../../data/science';

const PRIMARY_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Engineering', path: '/engineering', dropdown: 'engineering' as const },
  { label: 'Science', path: '/science', dropdown: 'science' as const },
  { label: 'Technology', path: '/technology' },
  { label: 'Projects', path: '/projects' },
  { label: 'Simulations', path: '/simulations' },
  { label: 'Research', path: '/research' },
  { label: 'Discover', path: '/discover' },
];

export const AetheronMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path
      d="M32 8L54 52H43L32 29L21 52H10L32 8Z"
      fill="none"
      stroke="#16C784"
      strokeWidth="3.2"
      strokeLinejoin="miter"
    />
    <path d="M21 43H43" stroke="#B8C2BF" strokeWidth="2.6" />
    <circle cx="32" cy="29" r="3" fill="#42C9E8" />
  </svg>
);

export const Navbar: React.FC = () => {
  const { route, navigate, setSearchOpen, openAxiom } = useNavigation();
  const [openMenu, setOpenMenu] = useState<'engineering' | 'science' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleNav = (path: string) => {
    navigate(path);
    setOpenMenu(null);
    setMobileOpen(false);
  };

  return (
    <header
      ref={navRef}
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 border-b ${
        scrolled
          ? 'bg-[#080B0C]/95 border-[#B8C2BF]/14'
          : 'bg-[#080B0C]/80 border-[#B8C2BF]/8'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="flex items-center gap-2.5 shrink-0 group"
          aria-label="AETHERON Home"
        >
          <AetheronMark className="w-6 h-6 transition-transform duration-300 group-hover:scale-105" />
          <div className="flex flex-col items-start leading-none">
            <span className="font-display font-semibold tracking-[0.22em] text-[15px] text-[#E8EEEC]">
              AETHERON
            </span>
            <span className="font-mono text-[9px] tracking-[0.24em] text-[#87938E] uppercase hidden sm:block mt-0.5">
              Engineering Institute
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
          {PRIMARY_LINKS.map((item) => {
            const isActive =
              item.path === '/' ? route.base === '/' : route.base === item.path;

            if (item.dropdown) {
              const isOpen = openMenu === item.dropdown;
              return (
                <div key={item.path} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(isOpen ? null : item.dropdown!)}
                    className={`flex items-center gap-1 px-3 py-2 text-[13px] font-medium tracking-wide rounded-sm transition-colors ${
                      isActive || isOpen
                        ? 'text-[#16C784]'
                        : 'text-[#B8C2BF] hover:text-[#E8EEEC]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full mt-2 w-[360px] bg-[#0D1211] border border-[#B8C2BF]/16 rounded-sm shadow-2xl p-2 z-50">
                      <div className="px-3 py-1.5 flex items-center justify-between border-b border-[#B8C2BF]/10 mb-1">
                        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#87938E]">
                          {item.dropdown === 'engineering' ? '6 Departments' : '4 Core Sciences'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleNav(item.path)}
                          className="font-mono text-[10px] uppercase tracking-wider text-[#16C784] hover:underline"
                        >
                          View All →
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-0.5">
                        {item.dropdown === 'engineering'
                          ? DEPARTMENTS.map((dept) => (
                              <button
                                key={dept.id}
                                type="button"
                                onClick={() => handleNav(`/engineering/${dept.id}`)}
                                className="w-full text-left px-3 py-2 rounded-sm hover:bg-[#10251E] transition-colors flex items-start justify-between gap-2 group"
                              >
                                <div>
                                  <div className="text-[13px] text-[#E8EEEC] group-hover:text-[#16C784] font-medium">
                                    {dept.name}
                                  </div>
                                  <div className="text-[11px] text-[#87938E] line-clamp-1">
                                    {dept.tagline}
                                  </div>
                                </div>
                                <span className="font-mono text-[9px] text-[#87938E] shrink-0 pt-0.5">
                                  {dept.code}
                                </span>
                              </button>
                            ))
                          : SCIENCE_DOMAINS.map((dom) => (
                              <button
                                key={dom.id}
                                type="button"
                                onClick={() => handleNav(`/science/${dom.id}`)}
                                className="w-full text-left px-3 py-2 rounded-sm hover:bg-[#10251E] transition-colors flex items-start justify-between gap-2 group"
                              >
                                <div>
                                  <div className="text-[13px] text-[#E8EEEC] group-hover:text-[#16C784] font-medium">
                                    {dom.title}
                                  </div>
                                  <div className="text-[11px] text-[#87938E] line-clamp-1">
                                    {dom.subtitle}
                                  </div>
                                </div>
                                <span className="font-mono text-[9px] text-[#87938E] shrink-0 pt-0.5">
                                  {dom.code}
                                </span>
                              </button>
                            ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`relative px-3 py-2 text-[13px] font-medium tracking-wide transition-colors ${
                  isActive ? 'text-[#16C784]' : 'text-[#B8C2BF] hover:text-[#E8EEEC]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0.5 left-3 right-3 h-[1.5px] bg-[#16C784]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openAxiom()}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#10251E] hover:bg-[#16C784] border border-[#16C784]/55 rounded-sm text-[#16C784] hover:text-[#080B0C] font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors"
            aria-label="Open AXIOM AI Assistant"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AXIOM</span>
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#121A17] hover:bg-[#10251E] border border-[#B8C2BF]/16 hover:border-[#16C784]/50 rounded-sm text-[#B8C2BF] text-[12px] transition-colors"
            aria-label="Open global search"
          >
            <Search className="w-3.5 h-3.5 text-[#16C784]" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden md:inline font-mono text-[10px] text-[#87938E] px-1 py-0.5 border border-[#B8C2BF]/15 rounded-xs">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 bg-[#121A17] border border-[#B8C2BF]/16 rounded-sm text-[#E8EEEC]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#080B0C] border-t border-[#B8C2BF]/14 max-h-[80svh] overflow-y-auto px-4 py-4">
          <div className="flex flex-col gap-1">
            {PRIMARY_LINKS.map((item) => {
              const isActive = item.path === '/' ? route.base === '/' : route.base === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`w-full text-left px-3 py-2.5 rounded-sm text-[14px] font-medium flex items-center justify-between border ${
                    isActive
                      ? 'bg-[#10251E] border-[#16C784]/40 text-[#16C784]'
                      : 'border-transparent text-[#E8EEEC] hover:bg-[#121A17]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#16C784]" />}
                </button>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-[#B8C2BF]/12">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#87938E] px-3 mb-2">
              Departments
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {DEPARTMENTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleNav(`/engineering/${d.id}`)}
                  className="text-left px-2.5 py-2 rounded-sm bg-[#0D1211] border border-[#B8C2BF]/10 text-[12px] text-[#B8C2BF] hover:border-[#16C784]/40"
                >
                  {d.shortName}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
