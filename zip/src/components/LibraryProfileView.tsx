import { FormEvent, useState } from 'react';
import {
  Check,
  ChevronRight,
  Download,
  Hourglass,
  RotateCcw,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PendingLink, SaveItem, UserProfile } from '../types';
import {
  MODAL_DIALOG_VARIANTS,
  SHEET_BACKDROP_VARIANTS,
  SPRING_FLUID,
  SPRING_SNAPPY,
} from '../utils/motion';
import { SaveMediaThumb } from './SaveMediaThumb';

interface LibraryProfileViewProps {
  profile: UserProfile;
  saves: SaveItem[];
  pendingLinks: PendingLink[];
  onUpdateProfile: (profile: UserProfile) => void;
  onOpenDetail: (id: string) => void;
  onDeleteSave: (id: string) => void;
  onAnalyseSinglePending: (id: string) => void;
  onResetDemoData: () => void;
}

export function LibraryProfileView({
  profile,
  saves,
  pendingLinks,
  onUpdateProfile,
  onOpenDetail,
  onDeleteSave,
  onAnalyseSinglePending,
  onResetDemoData,
}: LibraryProfileViewProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [emailDraft, setEmailDraft] = useState(profile.email);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [signedOutNotice, setSignedOutNotice] = useState(false);

  const totalCount = saves.length + pendingLinks.length;

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim() || !emailDraft.trim()) return;
    onUpdateProfile({
      ...profile,
      name: nameDraft.trim(),
      email: emailDraft.trim(),
    });
    setEditingProfile(false);
  };

  const handleExportJson = () => {
    const data = JSON.stringify({ profile, saves, pendingLinks }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'savesense-library.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-charcoal text-stone flex flex-col">
      {/* Upper Charcoal Identity & Stats Stage */}
      <header className="w-full max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-4 pb-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            Library
          </span>
          <motion.button
            type="button"
            whileHover={{ rotate: 30, scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={() => setSettingsOpen(true)}
            aria-label="Account settings"
            className="w-11 h-11 rounded-full bg-charcoal-soft border border-charcoal-border text-stone flex items-center justify-center hover:bg-charcoal-border transition-colors"
          >
            <Settings className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </motion.button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          {/* Profile Identity */}
          <div className="flex items-center gap-4">
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border border-charcoal-border shrink-0"
            />
            {editingProfile ? (
              <motion.form
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SPRING_SNAPPY}
                onSubmit={handleSaveProfile}
                className="flex flex-col gap-2 min-w-0"
              >
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  aria-label="Display name"
                  className="rounded-lg bg-charcoal-soft border border-charcoal-border px-2.5 py-1.5 text-sm text-stone focus:outline-none focus:border-stone"
                />
                <input
                  type="email"
                  value={emailDraft}
                  onChange={(e) => setEmailDraft(e.target.value)}
                  aria-label="Email address"
                  className="rounded-lg bg-charcoal-soft border border-charcoal-border px-2.5 py-1.5 font-mono text-xs text-ink-muted focus:outline-none focus:border-stone"
                />
                <div className="flex items-center gap-2">
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center gap-1 rounded-full bg-stone text-ink px-3 py-1 text-xs font-semibold"
                  >
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>Save</span>
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(profile.name);
                      setEmailDraft(profile.email);
                      setEditingProfile(false);
                    }}
                    className="text-xs text-ink-muted hover:text-stone px-2 py-1"
                  >
                    Cancel
                  </button>
                </div>
              </motion.form>
            ) : (
              <div className="min-w-0">
                <h1 className="text-xl font-semibold text-stone truncate">{profile.name}</h1>
                <p className="font-mono text-xs text-ink-muted truncate">{profile.email}</p>
                <div className="flex items-center gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(profile.name);
                      setEmailDraft(profile.email);
                      setEditingProfile(true);
                    }}
                    className="text-xs font-semibold text-stone underline underline-offset-4 hover:opacity-80"
                  >
                    Edit profile
                  </button>
                  <span className="text-charcoal-border" aria-hidden="true">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => setSignedOutNotice((prev) => !prev)}
                    className="text-xs font-medium text-ink-muted hover:text-stone"
                  >
                    {signedOutNotice ? 'Local session active' : 'Sign out'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 3-Column Metrics */}
          <div className="grid grid-cols-3 divide-x divide-charcoal-border rounded-2xl bg-charcoal-soft border border-charcoal-border py-3 text-center md:w-[340px] shrink-0">
            <div className="flex flex-col items-center gap-0.5 px-2">
              <span className="text-lg font-semibold text-stone tabular-nums">
                {String(saves.length).padStart(2, '0')}
              </span>
              <span className="font-mono text-xs text-ink-muted uppercase">Analyzed</span>
            </div>
            <div className="flex flex-col items-center gap-0.5 px-2">
              <span className="text-lg font-semibold text-stone tabular-nums">
                {String(pendingLinks.length).padStart(2, '0')}
              </span>
              <span className="font-mono text-xs text-ink-muted uppercase">Pending</span>
            </div>
            <div className="flex flex-col items-center gap-0.5 px-2">
              <span className="text-lg font-semibold text-stone tabular-nums">
                {String(totalCount).padStart(2, '0')}
              </span>
              <span className="font-mono text-xs text-ink-muted uppercase">Total</span>
            </div>
          </div>
        </div>
      </header>

      {/* Lower Warm Stone Saved Collection Sheet */}
      <motion.main
        initial={{ y: 20, opacity: 0.94 }}
        animate={{ y: 0, opacity: 1 }}
        transition={SPRING_FLUID}
        className="flex-1 bg-stone text-ink rounded-t-[28px] w-full pb-28"
      >
        <div className="max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-5 flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-semibold text-ink">Saved collection</h2>
            <span className="font-mono text-xs text-ink-secondary">Tap to open</span>
          </div>

          {/* Pending Processing Rows */}
          <AnimatePresence>
            {pendingLinks.length > 0 && (
              <motion.div
                layout
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {pendingLinks.map((pending) => (
                    <motion.article
                      layout="position"
                      key={pending.id}
                      initial={{ opacity: 0, scale: 0.96, y: 6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, x: 16 }}
                      transition={SPRING_SNAPPY}
                      className="rounded-[20px] bg-stone-card border border-stone-tint p-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-stone flex items-center justify-center text-terracotta shrink-0">
                          <Hourglass className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink truncate">
                            {pending.displayUrl}
                          </p>
                          <p className="font-mono text-xs text-ink-secondary truncate">
                            {pending.capturedAt} · {pending.captureSource}
                          </p>
                        </div>
                      </div>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={() => onAnalyseSinglePending(pending.id)}
                        className="rounded-lg bg-terracotta-soft text-terracotta px-2.5 py-1.5 font-mono text-xs font-medium shrink-0 hover:bg-terracotta hover:text-stone transition-colors whitespace-nowrap"
                      >
                        Sort now
                      </motion.button>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compact Saved Rows */}
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {saves.map((item) => (
                <motion.div
                  layout="position"
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, x: -24 }}
                  whileHover={{ y: -1 }}
                  transition={SPRING_SNAPPY}
                  className="rounded-[20px] bg-stone-card border border-stone-tint p-3 flex items-center gap-3 hover:bg-stone-tint/30 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenDetail(item.id)}
                    className="flex-1 min-w-0 flex items-center gap-3 text-left"
                  >
                    <SaveMediaThumb
                      imageUrl={item.imageUrl}
                      alt={item.imageAlt || item.title}
                      title={item.title}
                      category={item.category}
                      sourceDomain={item.sourceDomain}
                      compact
                      className="w-11 h-11 rounded-xl border border-stone-tint shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs uppercase text-ink-secondary">
                          {item.category}
                        </span>
                        <span className="font-mono text-xs text-ink-secondary tabular-nums">
                          {item.relativeTime}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-ink truncate mt-0.5">
                        {item.title}
                      </h3>
                    </div>
                    <ChevronRight
                      className="w-4 h-4 text-ink-secondary shrink-0"
                      aria-hidden="true"
                    />
                  </button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    onClick={() => onDeleteSave(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-ink-secondary hover:text-terracotta hover:bg-terracotta-soft transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Quiet Footer Links */}
          <div className="flex items-center justify-center gap-3 pt-6">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="font-mono text-xs text-ink-secondary hover:text-ink underline-offset-4 hover:underline"
            >
              Privacy Policy
            </button>
            <span className="text-stone-tint" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="font-mono text-xs text-ink-secondary hover:text-ink underline-offset-4 hover:underline"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </motion.main>

      {/* Settings Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              variants={SHEET_BACKDROP_VARIANTS}
              initial="initial"
              animate="animate"
              exit="exit"
              className="fixed inset-0 bg-charcoal/70 backdrop-blur-[3px]"
              onClick={() => setSettingsOpen(false)}
              aria-hidden="true"
            />
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-label="Library settings"
              variants={MODAL_DIALOG_VARIANTS}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative z-10 w-full max-w-sm rounded-[24px] bg-stone text-ink border border-stone-tint p-5 flex flex-col gap-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-ink">Library preferences</h2>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close settings"
                  className="w-9 h-9 rounded-full bg-stone-card border border-stone-tint flex items-center justify-center"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              </div>
              <div className="flex flex-col gap-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    handleExportJson();
                    setSettingsOpen(false);
                  }}
                  className="w-full rounded-2xl bg-stone-card border border-stone-tint px-4 py-3 text-xs font-semibold text-ink flex items-center justify-between hover:bg-stone-tint/40 transition-colors"
                >
                  <span>Export library JSON</span>
                  <Download className="w-4 h-4 text-ink-secondary" aria-hidden="true" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onResetDemoData();
                    setSettingsOpen(false);
                  }}
                  className="w-full rounded-2xl bg-stone-card border border-stone-tint px-4 py-3 text-xs font-semibold text-terracotta flex items-center justify-between hover:bg-terracotta-soft transition-colors"
                >
                  <span>Restore initial sample stack</span>
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              </div>
            </motion.section>
          </div>
        )}
      </AnimatePresence>

      {/* Privacy / Terms Modal */}
      <AnimatePresence>
        {legalModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              variants={SHEET_BACKDROP_VARIANTS}
              initial="initial"
              animate="animate"
              exit="exit"
              className="fixed inset-0 bg-charcoal/70 backdrop-blur-[3px]"
              onClick={() => setLegalModal(null)}
              aria-hidden="true"
            />
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-label={legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
              variants={MODAL_DIALOG_VARIANTS}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative z-10 w-full max-w-md rounded-[24px] bg-stone text-ink border border-stone-tint p-5 flex flex-col gap-3 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-ink">
                  {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
                </h2>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setLegalModal(null)}
                  aria-label="Close modal"
                  className="w-9 h-9 rounded-full bg-stone-card border border-stone-tint flex items-center justify-center"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">
                {legalModal === 'privacy'
                  ? 'SaveSense stores your curated links, watchlists, and personal notes locally in your browser. Nothing is transmitted to external trackers or third-party ad networks.'
                  : 'SaveSense is a personal curation workspace. You retain full ownership of all saved links, exported calendar invites, and library JSON backups.'}
              </p>
            </motion.section>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
