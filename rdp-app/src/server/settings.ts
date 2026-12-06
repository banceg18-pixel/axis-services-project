import "server-only";
import { parseSetting, resolveSettings, type SettingKey, type Settings, type SettingValue } from "@/domain/settings";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";

// Settings read by the background worker and the server actions, without
// the Next.js cache (the worker runs outside Next.js).

export async function getSettings(): Promise<Settings> {
  return resolveSettings(await prisma.setting.findMany());
}

export async function getSetting<K extends SettingKey>(key: K): Promise<SettingValue<K>> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return parseSetting(key, row?.value);
}

/** Simulation settings only apply outside production. */
export function simulationAllowed(): boolean {
  return env().APP_ENV !== "production";
}
