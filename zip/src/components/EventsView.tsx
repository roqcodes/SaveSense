import { useMemo, useState } from 'react';
import { ArrowLeft, Calendar, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SaveItem } from '../types';
import { downloadEventIcs } from '../utils/calendar';
import { EASE_SETTLE, SPRING_FLUID, SPRING_SNAPPY } from '../utils/motion';
import { SaveMediaThumb } from './SaveMediaThumb';

interface EventsViewProps {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
  onToggleCalendar: (id: string) => void;
}

export function EventsView({
  items,
  onBack,
  onOpenDetail,
  onToggleCalendar,
}: EventsViewProps) {
  const [onlyAdded, setOnlyAdded] = useState(false);

  const eventItems = useMemo(() => {
    const allEvents = items.filter((item) => item.category === 'Events');
    if (onlyAdded) return allEvents.filter((item) => item.calendarAdded);
    return allEvents;
  }, [items, onlyAdded]);

  const totalEventsCount = items.filter((item) => item.category === 'Events').length;
  const heroEvent = eventItems[0];
  const restEvents = eventItems.slice(1);

  const handleToggleAndDownload = (eventItem: SaveItem) => {
    if (!eventItem.calendarAdded) {
      downloadEventIcs(eventItem);
    }
    onToggleCalendar(eventItem.id);
  };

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
            EVENTS · {String(totalEventsCount).padStart(2, '0')}
          </span>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={() => setOnlyAdded((prev) => !prev)}
            aria-label={onlyAdded ? 'Show all events' : 'Filter added to calendar'}
            aria-pressed={onlyAdded}
            className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
              onlyAdded
                ? 'bg-terracotta border-terracotta text-stone'
                : 'bg-charcoal-soft border-charcoal-border text-stone hover:bg-charcoal-border'
            }`}
          >
            <Calendar className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </motion.button>
        </div>

        <div className="flex flex-col gap-2">
          <div>
            <span className="inline-block rounded-full bg-terracotta text-stone px-3 py-1 text-xs font-medium tabular-nums">
              {heroEvent?.countdownLabel ? `Next ${heroEvent.countdownLabel.toLowerCase()}` : 'Agenda'}
            </span>
          </div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold text-stone leading-tight">
                Upcoming Agenda
              </h1>
              <p className="text-xs md:text-sm text-ink-muted mt-1">
                {onlyAdded
                  ? 'Showing events added to your calendar'
                  : 'Dates & venues extracted automatically'}
              </p>
            </div>
            <span className="font-mono text-xs text-ink-muted shrink-0 tabular-nums">
              Dec – Jan
            </span>
          </div>
        </div>
      </header>

      {/* Lower Warm Stone Timeline Sheet */}
      <motion.main
        initial={{ y: 20, opacity: 0.94 }}
        animate={{ y: 0, opacity: 1 }}
        transition={SPRING_FLUID}
        className="flex-1 bg-stone text-ink rounded-t-[28px] w-full pb-28"
      >
        <div className="max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-6">
          {eventItems.length === 0 ? (
            <div className="rounded-[20px] bg-stone-card border border-stone-tint p-8 text-center">
              <p className="text-sm font-semibold text-ink">No matching events</p>
              <p className="text-xs text-ink-secondary mt-1">
                {onlyAdded
                  ? 'Tap the calendar icon above to see all upcoming events.'
                  : 'Paste an exhibition, concert, or market link to populate your agenda.'}
              </p>
            </div>
          ) : (
            <div className="relative flex flex-col gap-5">
              {/* Vertical Timeline Rail */}
              <div
                aria-hidden="true"
                className="absolute left-[22px] top-12 bottom-8 w-px bg-stone-tint"
              />

              {/* Next Hero Event Row */}
              {heroEvent && (
                <motion.div
                  layout="position"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={SPRING_FLUID}
                  className="relative flex items-start gap-3.5 md:gap-5"
                >
                  {/* Solid Terracotta Date Node */}
                  <div className="relative z-10 w-11 h-11 rounded-full bg-terracotta text-stone flex flex-col items-center justify-center shrink-0 shadow-xs">
                    <span className="font-mono text-xs font-semibold leading-none tabular-nums">
                      {heroEvent.eventDay || '08'}
                    </span>
                    <span className="font-mono text-[9px] uppercase leading-none mt-0.5 tracking-wider">
                      {heroEvent.eventMonth || 'DEC'}
                    </span>
                  </div>

                  {/* Hero Event Card */}
                  <article className="flex-1 min-w-0 rounded-[20px] bg-stone-card border border-stone-tint overflow-hidden shadow-xs">
                    <div
                      onClick={() => onOpenDetail(heroEvent.id)}
                      className="cursor-pointer"
                    >
                      <div className="h-44 md:h-60 overflow-hidden">
                        <SaveMediaThumb
                          imageUrl={heroEvent.imageUrl}
                          alt={heroEvent.imageAlt || heroEvent.title}
                          title={heroEvent.title}
                          category="Events"
                          sourceDomain={heroEvent.sourceDomain}
                          className="w-full h-full hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>

                      <div className="p-4 pb-3 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs text-ink-secondary tabular-nums truncate">
                            {heroEvent.eventTime || '18:30'} · {heroEvent.eventVenue || 'SFMOMA'}
                          </span>
                          <span className="font-mono text-xs font-semibold text-terracotta shrink-0 tabular-nums">
                            {heroEvent.countdownLabel || 'In 2 days'}
                          </span>
                        </div>

                        <h2 className="text-lg font-semibold text-ink leading-snug">
                          {heroEvent.title}
                        </h2>
                        <p className="text-xs text-ink-secondary leading-relaxed">
                          {heroEvent.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-1 flex items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => handleToggleAndDownload(heroEvent)}
                        className={`flex-1 rounded-full min-h-[42px] px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                          heroEvent.calendarAdded
                            ? 'bg-charcoal text-stone'
                            : 'bg-charcoal text-stone hover:bg-charcoal-soft'
                        }`}
                      >
                        {heroEvent.calendarAdded ? (
                          <>
                            <span>Added</span>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          </>
                        ) : (
                          <span>Add to calendar</span>
                        )}
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => onOpenDetail(heroEvent.id)}
                        className="rounded-full bg-stone border border-stone-tint text-ink min-h-[42px] px-4 text-xs font-semibold hover:bg-stone-tint transition-colors whitespace-nowrap"
                      >
                        Details
                      </motion.button>
                    </div>
                  </article>
                </motion.div>
              )}

              {/* Subsequent Chronological Event Rows */}
              <AnimatePresence mode="popLayout" initial={false}>
                {restEvents.map((ev, idx) => (
                  <motion.div
                    layout="position"
                    key={ev.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, delay: idx * 0.04, ease: EASE_SETTLE }}
                    className="relative flex items-start gap-3.5 md:gap-5"
                  >
                    {/* Subtle White Date Node */}
                    <div className="relative z-10 w-11 h-11 rounded-full bg-stone-card border border-stone-tint text-ink flex flex-col items-center justify-center shrink-0">
                      <span className="font-mono text-xs font-semibold leading-none tabular-nums">
                        {ev.eventDay || '14'}
                      </span>
                      <span className="font-mono text-[9px] uppercase text-ink-secondary leading-none mt-0.5 tracking-wider">
                        {ev.eventMonth || 'DEC'}
                      </span>
                    </div>

                    {/* Compact Agenda Card */}
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.99 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => onOpenDetail(ev.id)}
                      className="flex-1 min-w-0 text-left rounded-[20px] bg-stone-card border border-stone-tint p-4 flex flex-col gap-1.5 hover:border-ink/25 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-ink-secondary tabular-nums truncate">
                          {ev.eventTime || '20:00'} · {ev.eventVenue || ev.sourceDomain}
                        </span>
                        <span className="font-mono text-xs text-ink-secondary shrink-0">
                          {ev.eventType || 'Event'}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-ink leading-snug">
                        {ev.title}
                      </h3>
                      <p className="text-xs text-ink-secondary leading-relaxed">{ev.summary}</p>
                    </motion.button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.main>
    </div>
  );
}
