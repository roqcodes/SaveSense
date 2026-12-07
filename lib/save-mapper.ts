import { AnalysisResult, IntentType } from '@/types/analysis';
import { PendingLink, SaveCategory, SaveDetailField, SaveItem, WatchlistFormat } from '@/types/kinetic';
import { SharedEntryRow } from '@/types/shared-entry';

const INTENT_TO_CATEGORY: Record<IntentType, SaveCategory> = {
  event: 'Events',
  food: 'Food',
  travel: 'Travel',
  watchlist: 'Watchlist',
  product: 'Products',
  general: 'General',
};

const CATEGORY_TO_INTENT: Record<SaveCategory, IntentType> = {
  Events: 'event',
  Food: 'food',
  Travel: 'travel',
  Watchlist: 'watchlist',
  Products: 'product',
  General: 'general',
};

export function intentToCategory(intent?: string | null): SaveCategory {
  if (!intent) return 'General';
  return INTENT_TO_CATEGORY[intent as IntentType] ?? 'General';
}

export function categoryToIntent(category: SaveCategory): IntentType {
  return CATEGORY_TO_INTENT[category];
}

export function extractDomain(rawUrl: string): string {
  try {
    const normalized = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
    return new URL(normalized).hostname.replace(/^www\./, '');
  } catch {
    return 'saved-link';
  }
}

export function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return 'Saved';
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function parsePrice(raw?: string | null): number | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/[^0-9.,]/g, '').replace(/,/g, '');
  if (!cleaned) return undefined;
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) ? value : undefined;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

export function getAnalysis(row: SharedEntryRow): AnalysisResult | null {
  if (row.analysis && typeof row.analysis === 'object') return row.analysis;
  const meta = asRecord(row.metadata);
  const nested = meta.analysis;
  if (nested && typeof nested === 'object') return nested as AnalysisResult;
  return null;
}

