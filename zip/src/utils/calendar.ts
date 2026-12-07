import { SaveItem } from '../types';

export function downloadEventIcs(item: SaveItem): void {
  const title = item.title.replace(/[,;]/g, '');
  const description = item.summary.replace(/\n/g, ' ');
  const location = item.venueQuery || 'See link details';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SaveSense//Kinetic Stack//EN',
    'BEGIN:VEVENT',
    `UID:${item.id}@savesense.app`,
    'DTSTAMP:20261206T120000Z',
    'DTSTART:20261208T183000',
    'DTEND:20261208T210000',
    `SUMMARY:${title}`,
    `DESCRIPTION:${description} (${item.sourceUrl})`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${item.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
