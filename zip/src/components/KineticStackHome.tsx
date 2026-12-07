import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Film,
  Package,
  Plus,
  Search,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'motion/react';
import { PendingLink, SaveCategory, SaveItem, UserProfile } from '../types';
import { EASE_SETTLE, SPRING_FLUID, SPRING_GENTLE, SPRING_SNAPPY } from '../utils/motion';
import { SaveMediaThumb } from './SaveMediaThumb';

interface KineticStackHomeProps {
  profile: UserProfile;
  saves: SaveItem[];
  pendingLinks: PendingLink[];
  analyzing: boolean;
  onAnalysePending: () => void;
  onOpenDetail: (id: string) => void;
  onOpenLibrary: () => void;
  onOpenCategory: (category: SaveCategory) => void;
  onOpenSearch: () => void;
  onOpenQuickSave: () => void;
}

const CATEGORY_META: {
  id: SaveCategory;
  subtitle: string;
  Icon: typeof Calendar;
}[] = [
  { id: 'Events', subtitle: 'Upcoming Agenda', Icon: Calendar },
  { id: 'Food', subtitle: 'Spots & Recipes', Icon: Utensils },
  { id: 'Travel', subtitle: 'Stays & Guides', Icon: Compass },
  { id: 'Watchlist', subtitle: 'Films & Essays', Icon: Film },
  { id: 'Products', subtitle: 'Objects & Gear', Icon: Package },
  { id: 'General', subtitle: 'Notes & Links', Icon: FileText },
];

const CARD_DECK_VARIANTS = {
  enter: (direction: number) => ({
    x: direction > 0 ? 44 : -44,
    opacity: 0,
    scale: 0.95,
    rotate: direction > 0 ? 2 : -2,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: SPRING_FLUID,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -90 : 90,
    opacity: 0,
    scale: 0.94,
    rotate: direction > 0 ? -4 : 4,
    transition: { duration: 0.2, ease: [0.4, 0, 1, 1] as [number, number, number, number] },
  }),
};

interface DraggableDeckCardProps {
  item: SaveItem;
  direction: number;
  canSwipe: boolean;
  onSwipe: (dir: -1 | 1) => void;
  onOpenDetail: (id: string) => void;
  onOpenCategory: (category: SaveCategory) => void;
}