export function isProcessed(row: SharedEntryRow): boolean {
  return Boolean(row.is_processed) || Boolean(getAnalysis(row));
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function readFlag(row: SharedEntryRow, column: keyof SharedEntryRow, metaKey: string): boolean {
  if (typeof row[column] === 'boolean') return row[column] as boolean;
  const meta = asRecord(row.metadata);
  const ui = asRecord(meta.ui_state);
  return Boolean(ui[metaKey]);
}

function formatClock(iso?: string | null): string | undefined {
  if (!iso) return undefined;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return undefined;
  const hasTime = iso.includes('T');
  if (!hasTime) return undefined;
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function formatDay(iso?: string | null): { day?: string; month?: string } {
  if (!iso) return {};
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return {};
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase(),
  };
}

export function formatCountdown(iso?: string | null): string | undefined {
  if (!iso) return undefined;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return undefined;
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((start.getTime() - today.getTime()) / 86400000);
  if (diff < 0) return 'Passed';
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return `In ${diff} days`;
}

function normalizeFormat(raw?: string | null, mediaType?: string): WatchlistFormat | undefined {
  const value = (raw || mediaType || '').toLowerCase();
  if (!value) return undefined;
  if (value.includes('series') || value === 'tv' || value.includes('show')) return 'Series';
  if (value.includes('essay') || value.includes('article')) return 'Essay';
  if (value.includes('film') || value.includes('movie')) return 'Film';
  return undefined;
}

function normalizeFoodKind(raw?: string | null, tags: string[] = []): SaveItem['foodKind'] {
  const hay = `${raw || ''} ${tags.join(' ')}`.toLowerCase();
  if (hay.includes('recipe')) return 'recipe';
  if (hay.includes('ramen') || hay.includes('noodle')) return 'ramen';
  if (hay.includes('bakery') || hay.includes('pastry')) return 'bakery';
  if (hay.includes('coffee') || hay.includes('cafe') || hay.includes('café')) return 'coffee';
  if (hay.includes('dining') || hay.includes('restaurant')) return 'dining';
  return undefined;
}

function detailsFor(category: SaveCategory, analysis: AnalysisResult, row: SharedEntryRow): {
  title: string;
  fields: SaveDetailField[];
} {
  const location = analysis.location ?? { venue_name: null, address: null, maps_link: null, city: null, neighborhood: null };
  const product = analysis.product_details ?? { product_name: null, category: null, price: null, brand: null };
  const watch = analysis.watchlist_details ?? { format: null, platform: null, duration: null };

  if (category === 'Events') {
    return {
      title: 'Event details',
      fields: [
        analysis.time_sensitive?.start_date
          ? { label: 'Starts', value: new Date(analysis.time_sensitive.start_date).toLocaleString(), tabular: true }
          : undefined,
        analysis.time_sensitive?.deadline
          ? { label: 'Deadline', value: new Date(analysis.time_sensitive.deadline).toLocaleString(), tabular: true }
          : undefined,
        location.venue_name ? { label: 'Venue', value: location.venue_name } : undefined,
        location.address ? { label: 'Address', value: location.address } : undefined,
        { label: 'Source', value: extractDomain(row.value) },
      ].filter(Boolean) as SaveDetailField[],
    };
  }
  if (category === 'Food') {
    return {
      title: 'Place details',
      fields: [
        location.city ? { label: 'City', value: location.city } : undefined,
        location.venue_name ? { label: 'Venue', value: location.venue_name } : undefined,
        analysis.place?.price_tier ? { label: 'Price', value: analysis.place.price_tier, tabular: true } : undefined,
        { label: 'Source', value: extractDomain(row.value) },
      ].filter(Boolean) as SaveDetailField[],
    };
  }
  if (category === 'Travel') {
    return {
      title: 'Stay details',
      fields: [
        location.city ? { label: 'Destination', value: location.city } : undefined,
        location.neighborhood ? { label: 'Area', value: location.neighborhood } : undefined,
        location.venue_name ? { label: 'Place', value: location.venue_name } : undefined,
        { label: 'Source', value: extractDomain(row.value) },
      ].filter(Boolean) as SaveDetailField[],
    };
  }
  if (category === 'Watchlist') {
    return {
      title: 'Media details',
      fields: [
        watch.format ? { label: 'Format', value: watch.format } : undefined,
        watch.platform || row.platform ? { label: 'Platform', value: watch.platform || row.platform || '' } : undefined,
        watch.duration ? { label: 'Runtime', value: watch.duration, tabular: true } : undefined,
        { label: 'Source', value: extractDomain(row.value) },
      ].filter(Boolean) as SaveDetailField[],
    };
  }
  if (category === 'Products') {
    return {
      title: 'Product specs',
      fields: [
        product.brand ? { label: 'Brand', value: product.brand } : undefined,
        product.category ? { label: 'Type', value: product.category } : undefined,
        product.price ? { label: 'Price', value: product.price, tabular: true } : undefined,
        { label: 'Source', value: extractDomain(row.value) },
      ].filter(Boolean) as SaveDetailField[],
    };
  }
  return {
    title: 'Reading notes',
    fields: [
      { label: 'Source', value: extractDomain(row.value) },
      { label: 'Saved', value: formatRelativeTime(row.created_at), tabular: true },
    ],
  };
}

export function rowToSaveItem(row: SharedEntryRow): SaveItem | null {
  const analysis = getAnalysis(row);
  if (!analysis) return null;

  const meta = asRecord(row.metadata);
  const override = asString(row.category_override) as SaveCategory | undefined;
  const category =
    override && ['Events', 'Food', 'Travel', 'Watchlist', 'Products', 'General'].includes(override)
      ? override
      : intentToCategory(analysis.intent_type);

  const tags = Array.isArray(analysis.tags)
    ? analysis.tags.map((t) => String(t).replace(/^#/, '')).filter(Boolean)
    : [];
  const location = analysis.location || { venue_name: null, address: null, maps_link: null, city: null, neighborhood: null };
  const start = analysis.time_sensitive?.start_date || analysis.time_sensitive?.deadline;
  const { day, month } = formatDay(start);
  const details = detailsFor(category, analysis, row);
  const image =
    analysis.media?.image_url ||
    analysis.media?.thumbnail_url ||
    asString(meta.image) ||
    asString(meta.imageUrl);
  const city = asString(location.city);
  const foodKind = normalizeFoodKind(analysis.place?.kind, tags);
  const match = Number.isFinite(analysis.confidence_score)
    ? Math.round(analysis.confidence_score <= 1 ? analysis.confidence_score * 100 : analysis.confidence_score)
    : Number.isFinite(analysis.priority_score)
      ? Math.round(analysis.priority_score)
      : undefined;

  return {
    id: row.id,
    title: analysis.title || asString(meta.title) || extractDomain(row.value),
    category,
    summary: analysis.summary || asString(meta.description) || `Saved from ${extractDomain(row.value)}`,
    sourceDomain: extractDomain(row.value),
    sourceUrl: row.value.startsWith('http') ? row.value : `https://${row.value}`,
    relativeTime: formatRelativeTime(row.created_at),
    createdAt: row.created_at,
    imageUrl: image,
    imageAlt: analysis.title,
    matchScore: match,
    countdownLabel: category === 'Events' ? formatCountdown(start) : undefined,
    tags,
    detailsTitle: details.title,
    details: details.fields,
    insights: Array.isArray(analysis.bullets) ? analysis.bullets.filter(Boolean).map(String) : [],
    isUpcomingEvent: category === 'Events' && Boolean(start),
    eventDay: day,
    eventMonth: month,
    eventTime: formatClock(start),
    eventVenue: location.venue_name || undefined,
    eventType: category === 'Events' ? 'Event' : undefined,
    eventSubtitle: [location.venue_name, formatCountdown(start)].filter(Boolean).join(' · ') || undefined,
    calendarAdded: readFlag(row, 'calendar_added', 'calendarAdded'),
    city,
    priceTier: (analysis.place?.price_tier as SaveItem['priceTier']) || undefined,
    foodKind,
    foodFooterNote: location.venue_name || city,
    destination: category === 'Travel' ? city : undefined,
    stayNeighborhood: location.neighborhood || location.venue_name || undefined,
    price: parsePrice(analysis.product_details?.price),
    productSubcategory: analysis.product_details?.category || analysis.product_details?.brand || undefined,
    priceAlert: readFlag(row, 'price_alert', 'priceAlert'),
    generalKind: category === 'General' ? (tags[0] ? tags[0] : 'Note') : undefined,
    venueQuery: location.venue_name || location.address || undefined,
    mapsLink: location.maps_link || undefined,
    startAt: analysis.time_sensitive?.start_date || undefined,
    endAt: analysis.time_sensitive?.end_date || undefined,
    mediaFormat: normalizeFormat(analysis.watchlist_details?.format),
    platform: analysis.watchlist_details?.platform || row.platform || undefined,
    duration: analysis.watchlist_details?.duration || undefined,
    watched: readFlag(row, 'watched', 'watched'),
  };
}

export function rowToPending(row: SharedEntryRow): PendingLink {
  const meta = asRecord(row.metadata);
  const domain = extractDomain(row.value);
  const path = (() => {
    try {
      return new URL(row.value.startsWith('http') ? row.value : `https://${row.value}`).pathname;
    } catch {
      return '';
    }
  })();
  return {
    id: row.id,
    url: row.value,
    displayUrl: `${domain}${path}`.slice(0, 42),
    capturedAt: formatRelativeTime(row.created_at),
    captureSource: row.platform || asString(meta.source) || 'Share',
    suggestedTitle: asString(meta.title) || domain,
    suggestedCategory: intentToCategory(asString(meta.intent_type)),
    suggestedSummary: asString(meta.description) || `Waiting to sort this ${domain} save.`,
    suggestedTags: [],
    suggestedDetailsTitle: 'Details',
    suggestedDetails: [],
    suggestedInsights: [],
  };
}

export function splitRows(rows: SharedEntryRow[]): { saves: SaveItem[]; pending: PendingLink[] } {
  const saves: SaveItem[] = [];
  const pending: PendingLink[] = [];
  for (const row of rows) {
    if (isProcessed(row)) {
      const item = rowToSaveItem(row);
      if (item) saves.push(item);
      else pending.push(rowToPending(row));
    } else {
      pending.push(rowToPending(row));
    }
  }
  return { saves, pending };
}
