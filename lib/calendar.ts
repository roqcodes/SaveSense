import { SaveItem } from '@/types/kinetic';
import * as Calendar from 'expo-calendar';
import { Share } from 'react-native';

function toIcsStamp(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function icsBody(item: SaveItem): string {
  const start = toIcsStamp(item.startAt);
  const end = toIcsStamp(item.endAt || item.startAt);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SaveSense//Kinetic Stack//EN',
    'BEGIN:VEVENT',
    `UID:${item.id}@savesense.app`,
    `DTSTAMP:${toIcsStamp()}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${item.title.replace(/[,;]/g, '')}`,
    `DESCRIPTION:${item.summary.replace(/\n/g, ' ')} (${item.sourceUrl})`,
    `LOCATION:${item.eventVenue || item.venueQuery || ''}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

async function addToDeviceCalendar(item: SaveItem): Promise<boolean> {
  try {
    const permission = await Calendar.requestCalendarPermissions();
    if (permission.status !== 'granted') return false;

    const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
    const writable =
      calendars.find((cal) => cal.allowsModifications && cal.isPrimary) ||
      calendars.find((cal) => cal.allowsModifications);
    if (!writable) return false;

    const start = item.startAt ? new Date(item.startAt) : new Date();
    const end = item.endAt ? new Date(item.endAt) : new Date(start.getTime() + 90 * 60 * 1000);
    await writable.createEvent({
      title: item.title,
      startDate: Number.isNaN(start.getTime()) ? new Date() : start,
      endDate: Number.isNaN(end.getTime()) ? new Date(Date.now() + 90 * 60 * 1000) : end,
      location: item.eventVenue || item.venueQuery,
      notes: `${item.summary}\n${item.sourceUrl}`,
      url: item.sourceUrl,
    });
    return true;
  } catch {
    return false;
  }
}

export async function addSaveToCalendar(item: SaveItem): Promise<'calendar' | 'share'> {
  const added = await addToDeviceCalendar(item);
  if (added) return 'calendar';
  await Share.share({
    title: `${item.title}.ics`,
    message: icsBody(item),
  }).catch(() => undefined);
  return 'share';
}

export async function shareEventIcs(item: SaveItem): Promise<void> {
  await addSaveToCalendar(item);
}
