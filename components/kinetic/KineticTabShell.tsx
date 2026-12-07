import { useKineticShell } from '@/contexts/kinetic-shell-context';
import { useSaves } from '@/contexts/saves-context';
import { categoryToParam } from '@/lib/category-route';
import { SaveCategory } from '@/types/kinetic';
import { usePathname, useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { FloatingDock, DockRoute } from './FloatingDock';
import { KineticToast } from './KineticToast';
import { QuickSaveSheet } from './QuickSaveSheet';
import { SearchOverlay } from './SearchOverlay';

export function KineticOverlays() {
  const router = useRouter();
  const pathname = usePathname();
  const { saves } = useSaves();
  const {
    quickSaveOpen,
    searchOpen,
    toastMessage,
    openQuickSave,
    closeQuickSave,
    closeSearch,
    searchScope,
  } = useKineticShell();

  const hideChrome =
    pathname.includes('login') ||
    pathname.includes('auth') ||
    pathname.includes('detail');

  const dockRoute: DockRoute = pathname.includes('explore') ? 'library' : 'stack';

  const onNavigateDock = useCallback(
    (route: DockRoute) => {
      if (route === 'stack') {
        router.push('/(tabs)/' as never);
      } else {
        router.push('/(tabs)/explore' as never);
      }
    },
    [router]
  );

  const openDetail = useCallback(
    (id: string) => {
      router.push({ pathname: '/detail', params: { id } } as never);
    },
    [router]
  );

  if (hideChrome) {
    return (
      <>
        {toastMessage ? <KineticToast message={toastMessage} /> : null}
      </>
    );
  }

  return (
    <>
      <FloatingDock
        activeRoute={dockRoute}
        onNavigate={onNavigateDock}
        onOpenQuickSave={openQuickSave}
      />
      <QuickSaveSheet open={quickSaveOpen} onClose={closeQuickSave} />
      <SearchOverlay
        open={searchOpen}
        onClose={closeSearch}
        items={saves}
        scopeCategory={searchScope}
        onSelectItem={openDetail}
      />
      {toastMessage ? <KineticToast message={toastMessage} /> : null}
    </>
  );
}

export function useKineticNavigation() {
  const router = useRouter();
  const { showToast } = useKineticShell();
  const { openSearch, openQuickSave } = useKineticShell();

  const openDetail = useCallback(
    (id: string) => router.push({ pathname: '/detail', params: { id } } as never),
    [router]
  );

  const openCategory = useCallback(
    (category: SaveCategory) =>
      router.push({
        pathname: '/category',
        params: { type: categoryToParam(category) },
      } as never),
    [router]
  );

  const openLibrary = useCallback(
    () => router.push('/(tabs)/explore' as never),
    [router]
  );

  return { openDetail, openCategory, openLibrary, openSearch, openQuickSave, showToast };
}