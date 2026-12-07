import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  ExternalLink,
  MapPin,
  MoreHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SaveCategory, SaveItem } from '../types';
import { downloadEventIcs } from '../utils/calendar';
import { EASE_SETTLE, SPRING_FLUID, SPRING_SNAPPY } from '../utils/motion';
import { SaveMediaThumb } from './SaveMediaThumb';

interface SaveDetailViewProps {
  item: SaveItem;
  onBack: () => void;
  onToggleCalendar: (id: string) => void;
  onToggleWatched: (id: string) => void;
  onChangeCategory: (id: string, category: SaveCategory) => void;
  onDelete: (id: string) => void;
}

const ALL_CATEGORIES: SaveCategory[] = [
  'Events',
  'Food',
  'Travel',
  'Watchlist',
  'Products',
  'General',
];

export function SaveDetailView({
  item,
  onBack,
  onToggleCalendar,
  onToggleWatched,
  onChangeCategory,
  onDelete,
}: SaveDetailViewProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [calendarFeedback, setCalendarFeedback] = useState(false);

  const handlePrimaryAction = () => {
    if (item.category === 'Events') {
      downloadEventIcs(item);
      onToggleCalendar(item.id);
      setCalendarFeedback(true);
      setTimeout(() => setCalendarFeedback(false), 2500);
      return;
    }
    if (item.category === 'Watchlist') {
      onToggleWatched(item.id);
      return;
    }
    window.open(item.sourceUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-charcoal text-stone flex flex-col">
      {/* Upper Charcoal Hero Stage */}
      <header className="w-full max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-4 pb-6 flex flex-col gap-4 relative">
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

          <span className="font-mono text-xs uppercase tracking-widest text-ink-muted truncate">
            {item.category} · {item.matchScore ?? 94}% match
          </span>

          <div className="relative">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              transition={SPRING_SNAPPY}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="More options"
              aria-expanded={menuOpen}
              className="w-11 h-11 rounded-full bg-charcoal-soft border border-charcoal-border text-stone flex items-center justify-center hover:bg-charcoal-border transition-colors shrink-0"
            >
              <MoreHorizontal className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </motion.button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, scale: 0.94, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -6 }}
                  transition={SPRING_SNAPPY}
                  style={{ transformOrigin: 'top right' }}
                  className="absolute right-0 mt-2 w-52 rounded-[18px] bg-stone-card text-ink border border-stone-tint shadow-xl p-2 z-30 flex flex-col gap-1"
                >
                  <p className="px-2.5 py-1 font-mono text-[11px] uppercase text-ink-secondary">
                    Move to category
                  </p>
                  {ALL_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onChangeCategory(item.id, cat);
                        setMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                        item.category === cat
                          ? 'bg-stone font-semibold text-ink'
                          : 'hover:bg-stone/60 text-ink-secondary'
                      }`}
                    >
                      <span>{cat}</span>
                      {item.category === cat && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </button>
                  ))}
                  <div className="my-1 border-t border-stone-tint" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete(item.id);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-medium text-terracotta hover:bg-terracotta-soft flex items-center gap-2 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove from stack</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={SPRING_FLUID}
          className="relative rounded-[20px] overflow-hidden border border-charcoal-border"
        >
          <SaveMediaThumb
            imageUrl={item.imageUrl}
            alt={item.imageAlt || item.title}
            title={item.title}
            category={item.category}
            sourceDomain={item.sourceDomain}
            className="w-full h-48 md:h-72"
          />
        </motion.div>
      </header>

      {/* Lower Warm Stone Detail Sheet */}
      <motion.main
        initial={{ y: 26, opacity: 0.9 }}
        animate={{ y: 0, opacity: 1 }}
        transition={SPRING_FLUID}
        className="flex-1 bg-stone text-ink rounded-t-[28px] w-full pb-28"
      >
        <div className="max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-6 flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left / Primary Column */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              {/* Title, Timing & Summary */}
              <motion.section
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.04, ease: EASE_SETTLE }}
                className="flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-terracotta tabular-nums">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{item.countdownLabel || item.relativeTime}</span>
                  </span>
                  <span className="font-mono text-xs text-ink-secondary">{item.sourceDomain}</span>
                </div>

                <h1 className="text-2xl md:text-3xl font-semibold text-ink leading-tight">
                  {item.title}
                </h1>
                <p className="text-sm text-ink-secondary leading-relaxed">{item.summary}</p>

                {item.tags.length > 0 && (
                  <p className="font-mono text-xs text-ink-secondary pt-1">
                    {item.tags.map((tag) => `#${tag}`).join(' · ')}
                  </p>
                )}
              </motion.section>

              {/* Structured Info Card */}
              <motion.section
                aria-label={item.detailsTitle}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: 0.09, ease: EASE_SETTLE }}
                className="rounded-[20px] bg-stone-card border border-stone-tint p-4 flex flex-col gap-3"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-ink" strokeWidth={2} aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-ink">{item.detailsTitle}</h2>
                </div>

                <dl className="flex flex-col gap-2.5 pt-2.5 border-t border-stone-tint text-sm">
                  {item.details.map((field) => (
                    <div key={field.label} className="flex items-baseline justify-between gap-4">
                      <dt className="text-ink-secondary">{field.label}</dt>
                      <dd
                        className={`text-xs font-medium text-ink text-right ${
                          field.tabular ? 'font-mono tabular-nums' : 'font-semibold'
                        }`}
                      >
                        {field.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </motion.section>
            </div>

            {/* Right Column: Key Insights */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              <motion.section
                aria-label="Key insights"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: 0.14, ease: EASE_SETTLE }}
                className="rounded-[20px] bg-stone-card border border-stone-tint p-4 flex flex-col gap-3"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-ink" strokeWidth={2} aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-ink">Key insights</h2>
                </div>
                <ul className="flex flex-col gap-2.5 text-xs text-ink-secondary leading-relaxed">
                  {item.insights.map((insight, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-ink font-semibold shrink-0" aria-hidden="true">
                        —
                      </span>
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </motion.section>

              <AnimatePresence>
                {calendarFeedback && (
                  <motion.div
                    role="status"
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    className="rounded-[16px] bg-terracotta-soft text-terracotta px-4 py-3 text-xs font-medium flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Calendar invite downloaded (.ics) and marked as added.</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.main>

      {/* Floating Charcoal Action Bar */}
      <motion.footer
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...SPRING_FLUID, delay: 0.08 }}
        className="fixed bottom-4 inset-x-0 z-40 px-5 pointer-events-none"
      >
        <div className="max-w-[350px] md:max-w-[420px] mx-auto rounded-full bg-charcoal/95 backdrop-blur-md text-stone p-1.5 flex items-center gap-1.5 shadow-xl border border-charcoal-border pointer-events-auto">
          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            onClick={handlePrimaryAction}
            className="flex-1 rounded-full bg-stone text-ink min-h-[44px] px-4 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-stone-card transition-colors whitespace-nowrap"
          >
            {item.category === 'Events' ? (
              <>
                {item.calendarAdded ? (
                  <CheckCircle2 className="w-4 h-4 text-terracotta" aria-hidden="true" />
                ) : (
                  <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{item.calendarAdded ? 'Added to calendar' : 'Add to calendar'}</span>
              </>
            ) : item.category === 'Watchlist' ? (
              <>
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>{item.watched ? 'Watched ✓' : 'Mark watched'}</span>
              </>
            ) : (
              <>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                <span>Open source</span>
              </>
            )}
          </motion.button>

          {item.venueQuery && (
            <motion.a
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              transition={SPRING_SNAPPY}
              href={`https://maps.google.com/?q=${encodeURIComponent(item.venueQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open venue in Maps"
              className="w-11 h-11 rounded-full bg-charcoal-soft text-stone flex items-center justify-center hover:bg-charcoal-border transition-colors shrink-0"
            >
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </motion.a>
          )}

          <motion.a
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open original link"
            className="w-11 h-11 rounded-full bg-charcoal-soft text-stone flex items-center justify-center hover:bg-charcoal-border transition-colors shrink-0"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </motion.a>
        </div>
      </motion.footer>
    </div>
  );
}
