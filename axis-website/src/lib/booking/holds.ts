import type { Slot } from '@/lib/booking/slots';

/* Until Google Calendar is connected, the slots asked for are remembered here
   so they aren't offered twice: per server instance, until it restarts. Once
   the calendar is connected, it is the one source of truth. */
const held = new Map<number, number>();

function prune(now: number) {
  held.forEach((end, start) => {
    if (end <= now) held.delete(start);
  });
}

/** holds a slot; false when it is already held */
export function holdSlot(slot: Pick<Slot, 'start' | 'end'>) {
  prune(Date.now());
  if (held.has(slot.start)) return false;
  held.set(slot.start, slot.end);
  return true;
}

export function releaseSlot(start: number) {
  held.delete(start);
}

/** the held slots, as busy intervals */
export function heldIntervals(): [number, number][] {
  prune(Date.now());
  return Array.from(held);
}
