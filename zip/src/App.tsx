import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { EventsView } from './components/EventsView';
import { FloatingDock } from './components/FloatingDock';
import { FoodView } from './components/FoodView';
import { GeneralView } from './components/GeneralView';
import { KineticStackHome } from './components/KineticStackHome';
import { LibraryProfileView } from './components/LibraryProfileView';
import { ProductsView } from './components/ProductsView';
import { QuickSaveSheet } from './components/QuickSaveSheet';
import { SaveDetailView } from './components/SaveDetailView';
import { SearchOverlay } from './components/SearchOverlay';
import { TravelView } from './components/TravelView';
import { WatchlistView } from './components/WatchlistView';
import {
  INITIAL_PENDING_LINKS,
  INITIAL_PROFILE,
  INITIAL_SAVES,
} from './data/initialSaves';
import {
  ActiveRoute,
  PendingLink,
  SaveCategory,
  SaveItem,
  UserProfile,
} from './types';
import { PAGE_VARIANTS, SPRING_SNAPPY } from './utils/motion';
import { createSaveFromUrl, promotePendingLink } from './utils/urlParser';

const STORAGE_KEYS = {
  SAVES: 'savesense_saves_v2',
  PENDING: 'savesense_pending_v2',
  PROFILE: 'savesense_profile_v1',
};

const ROUTE_DEPTH: Record<ActiveRoute, number> = {
  stack: 0,
  library: 1,
  events: 2,
  food: 2,
  travel: 2,
  watchlist: 2,
  products: 2,
  general: 2,
  detail: 3,
};

