import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Compass } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TRAVEL_ROUTES } from '../data/initialSaves';
import { SaveItem } from '../types';
import { EASE_SETTLE, SPRING_FLUID, SPRING_SNAPPY } from '../utils/motion';
import { SaveMediaThumb } from './SaveMediaThumb';

interface TravelViewProps {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
}

type Destination = 'Kyoto' | 'Lisbon';

export function TravelView({ items, onBack, onOpenDetail }: TravelViewProps) {
  const [destination, setDestination] = useState<Destination>('Kyoto');
  const [showAllPlaces, setShowAllPlaces] = useState(false);

  const travelItems = useMemo(
    () => items.filter((item) => item.category === 'Travel'),
    [items]
  );

  const destinationItems = useMemo(() => {
    if (showAllPlaces) return travelItems;
    return travelItems.filter((item) => (item.destination || 'Kyoto') === destination);
  }, [travelItems, destination, showAllPlaces]);

  const featuredStay =
    destinationItems.find((item) => Boolean(item.imageUrl)) || destinationItems[0];
  const extraGuides = destinationItems.filter((item) => item.id !== featuredStay?.id);
  const routePlan = TRAVEL_ROUTES[destination];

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
            TRAVEL · {String(travelItems.length).padStart(2, '0')}
          </span>

          <motion.button
            type="button"
            whileHover={{ rotate: 25, scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={() => setShowAllPlaces((prev) => !prev)}
            aria-label={showAllPlaces ? 'Filter by destination' : 'Show all destinations'}
            aria-pressed={showAllPlaces}
            className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
              showAllPlaces
                ? 'bg-stone text-ink border-stone'
                : 'bg-charcoal-soft border-charcoal-border text-stone hover:bg-charcoal-border'
            }`}
          >
            <Compass className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </motion.button>
        </div>

        {/* Title + Destination Switcher */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl md:text-3xl font-semibold text-stone leading-tight">
              Stays &amp; Guides
            </h1>
            <p className="text-xs text-ink-muted mt-1 tabular-nums">
              2 destinations · {travelItems.length} saved places
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select travel destination"
            className="inline-flex items-center p-1 rounded-full bg-charcoal-soft border border-charcoal-border shrink-0"
          >
            {(['Kyoto', 'Lisbon'] as Destination[]).map((dest) => {
              const active = !showAllPlaces && destination === dest;
              return (
                <button
                  key={dest}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setShowAllPlaces(false);
                    setDestination(dest);
                  }}
                  className={`relative rounded-full px-3.5 min-h-[34px] text-xs whitespace-nowrap transition-colors ${
                    active
                      ? 'text-ink font-semibold'
                      : 'text-ink-muted hover:text-stone font-medium'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="travel-dest-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-stone"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{dest}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Lower Warm Stone Editorial Sheet */}
      <motion.main
        initial={{ y: 20, opacity: 0.94 }}
        animate={{ y: 0, opacity: 1 }}
        transition={SPRING_FLUID}
        className="flex-1 bg-stone text-ink rounded-t-[28px] w-full pb-28"
      >
        <div className="max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-5 flex flex-col gap-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={showAllPlaces ? 'all-travel' : destination}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: EASE_SETTLE }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
            >
              {/* Featured Stay Card */}
              {featuredStay && (
                <article
                  onClick={() => onOpenDetail(featuredStay.id)}
                  className="lg:col-span-7 rounded-[20px] bg-stone-card border border-stone-tint overflow-hidden cursor-pointer hover:border-ink/25 transition-colors shadow-xs"
                >
                  <div className="h-56 md:h-72 overflow-hidden">
                    <SaveMediaThumb
                      imageUrl={featuredStay.imageUrl}
                      alt={featuredStay.imageAlt || featuredStay.title}
                      title={featuredStay.title}
                      category="Travel"
                      sourceDomain={featuredStay.sourceDomain}
                      className="w-full h-full hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>

                  <div className="p-4 md:p-5 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-ink-secondary truncate">
                        {featuredStay.stayNeighborhood || `${destination}`}
                      </span>
                      <span className="font-mono text-xs text-ink-secondary shrink-0">
                        Stay · {featuredStay.sourceDomain}
                      </span>
                    </div>
                    <h2 className="text-lg md:text-xl font-semibold text-ink leading-snug">
                      {featuredStay.title}
                    </h2>
                    <p className="text-xs md:text-sm text-ink-secondary leading-relaxed">
                      {featuredStay.summary}
                    </p>
                  </div>
                </article>
              )}

              {/* Curated Itinerary Route Card + Saved Guides */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <section
                  aria-label={routePlan.title}
                  className="rounded-[20px] bg-stone-card border border-stone-tint p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-stone-tint">
                    <span className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                      {routePlan.title}
                    </span>
                    <span className="font-mono text-xs font-semibold text-terracotta tabular-nums">
                      {routePlan.stops.length} stops
                    </span>
                  </div>

                  <ul className="flex flex-col divide-y divide-stone-tint/70">
                    {routePlan.stops.map((stop) => (
                      <li key={stop.time} className="py-2.5 first:pt-0.5 last:pb-0.5">
                        <a
                          href={`https://maps.google.com/?q=${encodeURIComponent(stop.query)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-baseline justify-between gap-3 group"
                        >
                          <span className="text-xs md:text-sm font-medium text-ink group-hover:text-terracotta transition-colors">
                            <span className="font-mono text-xs text-ink-secondary tabular-nums mr-1.5">
                              {stop.time} ·
                            </span>
                            {stop.title}
                          </span>
                          <span className="font-mono text-xs text-ink-secondary shrink-0 tabular-nums">
                            {stop.meta}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Additional Saved Guides for Destination */}
                {extraGuides.length > 0 && (
                  <div className="flex flex-col gap-2.5">
                    <span className="font-mono text-xs uppercase tracking-wider text-ink-secondary px-1">
                      Saved guides
                    </span>
                    {extraGuides.map((guide) => (
                      <motion.button
                        key={guide.id}
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.99 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => onOpenDetail(guide.id)}
                        className="w-full text-left rounded-[18px] bg-stone-card border border-stone-tint p-3.5 flex items-center justify-between gap-3 hover:border-ink/25 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] text-ink-secondary truncate">
                            {guide.stayNeighborhood || guide.destination} · {guide.sourceDomain}
                          </p>
                          <h3 className="text-sm font-semibold text-ink truncate mt-0.5">
                            {guide.title}
                          </h3>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-ink-secondary shrink-0" aria-hidden="true" />
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.main>
    </div>
  );
}
