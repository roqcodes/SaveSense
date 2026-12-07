import { SaveCategory } from '@/types/kinetic';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

interface KineticShellContextValue {
  quickSaveOpen: boolean;
  searchOpen: boolean;
  /** When set, search UI is limited to this category (category screens) */
  searchScope: SaveCategory | null;
  toastMessage: string | null;
  openQuickSave: () => void;
  closeQuickSave: () => void;
  openSearch: (scope?: SaveCategory | null) => void;
  closeSearch: () => void;
  showToast: (msg: string) => void;
}

const KineticShellContext = createContext<KineticShellContextValue | null>(null);

export function KineticShellProvider({ children }: { children: React.ReactNode }) {
  const [quickSaveOpen, setQuickSaveOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchScope, setSearchScope] = useState<SaveCategory | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const openSearch = useCallback((scope?: SaveCategory | null) => {
    setSearchScope(scope ?? null);
    setSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    setSearchScope(null);
  }, []);

  const value = useMemo(
    () => ({
      quickSaveOpen,
      searchOpen,
      searchScope,
      toastMessage,
      openQuickSave: () => setQuickSaveOpen(true),
      closeQuickSave: () => setQuickSaveOpen(false),
      openSearch,
      closeSearch,
      showToast,
    }),
    [quickSaveOpen, searchOpen, searchScope, toastMessage, showToast, openSearch, closeSearch]
  );

  return (
    <KineticShellContext.Provider value={value}>{children}</KineticShellContext.Provider>
  );
}

export function useKineticShell() {
  const ctx = useContext(KineticShellContext);
  if (!ctx) throw new Error('useKineticShell must be used within KineticShellProvider');
  return ctx;
}