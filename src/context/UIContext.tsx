import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type UIContextValue = {
  compactMode: boolean;
  setCompactMode: (value: boolean) => void;
  demoPreview: boolean;
  setDemoPreview: (value: boolean) => void;
};

const UIContext = createContext<UIContextValue | undefined>(undefined);

export function UIProvider({ children }: { children: ReactNode }) {
  const [compactMode, setCompactMode] = useState<boolean>(() => {
    return localStorage.getItem('carboniq_compact_mode') !== 'false';
  });
  const [demoPreview, setDemoPreview] = useState<boolean>(() => {
    const stored = localStorage.getItem('carboniq_demo_preview');
    return stored === null ? true : stored === 'true';
  });

  useEffect(() => {
    localStorage.setItem('carboniq_compact_mode', String(compactMode));
  }, [compactMode]);

  useEffect(() => {
    localStorage.setItem('carboniq_demo_preview', String(demoPreview));
  }, [demoPreview]);

  const value = useMemo(() => ({ compactMode, setCompactMode, demoPreview, setDemoPreview }), [compactMode, demoPreview]);

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
}
