import { booking } from '@/data/booking';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

export type Slot = {
  /** UTC milliseconds */
  start: number;
  end: number;
  /** local date (YYYY-MM-DD) and time (HH:MM) in `booking.timeZone` */
  date: string;
  time: string;
};

const partsFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: booking.timeZone,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

/** the wall-clock fields of an instant in the company's time zone */
function zoned(utc: number) {
  const p = Object.fromEntries(partsFormat.formatToParts(utc).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, mi: +p.minute, s: +p.second };
}

/** minutes the time zone is ahead of UTC at `utc` (e.g. 120 in Paris summer time) */
function offsetMinutes(utc: number) {
  const z = zoned(utc);
  return Math.round((Date.UTC(z.y, z.m - 1, z.d, z.h, z.mi, z.s) - Math.floor(utc / 1000) * 1000) / MINUTE);
}

/** the instant a local date and time happen in the company's time zone (DST-safe) */
export function zonedToUtc(date: string, time: string) {
  const [y, m, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  const wall = Date.UTC(y, m - 1, d, h, mi);
  let utc = wall - offsetMinutes(wall) * MINUTE;
  const corrected = wall - offsetMinutes(utc) * MINUTE;
  if (corrected !== utc) utc = corrected;
  return utc;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** the local calendar date (YYYY-MM-DD) of an instant */
export function localDate(utc: number) {
  const z = zoned(utc);
  return `${z.y}-${pad(z.m)}-${pad(z.d)}`;
}

/** `date` plus `days` calendar days */
function addDays(date: string, days: number) {
  const [y, m, d] = date.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d) + days * DAY);
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** ISO weekday of a calendar date: 1 = Monday … 7 = Sunday */
function isoWeekday(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() || 7;
}

const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

/**
 * Every slot the opening hours allow from `now` on — before checking the
 * calendar: on open weekdays, inside the opening hours, at least
 * `minNoticeHours` ahead and until the end of the month `horizonMonths`
 * after the current one.
 */
export function candidateSlots(now: number): Slot[] {
  const earliest = now + booking.minNoticeHours * 60 * MINUTE;
  const today = localDate(now);
  const [y, m] = today.split('-').map(Number);
  /* day 0 of the month after: the last day of the horizon's month */
  const last = new Date(Date.UTC(y, m + booking.horizonMonths, 0)).toISOString().slice(0, 10);
  const slots: Slot[] = [];
  for (let day = 0; ; day++) {
    const date = addDays(today, day);
    if (date > last) break;
    if (!booking.weekdays.includes(isoWeekday(date))) continue;
    for (const [from, to] of booking.hours) {
      for (let m = toMinutes(from); m + booking.slotMinutes <= toMinutes(to); m += booking.slotMinutes) {
        const time = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
        const start = zonedToUtc(date, time);
        if (start < earliest) continue;
        slots.push({ start, end: start + booking.slotMinutes * MINUTE, date, time });
      }
    }
  }
  return slots;
}

/** the candidate slot starting at `start`, if it is one */
export function findSlot(start: number, now: number) {
  return candidateSlots(now).find((s) => s.start === start);
}

/** whether a slot overlaps any busy interval ([start, end) in UTC ms) */
export const overlaps = (slot: Pick<Slot, 'start' | 'end'>, busy: [number, number][]) =>
  busy.some(([from, to]) => slot.start < to && slot.end > from);
