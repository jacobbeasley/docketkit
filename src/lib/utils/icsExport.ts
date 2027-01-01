/**
 * Zero-dependency RFC 5545 `.ics` iCalendar Exporter for Project Legal Deadlines.
 * Generates all-day calendar events with automatic 7-day and 2-day VALARM reminders
 * compatible with Microsoft Outlook, Apple Calendar, and Google Calendar.
 */

import type { ProjectDeadline } from '../types/legal';
import { downloadTextFile } from './exportLegal';

function escapeIcsText(s: string): string {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toIcsDate(isoDate: string): string | null {
  const m = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return `${m[1]}${m[2]}${m[3]}`;
}

function nextIcsDay(isoDate: string): string | null {
  const m = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + 1));
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}${mo}${day}`;
}

export function buildDeadlinesIcs(projectName: string, deadlines: ProjectDeadline[]): string {
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DocketKit//Legal Deadline Calendar 1.0//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(`DocketKit — ${projectName}`)}`
  ];

  for (const dl of deadlines) {
    const start = toIcsDate(dl.date);
    const end = nextIcsDay(dl.date);
    if (!start || !end) continue;

    const descParts = [
      `Matter: ${projectName}`,
      `Type: ${dl.type.toUpperCase()}`,
      dl.ruleBasis ? `Rule Basis: ${dl.ruleBasis}` : '',
      dl.notes ? `Notes: ${dl.notes}` : '',
      'Verify exact local court rules & holidays with licensed counsel (DocketKit Educational Calendar).'
    ].filter(Boolean);

    lines.push(
      'BEGIN:VEVENT',
      `UID:${dl.id}@docketkit.local`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${escapeIcsText(`[${projectName}] ${dl.label}`)}`,
      `DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:-P7D',
      `DESCRIPTION:${escapeIcsText(`7-Day Warning: ${dl.label}`)}`,
      'END:VALARM',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:-P2D',
      `DESCRIPTION:${escapeIcsText(`48-Hour Final Warning: ${dl.label}`)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export function exportDeadlinesAsIcs(projectName: string, deadlines: ProjectDeadline[]): void {
  const ics = buildDeadlinesIcs(projectName, deadlines);
  const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36) || 'matter';
  downloadTextFile(`${slug}-deadlines.ics`, ics, 'text/calendar;charset=utf-8');
}
