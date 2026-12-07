import { FormEvent, useEffect, useState } from 'react';
import { Check, Clipboard, Link2, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BOTTOM_SHEET_VARIANTS,
  SHEET_BACKDROP_VARIANTS,
  SPRING_SNAPPY,
} from '../utils/motion';

interface QuickSaveSheetProps {
  open: boolean;
  onClose: () => void;
  onSaveUrl: (url: string) => void;
}

const DEFAULT_CLIPBOARD_URL = 'https://ny.eater.com/best-omakase-brooklyn';

const SAMPLE_LINKS = [
  { label: 'Brooklyn Omakase', url: 'https://ny.eater.com/best-omakase-brooklyn' },
  { label: 'MUBI Film', url: 'https://mubi.com/en/us/films/in-the-mood-for-love' },
  { label: 'Kyoto Ryokan', url: 'https://airbnb.com/rooms/kyoto-nishijin-machiyastay' },
];

export function QuickSaveSheet({ open, onClose, onSaveUrl }: QuickSaveSheetProps) {
  const [urlInput, setUrlInput] = useState(DEFAULT_CLIPBOARD_URL);
  const [clipboardUrl, setClipboardUrl] = useState(DEFAULT_CLIPBOARD_URL);
  const [submitting, setSubmitting] = useState(false);
  const [justPasted, setJustPasted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    setSubmitting(false);
    setJustPasted(false);

    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard
        .readText()
        .then((text) => {
          const trimmed = text.trim();
          if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
            setClipboardUrl(trimmed);
          }
        })
        .catch(() => {
          // Clipboard permission not granted; keep default suggestion
        });
    }
  }, [open]);

  const handlePasteClipboard = () => {
    setUrlInput(clipboardUrl);
    setErrorMsg('');
    setJustPasted(true);
    setTimeout(() => setJustPasted(false), 1200);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMsg('Enter a link URL to save and organize.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    setTimeout(() => {
      onSaveUrl(trimmed);
      setSubmitting(false);
      onClose();
    }, 320);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
          {/* Scrim */}
          <motion.div
            variants={SHEET_BACKDROP_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed inset-0 bg-charcoal/70 backdrop-blur-[3px]"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Tactile Warm Stone Sheet */}
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="ks-sheet-title"
            variants={BOTTOM_SHEET_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="relative z-10 w-full max-w-[430px] md:max-w-[480px] bg-stone text-ink rounded-t-[28px] md:rounded-[28px] px-5 pt-3 pb-8 md:p-6 flex flex-col gap-5 shadow-2xl border border-stone-tint"
          >
            <div className="w-10 h-1 rounded-full bg-stone-tint mx-auto md:hidden" aria-hidden="true" />

            <header className="flex items-center justify-between gap-3">
              <div>
                <h2 id="ks-sheet-title" className="text-xl font-semibold text-ink">
                  Drop into stack
                </h2>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Paste a link or share directly from any app.
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.92 }}
                transition={SPRING_SNAPPY}
                onClick={onClose}
                aria-label="Close quick save"
                className="w-11 h-11 rounded-full bg-stone-card border border-stone-tint flex items-center justify-center text-ink hover:bg-stone-tint transition-colors shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </motion.button>
            </header>

            {/* One-Tap Clipboard Card */}
            <div className="rounded-[20px] bg-stone-card border border-stone-tint p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-stone flex items-center justify-center text-ink shrink-0">
                  <Clipboard className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">Clipboard ready</p>
                  <p className="font-mono text-xs text-ink-secondary truncate">{clipboardUrl}</p>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.93 }}
                transition={SPRING_SNAPPY}
                onClick={handlePasteClipboard}
                className="inline-flex items-center gap-1 rounded-full bg-charcoal text-stone px-4 min-h-[40px] text-xs font-semibold shrink-0 hover:bg-charcoal-soft transition-colors whitespace-nowrap"
              >
                {justPasted ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pasted</span>
                  </>
                ) : (
                  <span>Paste</span>
                )}
              </motion.button>
            </div>

            {/* URL Input + Save Action */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div className="flex items-center gap-2.5 rounded-2xl bg-stone-card border border-stone-tint px-4 py-3 focus-within:border-ink transition-colors">
                <Link2 className="w-4 h-4 text-ink-secondary shrink-0" strokeWidth={2} aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Paste URL"
                  placeholder="https://..."
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full bg-transparent border-0 p-0 font-mono text-xs text-ink focus:outline-none focus:ring-0"
                />
              </div>

              <AnimatePresence>
                {errorMsg && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-xs font-medium text-terracotta px-1"
                    role="alert"
                  >
                    {errorMsg}
                  </motion.p>
                )}
              </AnimatePresence>

              {/* Quick Samples */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                <span className="font-mono text-xs text-ink-secondary shrink-0">Try:</span>
                {SAMPLE_LINKS.map((sample) => (
                  <motion.button
                    key={sample.url}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setUrlInput(sample.url);
                      setErrorMsg('');
                    }}
                    className="shrink-0 rounded-lg bg-stone-card border border-stone-tint px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink hover:border-ink transition-colors whitespace-nowrap"
                  >
                    {sample.label}
                  </motion.button>
                ))}
              </div>

              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SNAPPY}
                className="w-full rounded-full bg-charcoal text-stone min-h-[48px] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-charcoal-soft transition-colors disabled:opacity-70"
              >
                <Sparkles className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                <span>{submitting ? 'Saving & analysing…' : 'Save & analyse now'}</span>
              </motion.button>
            </form>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
