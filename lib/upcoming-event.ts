import { SaveItem } from '@/types/kinetic';

/** Subtitle line: `SFMOMA · In 2 days` */
export function formatUpcomingEventSubtitle(item: SaveItem): string {
  const direct = item.eventSubtitle?.trim();
  if (direct) return direct;

  const venue = item.eventVenue?.trim();
  const when = item.countdownLabel?.trim() || item.relativeTime?.trim();
  if (venue && when) return `${venue} · ${when}`;
  if (venue) return venue;
  if (when) return when;
  return item.sourceDomain;
}

export function formatUpcomingEventMonth(item: SaveItem): string {
  const raw = item.eventMonth?.trim();
  if (!raw) return '—';
  return raw.replace(/\./g, '').slice(0, 3).toUpperCase();
}

export function formatUpcomingEventDay(item: SaveItem): string {
  const raw = item.eventDay?.trim();
  if (!raw) return '—';
  return raw;
}