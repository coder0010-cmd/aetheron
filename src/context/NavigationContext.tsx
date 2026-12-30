import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

interface ParsedRoute {
  base: string;
  param?: string;
  full: string;
}

function parseHash(raw: string): ParsedRoute {
  const cleaned = raw.replace(/^#/, '') || '/';
  const normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  const parts = normalized.split('/').filter(Boolean);
  if (parts.length === 0) {
    return { base: '/', full: '/' };
  }
  const base = `/${parts[0]}`;
  const param = parts[1] ? decodeURIComponent(parts[1]) : undefined;
  return { base, param, full: param ? `${base}/${param}` : base };
}

interface NavigationContextValue {
  route: ParsedRoute;
  navigate: (to: string) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toggleSearch: () => void;
  axiomOpen: boolean;
  setAxiomOpen: (open: boolean) => void;
  toggleAxiom: () => void;
  axiomInitialPrompt: string;
  openAxiom: (initialPrompt?: string) => void;
  clearAxiomPrompt: () => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<ParsedRoute>(() => parseHash(window.location.hash));
  const [searchOpen, setSearchOpen] = useState(false);
  const [axiomOpen, setAxiomOpen] = useState(false);
  const [axiomInitialPrompt, setAxiomInitialPrompt] = useState('');

  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setAxiomOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setAxiomOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback((to: string) => {
    const next = to.startsWith('#') ? to.slice(1) : to;
    const normalized = next.startsWith('/') ? next : `/${next}`;
    window.location.hash = normalized;
    setRoute(parseHash(normalized));
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleSearch = useCallback(() => setSearchOpen((prev) => !prev), []);
  const toggleAxiom = useCallback(() => setAxiomOpen((prev) => !prev), []);
  const openAxiom = useCallback((initialPrompt = '') => {
    if (initialPrompt) setAxiomInitialPrompt(initialPrompt);
    setSearchOpen(false);
    setAxiomOpen(true);
  }, []);
  const clearAxiomPrompt = useCallback(() => setAxiomInitialPrompt(''), []);

  const value = useMemo(
    () => ({
      route,
      navigate,
      searchOpen,
      setSearchOpen,
      toggleSearch,
      axiomOpen,
      setAxiomOpen,
      toggleAxiom,
      axiomInitialPrompt,
      openAxiom,
      clearAxiomPrompt,
    }),
    [
      route,
      navigate,
      searchOpen,
      toggleSearch,
      axiomOpen,
      toggleAxiom,
      axiomInitialPrompt,
      openAxiom,
      clearAxiomPrompt,
    ]
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
};

export function useNavigation(): NavigationContextValue {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error('useNavigation must be used inside NavigationProvider');
  return ctx;
}
