import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SaveItem, WatchlistFormat } from '../types';
import { EASE_SETTLE, SPRING_FLUID, SPRING_SNAPPY } from '../utils/motion';
import { SaveMediaThumb } from './SaveMediaThumb';

interface WatchlistViewProps {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
  onToggleWatched: (id: string) => void;
}

type FormatFilter = 'All' | 'Films' | 'Series' | 'Essays';

export function WatchlistView({
  items,
  onBack,
  onOpenDetail,
  onToggleWatched,
}: WatchlistViewProps) {
  const [statusTab, setStatusTab] = useState<'to_watch' | 'watched'>('to_watch');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const watchlistItems = useMemo(
    () => items.filter((item) => item.category === 'Watchlist'),
    [items]
  );

  const toWatchCount = watchlistItems.filter((item) => !item.watched).length;
  const watchedCount = watchlistItems.filter((item) => item.watched).length;

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return watchlistItems.filter((item) => {
      const matchesTab = statusTab === 'to_watch' ? !item.watched : Boolean(item.watched);
      if (!matchesTab) return false;

      const fmt: WatchlistFormat = item.mediaFormat || 'Film';
      if (formatFilter === 'Films' && fmt !== 'Film') return false;
      if (formatFilter === 'Series' && fmt !== 'Series') return false;
      if (formatFilter === 'Essays' && fmt !== 'Essay') return false;

      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.platform || '').toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [watchlistItems, statusTab, formatFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-charcoal text-stone flex flex-col">
      {/* Charcoal Top Header + Segmented Switcher */}
      <header className="w-full max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-4 pb-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={onBack}
            aria-label="Back to Stack"
            className="w-11 h-11 rounded-full bg-charcoal-soft border border-charcoal-border text-stone flex items-center justify-center hover:bg-charcoal-border transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </motion.button>

          <div className="flex items-baseline gap-2">
            <h1 className="text-lg font-semibold text-stone">Watchlist</h1>
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              {String(watchlistItems.length).padStart(2, '0')}
            </span>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label={searchOpen ? 'Close Watchlist search' : 'Search Watchlist'}
            className="w-11 h-11 rounded-full bg-charcoal-soft border border-charcoal-border text-stone flex items-center justify-center hover:bg-charcoal-border transition-colors shrink-0"
          >
            {searchOpen ? (
              <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Search className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            )}
          </motion.button>
        </div>

        <AnimatePresence initial={false}>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={SPRING_SNAPPY}
              className="rounded-full bg-charcoal-soft border border-charcoal-border px-4 py-2.5 flex items-center gap-2.5"
            >
              <Search className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter films, series, essays..."
                aria-label="Search Watchlist"
                autoFocus
                className="flex-1 bg-transparent text-xs text-stone placeholder:text-ink-muted focus:outline-none"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* To watch / Watched Switcher with Sliding Pill */}
        <div
          role="tablist"
          aria-label="Watchlist status"
          className="grid grid-cols-2 p-1 rounded-full bg-charcoal-soft border border-charcoal-border max-w-md md:mx-auto w-full"
        >
          {(
            [
              { id: 'to_watch', label: `To watch (${toWatchCount})` },
              { id: 'watched', label: `Watched (${watchedCount})` },
            ] as const
          ).map((tab) => {
            const active = statusTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setStatusTab(tab.id)}
                className={`relative rounded-full min-h-[40px] text-xs tabular-nums transition-colors ${
                  active ? 'text-ink font-semibold' : 'text-ink-muted font-medium hover:text-stone'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="watchlist-status-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-stone"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Warm Stone Content Sheet */}
      <motion.main
        initial={{ y: 20, opacity: 0.94 }}
        animate={{ y: 0, opacity: 1 }}
        transition={SPRING_FLUID}
        className="flex-1 bg-stone text-ink rounded-t-[28px] w-full pb-28"
      >
        <div className="max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-5 flex flex-col gap-4">
          {/* Format Filter Chips with Sliding Pill */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-5 px-5 md:mx-0 md:px-0">
            {(['All', 'Films', 'Series', 'Essays'] as FormatFilter[]).map((fmt) => {
              const active = formatFilter === fmt;
              return (
                <motion.button
                  key={fmt}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFormatFilter(fmt)}
                  className={`relative shrink-0 rounded-full px-3.5 min-h-[36px] text-xs transition-colors whitespace-nowrap ${
                    active
                      ? 'text-stone font-semibold'
                      : 'bg-stone-card border border-stone-tint text-ink-secondary font-medium hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="watchlist-format-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-charcoal"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{fmt}</span>
                </motion.button>
              );
            })}
          </div>

          {filteredItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: EASE_SETTLE }}
              className="rounded-[20px] bg-stone-card border border-stone-tint p-8 text-center"
            >
              <p className="text-sm font-semibold text-ink">
                {statusTab === 'to_watch'
                  ? 'Nothing waiting in this filter'
                  : 'No watched titles here'}
              </p>
              <p className="text-xs text-ink-secondary mt-1">
                Try switching format filters or clearing search.
              </p>
            </motion.div>
          ) : (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {filteredItems.map((item) => {
                  const hasPoster = Boolean(item.imageUrl);
                  return (
                    <motion.article
                      layout="position"
                      key={item.id}
                      initial={{ opacity: 0, y: 14, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94, y: -8 }}
                      whileHover={{ y: -2 }}
                      transition={SPRING_FLUID}
                      className="rounded-[20px] bg-stone-card border border-stone-tint overflow-hidden flex flex-col justify-between"
                    >
                      {hasPoster ? (
                        <div className="p-4 flex gap-3.5">
                          <SaveMediaThumb
                            imageUrl={item.imageUrl}
                            alt={item.imageAlt || item.title}
                            title={item.title}
                            category={item.category}
                            sourceDomain={item.sourceDomain}
                            className="w-24 h-32 rounded-xl shrink-0 border border-stone-tint"
                          />
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs uppercase text-ink-secondary truncate">
                                  {item.mediaFormat || 'Film'} · {item.platform || item.sourceDomain}
                                </span>
                                <span className="font-mono text-xs text-ink-secondary tabular-nums shrink-0">
                                  {item.duration || '1h 30m'}
                                </span>
                              </div>
                              <h2 className="text-base font-semibold text-ink mt-1 leading-snug">
                                {item.title}
                              </h2>
                              <p className="text-xs text-ink-secondary mt-1 leading-relaxed line-clamp-3">
                                {item.summary}
                              </p>
                            </div>
                            {item.tags.length > 0 && (
                              <p className="font-mono text-xs text-ink-secondary mt-2 truncate">
                                {item.tags.map((t) => `#${t}`).join(' · ')}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs uppercase text-ink-secondary">
                              {item.mediaFormat || 'Film'} · {item.platform || item.sourceDomain}
                            </span>
                            <span className="font-mono text-xs text-ink-secondary tabular-nums">
                              {item.duration || '30m'}
                            </span>
                          </div>
                          <div>
                            <h2 className="text-base font-semibold text-ink">{item.title}</h2>
                            <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                              {item.summary}
                            </p>
                          </div>
                          {item.tags.length > 0 && (
                            <p className="font-mono text-xs text-ink-secondary">
                              {item.tags.map((t) => `#${t}`).join(' · ')}
                            </p>
                          )}
                        </div>
                      )}

                      <footer className="px-4 py-2.5 bg-stone/60 border-t border-stone-tint flex items-center justify-between gap-2">
                        <motion.button
                          type="button"
                          whileHover={{ x: 2 }}
                          onClick={() => onOpenDetail(item.id)}
                          className="text-xs font-semibold text-ink hover:text-terracotta transition-colors min-h-[36px]"
                        >
                          Open detail →
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.93 }}
                          transition={SPRING_SNAPPY}
                          onClick={() => onToggleWatched(item.id)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-stone-card border border-stone-tint px-3 min-h-[36px] text-xs font-semibold text-ink hover:bg-stone-tint transition-colors whitespace-nowrap"
                        >
                          {item.watched ? (
                            <>
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Move to queue</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Mark watched</span>
                            </>
                          )}
                        </motion.button>
                      </footer>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </motion.main>
    </div>
  );
}