const CATEGORY_TO_ROUTE: Record<SaveCategory, ActiveRoute> = {
  Events: 'events',
  Food: 'food',
  Travel: 'travel',
  Watchlist: 'watchlist',
  Products: 'products',
  General: 'general',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [saves, setSaves] = useState<SaveItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.SAVES, INITIAL_SAVES)
  );
  const [pendingLinks, setPendingLinks] = useState<PendingLink[]>(() =>
    loadFromStorage(STORAGE_KEYS.PENDING, INITIAL_PENDING_LINKS)
  );
  const [profile, setProfile] = useState<UserProfile>(() =>
    loadFromStorage(STORAGE_KEYS.PROFILE, INITIAL_PROFILE)
  );

  const [route, setRoute] = useState<ActiveRoute>('stack');
  const [navDirection, setNavDirection] = useState<number>(1);
  const [previousRoute, setPreviousRoute] = useState<Exclude<ActiveRoute, 'detail'>>('stack');
  const [selectedSaveId, setSelectedSaveId] = useState<string | null>(null);
  const [quickSaveOpen, setQuickSaveOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SAVES, JSON.stringify(saves));
    } catch {
      // Ignore storage quota errors
    }
  }, [saves]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PENDING, JSON.stringify(pendingLinks));
    } catch {
      // Ignore storage quota errors
    }
  }, [pendingLinks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  const navigateTo = (nextRoute: ActiveRoute) => {
    const dir = ROUTE_DEPTH[nextRoute] >= ROUTE_DEPTH[route] ? 1 : -1;
    setNavDirection(dir);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const handleOpenCategory = (category: SaveCategory) => {
    navigateTo(CATEGORY_TO_ROUTE[category]);
  };

  const handleOpenDetail = (id: string) => {
    if (route !== 'detail') {
      setPreviousRoute(route);
    }
    setSelectedSaveId(id);
    navigateTo('detail');
  };

  const handleAnalysePending = () => {
    if (pendingLinks.length === 0 || analyzing) return;
    setAnalyzing(true);
    const countToSort = pendingLinks.length;
    setTimeout(() => {
      const promoted = pendingLinks.map(promotePendingLink);
      setSaves((prev) => [...promoted, ...prev]);
      setPendingLinks([]);
      setAnalyzing(false);
      showToast(`Sorted ${countToSort} ${countToSort === 1 ? 'link' : 'links'} into your stack`);
    }, 650);
  };

  const handleAnalyseSinglePending = (pendingId: string) => {
    const target = pendingLinks.find((p) => p.id === pendingId);
    if (!target) return;
    const promoted = promotePendingLink(target);
    setSaves((prev) => [promoted, ...prev]);
    setPendingLinks((prev) => prev.filter((p) => p.id !== pendingId));
    showToast(`Added "${promoted.title}" to ${promoted.category}`);
  };

  const handleSaveUrl = (url: string) => {
    const newItem = createSaveFromUrl(url);
    setSaves((prev) => [newItem, ...prev]);
    setSelectedSaveId(newItem.id);
    setPreviousRoute(route === 'detail' ? 'stack' : route);
    navigateTo('detail');
    showToast(`Saved to ${newItem.category}`);
  };

  const handleToggleCalendar = (id: string) => {
    setSaves((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, calendarAdded: !item.calendarAdded } : item
      )
    );
  };

  const handleToggleWatched = (id: string) => {
    setSaves((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, watched: !item.watched } : item
      )
    );
  };

  const handleTogglePriceAlert = (id: string) => {
    let nextActive = false;
    setSaves((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          nextActive = !item.priceAlert;
          return { ...item, priceAlert: nextActive };
        }
        return item;
      })
    );
    showToast(nextActive ? 'Price alert enabled' : 'Price alert paused');
  };

  const handleChangeCategory = (id: string, category: SaveCategory) => {
    setSaves((prev) =>
      prev.map((item) => (item.id === id ? { ...item, category } : item))
    );
    showToast(`Moved to ${category}`);
  };

  const handleDeleteSave = (id: string) => {
    setSaves((prev) => prev.filter((item) => item.id !== id));
    if (selectedSaveId === id) {
      setSelectedSaveId(null);
      navigateTo(previousRoute);
    }
    showToast('Removed from stack');
  };

  const handleResetDemoData = () => {
    setSaves(INITIAL_SAVES);
    setPendingLinks(INITIAL_PENDING_LINKS);
    setProfile(INITIAL_PROFILE);
    showToast('Restored initial SaveSense stack');
  };

  const selectedSave = saves.find((item) => item.id === selectedSaveId) || saves[0];
  const pageKey = route === 'detail' ? `detail-${selectedSave?.id ?? 'none'}` : route;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-charcoal text-stone overflow-x-clip">
        <AnimatePresence mode="wait" custom={navDirection} initial={false}>
          <motion.div
            key={pageKey}
            custom={navDirection}
            variants={PAGE_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {route === 'stack' && (
              <KineticStackHome
                profile={profile}
                saves={saves}
                pendingLinks={pendingLinks}
                analyzing={analyzing}
                onAnalysePending={handleAnalysePending}
                onOpenDetail={handleOpenDetail}
                onOpenLibrary={() => navigateTo('library')}
                onOpenCategory={handleOpenCategory}
                onOpenSearch={() => setSearchOpen(true)}
                onOpenQuickSave={() => setQuickSaveOpen(true)}
              />
            )}

            {route === 'events' && (
              <EventsView
                items={saves}
                onBack={() => navigateTo('stack')}
                onOpenDetail={handleOpenDetail}
                onToggleCalendar={handleToggleCalendar}
              />
            )}

            {route === 'food' && (
              <FoodView
                items={saves}
                onBack={() => navigateTo('stack')}
                onOpenDetail={handleOpenDetail}
              />
            )}

            {route === 'travel' && (
              <TravelView
                items={saves}
                onBack={() => navigateTo('stack')}
                onOpenDetail={handleOpenDetail}
              />
            )}

            {route === 'watchlist' && (
              <WatchlistView
                items={saves}
                onBack={() => navigateTo('stack')}
                onOpenDetail={handleOpenDetail}
                onToggleWatched={handleToggleWatched}
              />
            )}

            {route === 'products' && (
              <ProductsView
                items={saves}
                onBack={() => navigateTo('stack')}
                onOpenDetail={handleOpenDetail}
                onTogglePriceAlert={handleTogglePriceAlert}
              />
            )}

            {route === 'general' && (
              <GeneralView
                items={saves}
                onBack={() => navigateTo('stack')}
                onOpenDetail={handleOpenDetail}
                onChangeCategory={handleChangeCategory}
              />
            )}

            {route === 'library' && (
              <LibraryProfileView
                profile={profile}
                saves={saves}
                pendingLinks={pendingLinks}
                onUpdateProfile={setProfile}
                onOpenDetail={handleOpenDetail}
                onDeleteSave={handleDeleteSave}
                onAnalyseSinglePending={handleAnalyseSinglePending}
                onResetDemoData={handleResetDemoData}
              />
            )}

            {route === 'detail' && selectedSave && (
              <SaveDetailView
                item={selectedSave}
                onBack={() => navigateTo(previousRoute)}
                onToggleCalendar={handleToggleCalendar}
                onToggleWatched={handleToggleWatched}
                onChangeCategory={handleChangeCategory}
                onDelete={handleDeleteSave}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <AnimatePresence>
          {route !== 'detail' && (
            <FloatingDock
              activeRoute={route}
              onNavigate={(target) => navigateTo(target)}
              onOpenQuickSave={() => setQuickSaveOpen(true)}
            />
          )}
        </AnimatePresence>

        <QuickSaveSheet
          open={quickSaveOpen}
          onClose={() => setQuickSaveOpen(false)}
          onSaveUrl={handleSaveUrl}
        />

        <SearchOverlay
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          items={saves}
          onSelectItem={handleOpenDetail}
        />

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key={toastMessage}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: -18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.95 }}
              transition={SPRING_SNAPPY}
              className="fixed top-4 left-1/2 -translate-x-1/2 z-50 rounded-full bg-charcoal-soft/95 backdrop-blur-md text-stone border border-charcoal-border px-4 py-2 text-xs font-medium shadow-xl whitespace-nowrap"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