function DraggableDeckCard({
  item,
  direction,
  canSwipe,
  onSwipe,
  onOpenDetail,
  onOpenCategory,
}: DraggableDeckCardProps) {
  const dragX = useMotionValue(0);
  const rotate = useTransform(dragX, [-160, 0, 160], [-6, 0, 6]);
  const cardOpacity = useTransform(dragX, [-200, -100, 0, 100, 200], [0.65, 0.95, 1, 0.95, 0.65]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!canSwipe) return;
    if (info.offset.x < -55 || info.velocity.x < -380) {
      onSwipe(1);
    } else if (info.offset.x > 55 || info.velocity.x > 380) {
      onSwipe(-1);
    }
  };

  return (
    <motion.article
      key={item.id}
      custom={direction}
      variants={CARD_DECK_VARIANTS}
      initial="enter"
      animate="center"
      exit="exit"
      drag={canSwipe ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.42}
      onDragEnd={handleDragEnd}
      style={{ x: dragX, rotate, opacity: cardOpacity }}
      whileDrag={{ cursor: 'grabbing', scale: 1.01 }}
      className="relative rounded-[20px] bg-stone-card border border-stone-tint overflow-hidden shadow-sm cursor-grab active:cursor-grabbing touch-pan-y"
    >
      <div className="relative h-48 md:h-56 overflow-hidden">
        <SaveMediaThumb
          imageUrl={item.imageUrl}
          alt={item.imageAlt || item.title}
          title={item.title}
          category={item.category}
          sourceDomain={item.sourceDomain}
          className="w-full h-full pointer-events-none select-none"
        />
        <button
          type="button"
          onClick={() => onOpenCategory(item.category)}
          className="absolute top-3 left-3 rounded-lg bg-charcoal/85 hover:bg-charcoal text-stone px-2.5 py-1 font-mono text-xs backdrop-blur-xs transition-colors"
        >
          {item.category}
        </button>
      </div>

      <div className="p-4 flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-ink truncate">{item.title}</h2>
          <span className="font-mono text-xs text-ink-secondary shrink-0 tabular-nums">
            {item.relativeTime}
          </span>
        </div>
        <p className="text-sm text-ink-secondary leading-relaxed line-clamp-2">{item.summary}</p>
        <div className="pt-2.5 mt-1 border-t border-stone-tint flex items-center justify-between">
          <span className="font-mono text-xs text-ink-secondary truncate">{item.sourceDomain}</span>
          <motion.button
            type="button"
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onOpenDetail(item.id)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-terracotta transition-colors min-h-[36px] pl-2"
          >
            <span>Open detail</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

export function KineticStackHome({
  profile,
  saves,
  pendingLinks,
  analyzing,
  onAnalysePending,
  onOpenDetail,
  onOpenLibrary,
  onOpenCategory,
  onOpenSearch,
  onOpenQuickSave,
}: KineticStackHomeProps) {
  const [deckIndex, setDeckIndex] = useState(0);
  const [swipeDir, setSwipeDir] = useState<1 | -1>(1);

  const categoryCounts = useMemo(() => {
    const counts: Record<SaveCategory, number> = {
      Events: 0,
      Food: 0,
      Travel: 0,
      Watchlist: 0,
      Products: 0,
      General: 0,
    };
    for (const item of saves) {
      counts[item.category] += 1;
    }
    return counts;
  }, [saves]);

  // Only show the 5 most recent saves in Top of stack
  const deckItems = useMemo(() => saves.slice(0, 5), [saves]);

  const safeIndex = deckItems.length > 0 ? deckIndex % deckItems.length : 0;
  const activeCard = deckItems[safeIndex];
  const nextCard = deckItems.length > 1 ? deckItems[(safeIndex + 1) % deckItems.length] : null;

  const upcomingEvent = useMemo(
    () => saves.find((s) => s.isUpcomingEvent) || saves.find((s) => s.category === 'Events'),
    [saves]
  );

  const cycleCard = (dir: -1 | 1) => {
    if (deckItems.length <= 1) return;
    setSwipeDir(dir);
    setDeckIndex((prev) => (prev + dir + deckItems.length) % deckItems.length);
  };

  const pendingCount = pendingLinks.length;
  const totalCount = saves.length + pendingCount;
  const progressRatio = totalCount > 0 ? (totalCount - pendingCount) / totalCount : 1;
  const dashOffset = analyzing ? 0 : Math.round(289 * (1 - progressRatio));

  const firstName = profile.name.split(' ')[0] || 'Maya';

  return (
    <div className="min-h-screen bg-charcoal text-stone flex flex-col">
      {/* Upper Charcoal Stage: Inbox Pulse & Tactile Radial Dial */}
      <header className="w-full max-w-[430px] md:max-w-6xl mx-auto px-5 md:px-8 pt-4 pb-6 md:pb-8 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-terracotta shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-widest text-ink-muted whitespace-nowrap">
              SaveSense
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={onOpenQuickSave}
              className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-stone text-ink px-4 min-h-[40px] text-xs font-semibold hover:bg-stone-card transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Quick save</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              transition={SPRING_SNAPPY}
              onClick={onOpenSearch}
              aria-label="Search saves"
              className="w-11 h-11 rounded-full bg-charcoal-soft border border-charcoal-border text-stone flex items-center justify-center hover:bg-charcoal-border transition-colors shrink-0"
            >
              <Search className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              transition={SPRING_SNAPPY}
              onClick={onOpenLibrary}
              aria-label={`${profile.name} library`}
              className="w-11 h-11 rounded-full overflow-hidden border border-charcoal-border block shrink-0 hover:border-stone transition-colors"
            >
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </motion.button>
          </div>
        </div>

        {/* Tactile Radial Dial + Greeting */}
        <div className="flex items-center justify-between gap-4 md:gap-8 py-1">
          <div className="flex items-center gap-4 md:gap-6 flex-1 min-w-0">
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
                <circle
                  cx="56"
                  cy="56"
                  r="46"
                  fill="none"
                  stroke="#32322F"
                  strokeWidth="4"
                  strokeDasharray="3 5"
                />
                <motion.circle
                  cx="56"
                  cy="56"
                  r="46"
                  fill="none"
                  stroke="#F2EFE9"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="289"
                  initial={false}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={SPRING_GENTLE}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={pendingCount}
                    initial={{ opacity: 0, y: 8, scale: 0.85 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.85 }}
                    transition={SPRING_SNAPPY}
                    className="text-2xl font-semibold text-stone tabular-nums leading-none"
                  >
                    {String(pendingCount).padStart(2, '0')}
                  </motion.span>
                </AnimatePresence>
                <span className="font-mono text-xs text-ink-muted mt-1">pending</span>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-start gap-2.5 min-w-0">
              <div>
                <p className="text-lg md:text-2xl font-semibold text-stone leading-snug">
                  Morning, {firstName}
                </p>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={analyzing ? 'sorting' : pendingCount > 0 ? `p-${pendingCount}` : 'done'}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: EASE_SETTLE }}
                    className="text-sm text-ink-muted mt-0.5"
                  >
                    {analyzing
                      ? 'Sorting links into your curated stack…'
                      : pendingCount > 0
                      ? `${pendingCount} new ${pendingCount === 1 ? 'link' : 'links'} ready to sort into your stack.`
                      : `All ${saves.length} saves organized and searchable.`}
                  </motion.p>
                </AnimatePresence>
              </div>
              <motion.button
                type="button"
                whileHover={pendingCount > 0 && !analyzing ? { scale: 1.03 } : undefined}
                whileTap={pendingCount > 0 && !analyzing ? { scale: 0.94 } : undefined}
                transition={SPRING_SNAPPY}
                onClick={onAnalysePending}
                disabled={pendingCount === 0 || analyzing}
                className={`inline-flex items-center gap-2 rounded-full px-4 min-h-[40px] text-xs font-semibold transition-colors whitespace-nowrap ${
                  pendingCount > 0 || analyzing
                    ? 'bg-stone text-ink hover:bg-stone-card'
                    : 'bg-charcoal-soft text-ink-muted border border-charcoal-border cursor-default'
                }`}
              >
                <motion.span
                  animate={analyzing ? { rotate: 360 } : { rotate: 0 }}
                  transition={
                    analyzing
                      ? { repeat: Infinity, duration: 1.1, ease: 'linear' }
                      : { duration: 0.2 }
                  }
                  className="inline-flex"
                >
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                </motion.span>
                <span>
                  {analyzing
                    ? 'Sorting…'
                    : pendingCount > 0
                    ? `Analyse ${pendingCount}`
                    : 'All sorted'}
                </span>
              </motion.button>
            </div>
          </div>

          {/* Desktop Quick Stats Strip */}
          <div className="hidden lg:grid grid-cols-3 divide-x divide-charcoal-border rounded-[20px] bg-charcoal-soft border border-charcoal-border py-4 px-2 w-[360px] shrink-0 text-center">
            <div className="px-3">
              <p className="text-xl font-semibold text-stone tabular-nums">{saves.length}</p>
              <p className="font-mono text-xs text-ink-muted uppercase mt-0.5">Analyzed</p>
            </div>
            <div className="px-3">
              <p className="text-xl font-semibold text-stone tabular-nums">
                {String(pendingCount).padStart(2, '0')}
              </p>
              <p className="font-mono text-xs text-ink-muted uppercase mt-0.5">Pending</p>
            </div>
            <div className="px-3">
              <p className="text-xl font-semibold text-stone tabular-nums">{totalCount}</p>
              <p className="font-mono text-xs text-ink-muted uppercase mt-0.5">Total</p>
            </div>
          </div>
        </div>
      </header>

      {/* Lower Warm Stone Sheet */}
      <motion.main
        initial={{ y: 20, opacity: 0.92 }}
        animate={{ y: 0, opacity: 1 }}
        transition={SPRING_FLUID}
        className="flex-1 bg-stone text-ink rounded-t-[28px] w-full pb-28"
      >
        <div className="max-w-[430px] md:max-w-6xl mx-auto px-5 md:px-8 pt-6 md:pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Upcoming Event (above) + Top of Stack (recent 5) */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              {/* Compact Upcoming Event Strip */}
              {upcomingEvent && (
                <motion.section
                  aria-label="Upcoming event"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => onOpenCategory('Events')}
                  className="rounded-[20px] bg-stone-card border border-stone-tint p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:border-ink/30 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-terracotta-soft text-terracotta flex flex-col items-center justify-center shrink-0">
                      <span className="font-mono text-xs font-semibold leading-none tabular-nums">
                        {upcomingEvent.eventDay || '08'}
                      </span>
                      <span className="font-mono text-[10px] uppercase leading-none mt-1">
                        {upcomingEvent.eventMonth || 'Dec'}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">
                        {upcomingEvent.title}
                      </p>
                      <p className="text-xs text-ink-secondary truncate">
                        {upcomingEvent.eventSubtitle || 'SFMOMA · In 2 days'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenCategory('Events');
                    }}
                    aria-label="Open Events agenda"
                    className="w-10 h-10 rounded-full bg-stone flex items-center justify-center text-ink shrink-0 hover:bg-stone-tint transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </motion.section>
              )}

              {/* Stacked Card Deck — Recent 5 */}
              <section aria-label="Curated stack" className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                    Top of stack
                  </span>
                  <div className="flex items-center gap-1.5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => cycleCard(-1)}
                      disabled={deckItems.length <= 1}
                      aria-label="Previous card"
                      className="w-9 h-9 rounded-full bg-stone-card border border-stone-tint flex items-center justify-center text-ink hover:bg-stone-tint transition-colors disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </motion.button>
                    <span className="font-mono text-xs text-ink-secondary tabular-nums px-1.5">
                      {deckItems.length > 0 ? `${safeIndex + 1} / ${deckItems.length}` : '0 / 0'}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => cycleCard(1)}
                      disabled={deckItems.length <= 1}
                      aria-label="Next card"
                      className="w-9 h-9 rounded-full bg-stone-card border border-stone-tint flex items-center justify-center text-ink hover:bg-stone-tint transition-colors disabled:opacity-40"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </motion.button>
                  </div>
                </div>

                {activeCard ? (
                  <div className="relative pb-3 select-none">
                    {/* Peeking Card Behind */}
                    {nextCard && (
                      <motion.div
                        key={`peek-${nextCard.id}`}
                        initial={{ scale: 0.94, opacity: 0.6 }}
                        animate={{ scale: 0.97, opacity: 1 }}
                        transition={SPRING_FLUID}
                        aria-hidden="true"
                        className="absolute inset-x-3 bottom-0 top-4 rounded-[20px] bg-stone-tint border border-stone-tint/80"
                      />
                    )}

                    {/* Active Draggable Front Card */}
                    <AnimatePresence mode="wait" custom={swipeDir} initial={false}>
                      <DraggableDeckCard
                        key={activeCard.id}
                        item={activeCard}
                        direction={swipeDir}
                        canSwipe={deckItems.length > 1}
                        onSwipe={cycleCard}
                        onOpenDetail={onOpenDetail}
                        onOpenCategory={onOpenCategory}
                      />
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="rounded-[20px] bg-stone-card border border-stone-tint p-8 text-center">
                    <p className="text-sm font-semibold text-ink">Your stack is empty</p>
                    <p className="text-xs text-ink-secondary mt-1">
                      Paste a link to add one to your stack.
                    </p>
                  </div>
                )}
              </section>
            </div>

            {/* Right Column: Category Spaces Directory */}
            <section aria-label="Category spaces" className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                  Categories
                </span>
                <span className="font-mono text-xs text-ink-secondary tabular-nums">
                  6 spaces
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {CATEGORY_META.map(({ id, subtitle, Icon }) => {
                  const count = categoryCounts[id];
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => onOpenCategory(id)}
                      className="group text-left rounded-[20px] bg-stone-card border border-stone-tint p-4 flex flex-col justify-between gap-4 hover:border-ink/30 transition-colors min-h-[124px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-10 h-10 rounded-xl bg-stone text-ink flex items-center justify-center group-hover:bg-charcoal group-hover:text-stone transition-colors shrink-0">
                          <Icon className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                        </div>
                        <span className="font-mono text-xs font-medium text-ink-secondary tabular-nums">
                          {String(count).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="text-sm font-semibold text-ink truncate">{id}</h3>
                          <ArrowRight
                            className="w-3.5 h-3.5 text-ink-secondary opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-xs text-ink-secondary truncate mt-0.5">{subtitle}</p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </motion.main>
    </div>
  );
}
