import { busyIntervals, calendarConfigured } from '@/lib/booking/google';
import { heldIntervals } from '@/lib/booking/holds';
import { candidateSlots, overlaps } from '@/lib/booking/slots';

export type DayAvailability = { date: string; slots: { start: string; time: string }[] };

/* the calendar is read at most every 20 seconds per server instance, however
   many visitors open the booking form; a booking clears it at once */
const TTL = 20_000;
let cache: { at: number; days: DayAvailability[] } | null = null;

export function clearAvailability() {
  cache = null;
}

/** the free slots of the coming weeks, grouped by local date */
export async function availability(now = Date.now()): Promise<DayAvailability[]> {
  if (cache && now - cache.at < TTL) return cache.days;
  const candidates = candidateSlots(now);
  if (candidates.length === 0) return [];
  /* the company calendar once connected; until then, the slots already asked for */
  const busy = calendarConfigured()
    ? await busyIntervals(candidates[0].start, candidates[candidates.length - 1].end)
    : heldIntervals();
  const days: DayAvailability[] = [];
  for (const slot of candidates) {
    if (overlaps(slot, busy)) continue;
    let day = days[days.length - 1];
    if (!day || day.date !== slot.date) days.push((day = { date: slot.date, slots: [] }));
    day.slots.push({ start: new Date(slot.start).toISOString(), time: slot.time });
  }
  cache = { at: now, days };
  return days;
}

