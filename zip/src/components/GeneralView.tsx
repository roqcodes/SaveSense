import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Inbox, ListFilter } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SaveCategory, SaveItem } from '../types';
import { EASE_SETTLE, SPRING_FLUID, SPRING_SNAPPY } from '../utils/motion';

interface GeneralViewProps {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
  onChangeCategory: (id: string, category: SaveCategory) => void;
}

const TARGET_CATEGORIES: SaveCategory[] = ['Events', 'Food', 'Travel', 'Watchlist', 'Products'];

export function GeneralView({
  items,
  onBack,
  onOpenDetail,
  onChangeCategory,
}: GeneralViewProps) {
  const [retaggingId, setRetaggingId] = useState<string | null>(null);
  const [reverseOrder, setReverseOrder] = useState(false);

  const generalItems = useMemo(() => {
    const filtered = items.filter((item) => item.category === 'General');
    return reverseOrder ? [...filtered].reverse() : filtered;
  }, [items, reverseOrder]);

  return (
    <div className="min-h-screen bg-charcoal text-stone flex flex-col">
      {/* Charcoal Header Stage */}
      <header className="w-full max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-4 pb-6 flex flex-col gap-5">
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

          <span className="font-mono text-xs uppercase tracking-widest text-ink-muted tabular-nums">
            GENERAL · {String(generalItems.length).padStart(2, '0')}
          </span>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={() => setReverseOrder((prev) => !prev)}
            aria-label="Toggle sort order"
            aria-pressed={reverseOrder}
            className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
              reverseOrder
                ? 'bg-stone text-ink border-stone'
                : 'bg-charcoal-soft border-charcoal-border text-stone hover:bg-charcoal-border'
            }`}
          >
            <ListFilter className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </motion.button>
        </div>

        <div>
          <h1 className="text-2xl md:text-3xl font-semibold text-stone leading-tight">
            Notes &amp; Links
          </h1>
          <p className="text-xs md:text-sm text-ink-muted mt-1">
            Articles, threads &amp; uncategorized references
          </p>
        </div>
      </header>

      {/* Lower Warm Stone Reading Sheet */}
      <motion.main
        initial={{ y: 20, opacity: 0.94 }}
        animate={{ y: 0, opacity: 1 }}
        transition={SPRING_FLUID}
        className="flex-1 bg-stone text-ink rounded-t-[28px] w-full pb-28"
      >
        <div className="max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <AnimatePresence mode="popLayout" initial={false}>
              {generalItems.map((item) => {
                const isRetagging = retaggingId === item.id;
                return (
                  <motion.article
                    layout="position"
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.22, ease: EASE_SETTLE }}
                    className="rounded-[20px] bg-stone-card border border-stone-tint p-4 md:p-5 flex flex-col gap-3 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-stone text-ink-secondary">
                        {item.generalKind || 'Note'}
                        {item.readTime ? ` · ${item.readTime}` : ''}
                      </span>
                      <span className="font-mono text-xs text-ink-secondary tabular-nums">
                        {item.relativeTime}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDetail(item.id)}
                      className="text-left flex flex-col gap-1.5"
                    >
                      <h2 className="text-base md:text-lg font-semibold text-ink leading-snug">
                        {item.title}
                      </h2>
                      <p className="text-xs md:text-sm text-ink-secondary leading-relaxed">
                        {item.summary}
                      </p>
                    </button>

                    <div className="pt-3 border-t border-stone-tint flex items-center justify-between gap-3">
                      <span className="font-mono text-xs text-ink-secondary truncate">
                        {item.sourceDomain}
                      </span>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => setRetaggingId(isRetagging ? null : item.id)}
                          className={`text-xs font-medium transition-colors min-h-[34px] px-1 ${
                            isRetagging
                              ? 'text-terracotta font-semibold'
                              : 'text-ink-secondary hover:text-ink'
                          }`}
                        >
                          {isRetagging ? 'Cancel' : 'Re-tag'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenDetail(item.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-terracotta transition-colors min-h-[34px]"
                        >
                          <span>Open link</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Inline Re-tag Category Selector */}
                    <AnimatePresence initial={false}>
                      {isRetagging && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={SPRING_SNAPPY}
                          className="pt-2 border-t border-stone-tint flex flex-wrap items-center gap-1.5"
                        >
                          <span className="font-mono text-[11px] text-ink-secondary mr-1">
                            Move to:
                          </span>
                          {TARGET_CATEGORIES.map((cat) => (
                            <motion.button
                              key={cat}
                              type="button"
                              whileTap={{ scale: 0.94 }}
                              onClick={() => {
                                setRetaggingId(null);
                                onChangeCategory(item.id, cat);
                              }}
                              className="rounded-full bg-stone border border-stone-tint px-2.5 py-1 text-xs font-medium text-ink hover:bg-charcoal hover:text-stone transition-colors"
                            >
                              {cat}
                            </motion.button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              })}
            </AnimatePresence>

            {/* Everything Else Auto-Sorted Callout Box */}
            <motion.section
              layout="position"
              aria-label="Auto-sorting note"
              className="rounded-[20px] border border-dashed border-stone-tint bg-stone/60 p-7 flex flex-col items-center justify-center text-center gap-2 min-h-[168px]"
            >
              <div className="w-10 h-10 rounded-xl bg-stone-card border border-stone-tint flex items-center justify-center text-ink-secondary">
                <Inbox className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-ink mt-1">
                Everything else is auto-sorted
              </h3>
              <p className="text-xs text-ink-secondary leading-relaxed max-w-[260px]">
                Links that don&rsquo;t fit Events, Food, Travel, Watchlist, or Products land here.
              </p>
            </motion.section>
          </div>
        </div>
      </motion.main>
    </div>
  );
}
