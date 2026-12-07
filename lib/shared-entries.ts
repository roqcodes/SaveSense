import { analyzeContent } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { AnalysisResult } from '@/types/analysis';
import { SaveCategory } from '@/types/kinetic';
import { SharedEntryRow } from '@/types/shared-entry';

const SELECT_COLUMNS =
  'id, user_id, created_at, content_type, value, platform, metadata, is_processed, analysis, watched, calendar_added, price_alert, category_override, analyzed_at';

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function isMissingColumn(error: { message?: string } | null): boolean {
  const message = error?.message?.toLowerCase() || '';
  return (
    message.includes('column') ||
    message.includes('schema cache') ||
    message.includes('could not find')
  );
}

export async function fetchUserEntries(): Promise<SharedEntryRow[]> {
  const full = await supabase
    .from('shared_entries')
    .select(SELECT_COLUMNS)
    .order('created_at', { ascending: false });

  if (!full.error) return (full.data || []) as SharedEntryRow[];

  if (isMissingColumn(full.error)) {
    const legacy = await supabase
      .from('shared_entries')
      .select('id, user_id, created_at, content_type, value, platform, metadata, is_processed')
      .order('created_at', { ascending: false });
    if (legacy.error) throw legacy.error;
    return (legacy.data || []) as SharedEntryRow[];
  }

  throw full.error;
}

export async function insertSharedEntry(input: {
  userId: string;
  url: string;
  contentType?: string;
  platform?: string;
  metadata?: Record<string, unknown>;
}): Promise<SharedEntryRow> {
  const existing = await supabase
    .from('shared_entries')
    .select('id')
    .eq('user_id', input.userId)
    .eq('value', input.url)
    .maybeSingle();

  if (existing.data?.id) {
    const rows = await fetchUserEntries();
    const found = rows.find((row) => row.id === existing.data?.id);
    if (found) return found;
  }

  const insert = await supabase
    .from('shared_entries')
    .insert({
      user_id: input.userId,
      content_type: input.contentType ?? 'weburl',
      value: input.url,
      platform: input.platform ?? 'web',
      metadata: input.metadata ?? {},
      is_processed: false,
    })
    .select('id, user_id, created_at, content_type, value, platform, metadata, is_processed')
    .single();

  if (insert.error) throw insert.error;
  return insert.data as SharedEntryRow;
}

async function updateRow(id: string, payload: Record<string, unknown>) {
  const compact = Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );
  const first = await supabase.from('shared_entries').update(compact).eq('id', id);
  if (!first.error) return;

  if (!isMissingColumn(first.error)) throw first.error;

  const { analysis, watched, calendar_added, price_alert, category_override, is_processed, analyzed_at, ...rest } =
    compact;
  const current = await supabase.from('shared_entries').select('metadata').eq('id', id).single();
  const metadata = {
    ...asRecord(current.data?.metadata),
    ...(analysis ? { analysis } : {}),
    ui_state: {
      ...asRecord(asRecord(current.data?.metadata).ui_state),
      watched,
      calendarAdded: calendar_added,
      priceAlert: price_alert,
      categoryOverride: category_override,
    },
  };
  const fallback = await supabase
    .from('shared_entries')
    .update({
      ...rest,
      is_processed: is_processed,
      metadata,
    })
    .eq('id', id);
  if (fallback.error) throw fallback.error;
  void analyzed_at;
}

export async function persistAnalysis(row: SharedEntryRow, analysis: AnalysisResult) {
  const metadata = { ...asRecord(row.metadata), analysis };
  await updateRow(row.id, {
    is_processed: true,
    analysis,
    analyzed_at: new Date().toISOString(),
    metadata,
  });
}

export async function persistFlags(
  row: SharedEntryRow,
  patch: {
    watched?: boolean;
    calendarAdded?: boolean;
    priceAlert?: boolean;
    category?: SaveCategory;
  }
) {
  const uiState = {
    ...asRecord(asRecord(row.metadata).ui_state),
    ...(patch.watched !== undefined ? { watched: patch.watched } : {}),
    ...(patch.calendarAdded !== undefined ? { calendarAdded: patch.calendarAdded } : {}),
    ...(patch.priceAlert !== undefined ? { priceAlert: patch.priceAlert } : {}),
    ...(patch.category !== undefined ? { categoryOverride: patch.category } : {}),
  };
  await updateRow(row.id, {
    watched: patch.watched,
    calendar_added: patch.calendarAdded,
    price_alert: patch.priceAlert,
    category_override: patch.category,
    metadata: {
      ...asRecord(row.metadata),
      ui_state: uiState,
    },
  });
}

export async function deleteEntry(id: string) {
  const { error } = await supabase.from('shared_entries').delete().eq('id', id);
  if (error) throw error;
}

export async function analyzeEntry(row: SharedEntryRow): Promise<AnalysisResult> {
  const metadata = asRecord(row.metadata);
  const result = await analyzeContent(row.value, metadata, row.content_type || 'weburl');
  await persistAnalysis(row, result);
  return result;
}

export function captureSourcePlatform(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes('instagram.com')) return 'instagram';
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('twitter.com') || lower.includes('x.com')) return 'twitter';
  if (lower.includes('reddit.com')) return 'reddit';
  return 'web';
}
