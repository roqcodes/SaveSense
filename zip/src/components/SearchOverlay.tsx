import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SaveCategory, SaveItem } from '../types';
import {
  MODAL_DIALOG_VARIANTS,
  SHEET_BACKDROP_VARIANTS,
  SPRING_SNAPPY,
} from '../utils/motion';
import { SaveMediaThumb } from './SaveMediaThumb';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  items: SaveItem[];
  onSelectItem: (id: string) => void;
  initialCategory?: SaveCategory | 'All';
}

export function SearchOverlay({
  open,
  onClose,
  items,
  onSelectItem,
  initialCategory = 'All',
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SaveCategory | 'All'>(initialCategory);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setCategory(initialCategory);
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setQuery('');
    }
  }, [open, initialCategory]);

  const q = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    const matchesCat = category === 'All' || item.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.sourceDomain.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const categories: (SaveCategory | 'All')[] = [
    'All',
    'Events',
    'Food',
    'Travel',
    'Watchlist',
    'Products',
    'General',
  ];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-0 md:p-6">
          <motion.div
            variants={SHEET_BACKDROP_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed inset-0 bg-charcoal/80 backdrop-blur-[3px]"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label="Search saved stack"
            variants={MODAL_DIALOG_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="relative z-10 w-full max-w-[430px] md:max-w-[640px] bg-stone text-ink rounded-b-[28px] md:rounded-[28px] shadow-2xl border border-stone-tint overflow-hidden flex flex-col max-h-[85vh]"
          >
            <div className="p-4 border-b border-stone-tint flex items-center gap-3 bg-stone-card">
              <Search className="w-4 h-4 text-ink-secondary shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search places, films, exhibitions, tags..."
                aria-label="Search saves"
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-secondary focus:outline-none"
              />
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                transition={SPRING_SNAPPY}
                onClick={onClose}
                aria-label="Close search"
                className="w-10 h-10 rounded-full bg-stone flex items-center justify-center text-ink hover:bg-stone-tint transition-colors shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </div>

            <div className="px-4 py-2.5 border-b border-stone-tint flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-stone">
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'text-stone font-semibold'
                        : 'text-ink-secondary hover:text-ink font-medium'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="search-cat-bg"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-lg bg-charcoal"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>

            <div className="overflow-y-auto p-4 flex flex-col gap-2.5">
              {filtered.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-10 text-center"
                >
                  <p className="text-sm font-semibold text-ink">No matching saves</p>
                  <p className="text-xs text-ink-secondary mt-1">
                    Try another keyword or switch category filters.
                  </p>
                </motion.div>
              ) : (
                <AnimatePresence mode="popLayout" initial={false}>
                  {filtered.map((item) => (
                    <motion.button
                      layout="position"
                      key={item.id}
                      type="button"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.99 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => {
                        onSelectItem(item.id);
                        onClose();
                      }}
                      className="w-full text-left rounded-[16px] bg-stone-card border border-stone-tint p-3 flex items-center gap-3 hover:bg-stone-tint/40 transition-colors"
                    >
                      <SaveMediaThumb
                        imageUrl={item.imageUrl}
                        alt={item.imageAlt || item.title}
                        title={item.title}
                        category={item.category}
                        sourceDomain={item.sourceDomain}
                        compact
                        className="w-11 h-11 rounded-xl shrink-0 border border-stone-tint"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs uppercase text-ink-secondary">
                            {item.category} · {item.sourceDomain}
                          </span>
                          <span className="font-mono text-xs text-ink-secondary tabular-nums shrink-0">
                            {item.relativeTime}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-ink truncate mt-0.5">
                          {item.title}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-ink-secondary shrink-0" aria-hidden="true" />
                    </motion.button>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
