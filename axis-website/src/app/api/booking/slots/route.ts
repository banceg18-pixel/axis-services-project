import { NextResponse } from 'next/server';
import { booking } from '@/data/booking';
import { availability } from '@/lib/booking/availability';
import { calendarConfigured } from '@/lib/booking/google';

export const dynamic = 'force-dynamic';

/**
 * GET /api/booking/slots — the free call slots of the coming weeks, from the
 * opening hours minus what's busy in the company's Google Calendar (until it
 * is connected, minus the slots already asked for). A CDN may keep the answer
 * 20 seconds; a slot that was just taken is caught when booking. `uploads`
 * says whether documents can be joined (they go to the company's Google
 * Drive, so only once Google is connected).
 */
export async function GET() {
  try {
    const days = await availability();
    return NextResponse.json(
      { timeZone: booking.timeZone, slotMinutes: booking.slotMinutes, days, uploads: calendarConfigured() },
      { headers: { 'Cache-Control': 'public, s-maxage=20, stale-while-revalidate=20' } },
    );
  } catch (error) {
    console.error('booking slots:', error);
    return NextResponse.json({ error: 'unavailable' }, { status: 502 });
  }
}
