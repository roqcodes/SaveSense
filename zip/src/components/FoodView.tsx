import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Coffee,
  Croissant,
  Map as MapIcon,
  Navigation,
  Soup,
  Utensils,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SaveItem } from '../types';
import { EASE_SETTLE, SPRING_FLUID, SPRING_SNAPPY } from '../utils/motion';
import { SaveMediaThumb } from './SaveMediaThumb';

interface FoodViewProps {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
}

type FoodFilter = 'All' | 'San Francisco' | 'Tokyo' | 'Recipes';

function FoodKindIcon({ kind }: { kind?: SaveItem['foodKind'] }) {
  switch (kind) {
    case 'ramen':
      return <Soup className="w-4 h-4 text-ink-secondary shrink-0" strokeWidth={1.75} aria-hidden="true" />;
    case 'bakery':
      return <Croissant className="w-4 h-4 text-ink-secondary shrink-0" strokeWidth={1.75} aria-hidden="true" />;
    case 'coffee':
      return <Coffee className="w-4 h-4 text-ink-secondary shrink-0" strokeWidth={1.75} aria-hidden="true" />;
    default:
      return <Utensils className="w-4 h-4 text-ink-secondary shrink-0" strokeWidth={1.75} aria-hidden="true" />;
  }
}

export function FoodView({ items, onBack, onOpenDetail }: FoodViewProps) {
  const [activeFilter, setActiveFilter] = useState<FoodFilter>('All');
  const [mapNotice, setMapNotice] = useState(false);

  const foodItems = useMemo(
    () => items.filter((item) => item.category === 'Food'),
    [items]
  );

  const filteredFood = useMemo(() => {
    if (activeFilter === 'All') return foodItems;
    if (activeFilter === 'Recipes') {
      return foodItems.filter((item) => item.city === 'Recipe' || item.foodKind === 'recipe');
    }
    return foodItems.filter((item) => item.city === activeFilter);
  }, [foodItems, activeFilter]);

  const heroFood = filteredFood.find((item) => Boolean(item.imageUrl)) || filteredFood[0];
  const gridItems = filteredFood.filter((item) => item.id !== heroFood?.id);

  const filters: { id: FoodFilter; label: string }[] = [
    { id: 'All', label: `All (${foodItems.length})` },
    { id: 'San Francisco', label: 'San Francisco' },
    { id: 'Tokyo', label: 'Tokyo' },
    { id: 'Recipes', label: 'Recipes' },
  ];

  const getCityShortTag = (item: SaveItem): { text: string; warm: boolean } => {
    if (item.city === 'Recipe' || item.foodKind === 'recipe') {
      return { text: 'Recipe', warm: false };
    }
    const cityShort = item.city === 'San Francisco' ? 'SF' : item.city || 'Spot';
    const tier = item.priceTier ? ` · ${item.priceTier}` : '';
    return {
      text: `${cityShort}${tier}`,
      warm: item.city === 'San Francisco' && item.priceTier === '$$',
    };
  };

  return (
    <div className="min-h-screen bg-charcoal text-stone flex flex-col">
      {/* Charcoal Header Stage */}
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

          <span className="font-mono text-xs uppercase tracking-widest text-ink-muted tabular-nums">
            FOOD · {String(foodItems.length).padStart(2, '0')}
          </span>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={() => setMapNotice((prev) => !prev)}
            aria-label="Open food map summary"
            aria-pressed={mapNotice}
            className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
              mapNotice
                ? 'bg-stone text-ink border-stone'
                : 'bg-charcoal-soft border-charcoal-border text-stone hover:bg-charcoal-border'
            }`}
          >
            <MapIcon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </motion.button>
        </div>

        <h1 className="text-2xl md:text-3xl font-semibold text-stone leading-tight">
          Spots &amp; Recipes
        </h1>

        {/* Filter Chips in Charcoal Header */}
        <div
          role="tablist"
          aria-label="Filter food spots and recipes"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-5 px-5 md:mx-0 md:px-0"
        >
          {filters.map((f) => {
            const active = activeFilter === f.id;
            return (
              <motion.button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveFilter(f.id)}
                className={`relative shrink-0 rounded-full px-3.5 min-h-[36px] text-xs whitespace-nowrap transition-colors tabular-nums ${
                  active
                    ? 'text-ink font-semibold'
                    : 'bg-charcoal-soft border border-charcoal-border text-ink-muted hover:text-stone font-medium'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="food-filter-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-stone"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{f.label}</span>
              </motion.button>
            );
          })}
        </div>
      </header>

      {/* Lower Warm Stone Bento Sheet */}
      <motion.main
        initial={{ y: 20, opacity: 0.94 }}
        animate={{ y: 0, opacity: 1 }}
        transition={SPRING_FLUID}
        className="flex-1 bg-stone text-ink rounded-t-[28px] w-full pb-28"
      >
        <div className="max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-5 flex flex-col gap-4">
          {/* Optional Compact Map Summary Strip */}
          <AnimatePresence>
            {mapNotice && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRING_SNAPPY}
                className="rounded-[20px] bg-charcoal text-stone p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold">Saved dining pins</p>
                  <p className="font-mono text-xs text-ink-muted mt-0.5 truncate">
                    Tokyo ({foodItems.filter((i) => i.city === 'Tokyo').length}) · San Francisco (
                    {foodItems.filter((i) => i.city === 'San Francisco').length})
                  </p>
                </div>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(
                    heroFood?.venueQuery || 'Afuri Ebisu Tokyo'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-stone text-ink px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  Open Maps
                </a>
              </motion.div>
            )}
          </AnimatePresence>

          {filteredFood.length === 0 ? (
            <div className="rounded-[20px] bg-stone-card border border-stone-tint p-8 text-center">
              <p className="text-sm font-semibold text-ink">No spots in this filter</p>
              <p className="text-xs text-ink-secondary mt-1">
                Switch city filters or paste a new restaurant or recipe link.
              </p>
            </div>
          ) : (
            <>
              {/* Hero Spotlight Spot Card */}
              {heroFood && (
                <motion.article
                  layout="position"
                  key={`hero-${heroFood.id}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={SPRING_FLUID}
                  className="rounded-[20px] bg-stone-card border border-stone-tint overflow-hidden shadow-xs"
                >
                  <div
                    onClick={() => onOpenDetail(heroFood.id)}
                    className="relative h-48 md:h-64 cursor-pointer overflow-hidden"
                  >
                    <SaveMediaThumb
                      imageUrl={heroFood.imageUrl}
                      alt={heroFood.imageAlt || heroFood.title}
                      title={heroFood.title}
                      category="Food"
                      sourceDomain={heroFood.sourceDomain}
                      className="w-full h-full hover:scale-[1.02] transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-charcoal/85 text-stone px-3 py-1 font-mono text-xs backdrop-blur-xs">
                      {heroFood.city || 'Tokyo'}
                      {heroFood.priceTier ? ` · ${heroFood.priceTier}` : ''}
                    </span>
                  </div>

                  <div className="p-4 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(heroFood.id)}
                      className="text-left min-w-0 flex-1"
                    >
                      <h2 className="text-lg font-semibold text-ink truncate">
                        {heroFood.title}
                      </h2>
                      <p className="text-xs text-ink-secondary mt-0.5 truncate">
                        {heroFood.foodFooterNote || heroFood.summary}
                      </p>
                    </button>

                    {heroFood.venueQuery && (
                      <motion.a
                        whileHover={{ scale: 1.07 }}
                        whileTap={{ scale: 0.92 }}
                        transition={SPRING_SNAPPY}
                        href={`https://maps.google.com/?q=${encodeURIComponent(
                          heroFood.venueQuery
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Navigate to ${heroFood.title}`}
                        className="w-10 h-10 rounded-full bg-stone border border-stone-tint text-ink flex items-center justify-center hover:bg-stone-tint transition-colors shrink-0"
                      >
                        <Navigation className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                      </motion.a>
                    )}
                  </div>
                </motion.article>
              )}

              {/* 2-Column (Mobile) / 3-Column (Desktop) Bento Grid */}
              <motion.div layout className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
                <AnimatePresence mode="popLayout" initial={false}>
                  {gridItems.map((item) => {
                    const tag = getCityShortTag(item);
                    return (
                      <motion.button
                        layout="position"
                        key={item.id}
                        type="button"
                        initial={{ opacity: 0, y: 12, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.22, ease: EASE_SETTLE }}
                        onClick={() => onOpenDetail(item.id)}
                        className="text-left rounded-[20px] bg-stone-card border border-stone-tint p-4 flex flex-col justify-between gap-3 hover:border-ink/25 transition-colors min-h-[156px]"
                      >
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-mono text-[11px] px-2 py-0.5 rounded-md tabular-nums ${
                                tag.warm
                                  ? 'bg-terracotta-soft text-terracotta font-medium'
                                  : 'bg-stone text-ink-secondary'
                              }`}
                            >
                              {tag.text}
                            </span>
                            <FoodKindIcon kind={item.foodKind} />
                          </div>

                          <div>
                            <h3 className="text-sm font-semibold text-ink leading-snug">
                              {item.title}
                            </h3>
                            <p className="text-xs text-ink-secondary mt-1 leading-relaxed line-clamp-2">
                              {item.summary}
                            </p>
                          </div>
                        </div>

                        <p className="font-mono text-[11px] text-ink-secondary truncate pt-1">
                          {item.foodFooterNote || item.sourceDomain}
                        </p>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            </>
          )}
        </div>
      </motion.main>
    </div>
  );
}
