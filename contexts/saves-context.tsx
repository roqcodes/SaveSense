import { useAuth } from '@/contexts/auth-context';
import { captureSourcePlatform, analyzeEntry, deleteEntry, fetchUserEntries, insertSharedEntry, persistFlags } from '@/lib/shared-entries';
import { splitRows } from '@/lib/save-mapper';
import { PendingLink, SaveCategory, SaveItem, UserProfile } from '@/types/kinetic';
import { SharedEntryRow } from '@/types/shared-entry';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, DeviceEventEmitter } from 'react-native';
import { supabase } from '@/lib/supabase';

interface SavesContextValue {
  saves: SaveItem[];
  pendingLinks: PendingLink[];
  profile: UserProfile;
  analyzing: boolean;
  loading: boolean;
  error: string | null;
  setProfile: (profile: UserProfile) => void;
  handleAnalysePending: () => Promise<{ ok: number; failed: number }>;
  handleAnalyseSinglePending: (pendingId: string) => Promise<boolean>;
  handleSaveUrl: (url: string) => Promise<SaveItem | null>;
  handleToggleCalendar: (id: string) => void;
  handleToggleWatched: (id: string) => void;
  handleTogglePriceAlert: (id: string) => boolean;
  handleChangeCategory: (id: string, category: SaveCategory) => void;
  handleDeleteSave: (id: string) => void;
  getSaveById: (id: string) => SaveItem | undefined;
  refresh: () => Promise<void>;
}

const EMPTY_PROFILE: UserProfile = { name: 'You', email: '', avatarUrl: '' };

const SavesContext = createContext<SavesContextValue | null>(null);

function profileFromUser(user: { email?: string; user_metadata?: Record<string, unknown> } | null): UserProfile {
  if (!user) return EMPTY_PROFILE;
  const meta = user.user_metadata || {};
  const name =
    (typeof meta.full_name === 'string' && meta.full_name) ||
    (typeof meta.name === 'string' && meta.name) ||
    (user.email ? user.email.split('@')[0] : 'You');
  const avatar =
    (typeof meta.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta.picture === 'string' && meta.picture) ||
    '';
  return { name, email: user.email || '', avatarUrl: avatar };
}

