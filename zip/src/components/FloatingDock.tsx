import { Layers, Plus, User } from 'lucide-react';
import { motion } from 'motion/react';
import { ActiveRoute } from '../types';
import { SPRING_FLUID, SPRING_SNAPPY } from '../utils/motion';

interface FloatingDockProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: 'stack' | 'library') => void;
  onOpenQuickSave: () => void;
}

export function FloatingDock({
  activeRoute,
  onNavigate,
  onOpenQuickSave,
}: FloatingDockProps) {
  const isStack = activeRoute !== 'library' && activeRoute !== 'detail';
  const isLibrary = activeRoute === 'library';

  return (
    <motion.nav
      aria-label="Primary navigation"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={SPRING_FLUID}
      className="fixed bottom-4 inset-x-0 z-40 px-5 pointer-events-none"
    >
      <div className="max-w-[350px] mx-auto rounded-full bg-charcoal/95 backdrop-blur-md text-stone px-3 py-1.5 flex items-center justify-between shadow-xl border border-charcoal-border pointer-events-auto">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => onNavigate('stack')}
          aria-current={isStack ? 'page' : undefined}
          className={`relative inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-full text-xs whitespace-nowrap shrink-0 transition-colors ${
            isStack ? 'text-stone font-semibold' : 'text-ink-muted hover:text-stone font-medium'
          }`}
        >
          {isStack && (
            <motion.span
              layoutId="dock-active-pill"
              transition={SPRING_SNAPPY}
              className="absolute inset-0 rounded-full bg-charcoal-soft"
              aria-hidden="true"
            />
          )}
          <Layers className="relative z-10 w-4 h-4" strokeWidth={2} aria-hidden="true" />
          <span className="relative z-10">Stack</span>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.91 }}
          transition={SPRING_SNAPPY}
          onClick={onOpenQuickSave}
          aria-label="Paste new link"
          className="w-11 h-11 rounded-full bg-stone text-ink flex items-center justify-center shrink-0 shadow-sm"
        >
          <Plus className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => onNavigate('library')}
          aria-current={isLibrary ? 'page' : undefined}
          className={`relative inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-full text-xs whitespace-nowrap shrink-0 transition-colors ${
            isLibrary ? 'text-stone font-semibold' : 'text-ink-muted hover:text-stone font-medium'
          }`}
        >
          {isLibrary && (
            <motion.span
              layoutId="dock-active-pill"
              transition={SPRING_SNAPPY}
              className="absolute inset-0 rounded-full bg-charcoal-soft"
              aria-hidden="true"
            />
          )}
          <User className="relative z-10 w-4 h-4" strokeWidth={2} aria-hidden="true" />
          <span className="relative z-10">Library</span>
        </motion.button>
      </div>
    </motion.nav>
  );
}
