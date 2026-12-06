import "server-only";
import { getSetting, simulationAllowed } from "./settings";

// Business time of the platform (rental periods, reminders, suspension,
// deletion). Outside production an admin can move it forward from
// /admin/simulation to test a whole rental in minutes (docs/RDPFLEX_SPEC.md
// §13, phase 6). Read at most every 2 seconds per process.

let cached: { readAt: number; offsetMs: number } | null = null;

export async function clockOffsetMs(): Promise<number> {
  if (!simulationAllowed()) return 0;
  if (cached && Date.now() - cached.readAt < 2_000) return cached.offsetMs;
  const hours = await getSetting("simulation.clockOffsetHours");
  cached = { readAt: Date.now(), offsetMs: Math.round(hours * 3_600_000) };
  return cached.offsetMs;
}

export async function currentTime(): Promise<Date> {
  return new Date(Date.now() + (await clockOffsetMs()));
}

/** Forgets the cached offset (after an admin changed it in this process). */
export function resetClockCache(): void {
  cached = null;
}