export function SavesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [rows, setRows] = useState<SharedEntryRow[]>([]);
  const [profile, setProfileState] = useState<UserProfile>(EMPTY_PROFILE);
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) {
      setRows([]);
      setLoading(false);
      return;
    }
    try {
      const data = await fetchUserEntries();
      setRows(data);
      setError(null);
    } catch (err) {
      console.error('[Saves] refresh failed', err);
      setError('Could not load your stack. Pull back to this screen to retry.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    setProfileState(profileFromUser(user));
    setLoading(true);
    void refresh();
  }, [user, refresh]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`shared-entries-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'shared_entries', filter: `user_id=eq.${user.id}` },
        () => {
          void refresh();
        }
      )
      .subscribe();
    const shareSub = DeviceEventEmitter.addListener('onNewShareSaved', () => {
      void refresh();
    });
    const appSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => {
      void supabase.removeChannel(channel);
      shareSub.remove();
      appSub.remove();
    };
  }, [user, refresh]);

  const { saves, pending } = useMemo(() => splitRows(rows), [rows]);

  const findRow = useCallback((id: string) => rows.find((row) => row.id === id), [rows]);

  const setProfile = useCallback((next: UserProfile) => {
    setProfileState(next);
    void supabase.auth.updateUser({
      data: { full_name: next.name, name: next.name },
    });
  }, []);

  const handleAnalysePending = useCallback(async () => {
    const batch = rows.filter((row) => pending.some((p) => p.id === row.id));
    if (batch.length === 0 || analyzing) return { ok: 0, failed: 0 };
    setAnalyzing(true);
    let ok = 0;
    let failed = 0;
    for (const row of batch) {
      try {
        await analyzeEntry(row);
        ok += 1;
      } catch (err) {
        console.error('[Saves] analyse failed', row.id, err);
        failed += 1;
      }
    }
    await refresh();
    setAnalyzing(false);
    return { ok, failed };
  }, [analyzing, pending, refresh, rows]);

  const handleAnalyseSinglePending = useCallback(
    async (pendingId: string) => {
      const row = findRow(pendingId);
      if (!row) return false;
      setAnalyzing(true);
      try {
        await analyzeEntry(row);
        await refresh();
        return true;
      } catch (err) {
        console.error('[Saves] analyse single failed', err);
        setError('Analysis failed. Try again in a moment.');
        return false;
      } finally {
        setAnalyzing(false);
      }
    },
    [findRow, refresh]
  );

  const handleSaveUrl = useCallback(
    async (url: string) => {
      if (!user) return null;
      const cleanUrl = url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`;
      const inserted = await insertSharedEntry({
        userId: user.id,
        url: cleanUrl,
        platform: captureSourcePlatform(cleanUrl),
        metadata: { source: 'quick_save', captured_at: new Date().toISOString() },
      });
      try {
        await analyzeEntry(inserted);
      } catch (err) {
        console.error('[Saves] save analyse failed', err);
      }
      await refresh();
      const latest = (await fetchUserEntries()).find((row) => row.id === inserted.id);
      const mapped = latest ? splitRows([latest]).saves[0] : null;
      return mapped;
    },
    [refresh, user]
  );

  const patchRow = useCallback(
    (id: string, flags: Parameters<typeof persistFlags>[1]) => {
      setRows((prev) => {
        let updatedRow: SharedEntryRow | undefined;
        const next = prev.map((row) => {
          if (row.id !== id) return row;
          updatedRow = {
            ...row,
            watched: flags.watched !== undefined ? flags.watched : row.watched,
            calendar_added:
              flags.calendarAdded !== undefined ? flags.calendarAdded : row.calendar_added,
            price_alert: flags.priceAlert !== undefined ? flags.priceAlert : row.price_alert,
            category_override:
              flags.category !== undefined ? flags.category : row.category_override,
          };
          return updatedRow;
        });
        if (updatedRow) {
          void persistFlags(updatedRow, flags).catch((err) => {
            console.error('[Saves] persist flags failed', err);
            void refresh();
          });
        }
        return next;
      });
    },
    [refresh]
  );

  const handleToggleCalendar = useCallback(
    (id: string) => {
      const item = saves.find((s) => s.id === id);
      patchRow(id, { calendarAdded: !(item?.calendarAdded === true) });
    },
    [patchRow, saves]
  );

  const handleToggleWatched = useCallback(
    (id: string) => {
      const item = saves.find((s) => s.id === id);
      patchRow(id, { watched: !(item?.watched === true) });
    },
    [patchRow, saves]
  );

  const handleTogglePriceAlert = useCallback(
    (id: string) => {
      const item = saves.find((s) => s.id === id);
      const next = !(item?.priceAlert === true);
      patchRow(id, { priceAlert: next });
      return next;
    },
    [patchRow, saves]
  );

  const handleChangeCategory = useCallback(
    (id: string, category: SaveCategory) => {
      patchRow(id, { category });
    },
    [patchRow]
  );

  const handleDeleteSave = useCallback(
    (id: string) => {
      setRows((prev) => prev.filter((row) => row.id !== id));
      void deleteEntry(id).catch((err) => {
        console.error('[Saves] delete failed', err);
        void refresh();
      });
    },
    [refresh]
  );

  const getSaveById = useCallback((id: string) => saves.find((item) => item.id === id), [saves]);

  const value = useMemo(
    () => ({
      saves,
      pendingLinks: pending,
      profile,
      analyzing,
      loading,
      error,
      setProfile,
      handleAnalysePending,
      handleAnalyseSinglePending,
      handleSaveUrl,
      handleToggleCalendar,
      handleToggleWatched,
      handleTogglePriceAlert,
      handleChangeCategory,
      handleDeleteSave,
      getSaveById,
      refresh,
    }),
    [
      saves,
      pending,
      profile,
      analyzing,
      loading,
      error,
      setProfile,
      handleAnalysePending,
      handleAnalyseSinglePending,
      handleSaveUrl,
      handleToggleCalendar,
      handleToggleWatched,
      handleTogglePriceAlert,
      handleChangeCategory,
      handleDeleteSave,
      getSaveById,
      refresh,
    ]
  );

  return <SavesContext.Provider value={value}>{children}</SavesContext.Provider>;
}

export function useSaves() {
  const ctx = useContext(SavesContext);
  if (!ctx) throw new Error('useSaves must be used within SavesProvider');
  return ctx;
}
