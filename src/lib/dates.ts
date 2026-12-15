import { SITE } from '../config';

const TZ = SITE.timezone;
const pad = (n: number) => String(n).padStart(2, '0');

function partsInTz(d: Date, tz: string = TZ): Record<string, string> {
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const o: Record<string, string> = {};
  for (const p of f.formatToParts(d)) o[p.type] = p.value;
  return o;
}

/** Offset (minutes east of UTC) of the site timezone at the given instant. */
export function tzOffsetMinutes(d: Date, tz: string = TZ): number {
  const p = partsInTz(d, tz);
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return Math.round((asUTC - Math.floor(d.getTime() / 1000) * 1000) / 60000);
}

/** Parse an ISO 8601 string. Strings without an offset are read in the site timezone. */
export function parseSiteDate(input: string): Date {
  const s = input.trim();
  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(s) && /T|\s/.test(s)) return new Date(s);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (!m) return new Date(NaN);
  const asUTC = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0));
  let guess = new Date(asUTC - tzOffsetMinutes(new Date(asUTC)) * 60000);
  guess = new Date(asUTC - tzOffsetMinutes(guess) * 60000);
  return guess;
}

/** ISO 8601 with the site-timezone offset, e.g. 2025-01-12T09:00:00+01:00 */
export function toIso(d: Date): string {
  const off = tzOffsetMinutes(d);
  const p = partsInTz(d);
  const a = Math.abs(off);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${off >= 0 ? '+' : '-'}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}

const dateFmt = new Intl.DateTimeFormat(SITE.locale, { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' });
const longFmt = new Intl.DateTimeFormat(SITE.locale, { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat(SITE.locale, { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const monthFmt = new Intl.DateTimeFormat(SITE.locale, { timeZone: TZ, month: 'long' });
const tzFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, timeZoneName: 'short' });

export const formatDate = (d: Date) => dateFmt.format(d);
export const formatDateLong = (d: Date) => longFmt.format(d);
export const formatTime = (d: Date) => timeFmt.format(d);
export const formatMonth = (d: Date) => monthFmt.format(d);
/** "UTC", "UTC+1", "UTC+3:30" … for a time zone (default: the site zone) at a given moment. Daylight saving is included. */
export function utcLabel(d: Date, tz: string = TZ): string {
  const off = tzOffsetMinutes(d, tz);
  if (!off) return 'UTC';
  const a = Math.abs(off), h = Math.floor(a / 60), m = a % 60;
  return `UTC${off > 0 ? '+' : '-'}${h}${m ? ':' + pad(m) : ''}`;
}
export const tzLabel = (d: Date) => tzFmt.formatToParts(d).find((p) => p.type === 'timeZoneName')?.value ?? TZ;
export const yearOf = (d: Date) => +partsInTz(d).year;
export const monthOf = (d: Date) => +partsInTz(d).month;
export const dayKey = (d: Date) => { const p = partsInTz(d); return `${p.year}-${p.month}-${p.day}`; };
