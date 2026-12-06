import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { handler, json, badRequest } from "@/server/http";
import { randomUUID } from "node:crypto";
import { invalidateLocationsCache } from "@/server/locations";

export const dynamic = "force-dynamic";

const FILE = path.join(process.cwd(), "src", "content", "locations.json");

interface Loc {
  id: string;
  cdnId: string;
  title: string;
  slug: string;
  zipcode: string;
  country: string;
  city: string;
  address: string;
  address2: string;
  phone: string;
  phoneParsed: string;
  lat: number;
  lon: number;
  province: string;
  type: string;
  disabled: boolean;
  weeklyHours: { day: string; hours: string }[];
}

function readLocations(): Loc[] {
  try { return JSON.parse(readFileSync(FILE, "utf-8")); } catch { return []; }
}

function writeLocations(items: Loc[]): void {
  const { renameSync } = require("node:fs");
  const tmp = `${FILE}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(items, null, 2), "utf-8");
  renameSync(tmp, FILE);
}

export const GET = handler(async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const search = (params.get("search") ?? "").toLowerCase();
  let items = readLocations();
  if (search) {
    items = items.filter((l) =>
      l.title.toLowerCase().includes(search) ||
      l.city.toLowerCase().includes(search) ||
      l.zipcode.includes(search)
    );
  }
  return json({ total: items.length, items });
});

export const POST = handler(async (request: Request) => {
  const body = await request.json();
  if (!body.title || !body.city) return badRequest("Titre et ville sont obligatoires.");

  const items = readLocations();
  const slug = `bureaux/${String(body.title).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

  if (body.id) {
    const idx = items.findIndex((l) => l.id === body.id);
    if (idx === -1) return badRequest("Bureau introuvable.");
    items[idx] = { ...items[idx], ...body, slug: body.slug ?? items[idx].slug };
  } else {
    const id = `loc-${randomUUID().slice(0, 8)}`;
    items.push({
      id,
      cdnId: id,
      title: body.title,
      slug,
      zipcode: body.zipcode ?? "",
      country: body.country ?? "FR",
      city: body.city,
      address: body.address ?? "",
      address2: body.address2 ?? "",
      phone: body.phone ?? "",
      phoneParsed: body.phoneParsed ?? "",
      lat: Number(body.lat ?? 0),
      lon: Number(body.lon ?? 0),
      province: body.province ?? "",
      type: body.type ?? "bureau",
      disabled: body.disabled ?? false,
      weeklyHours: body.weeklyHours ?? [
        { day: "Lundi", hours: "09h00 - 18h00" },
        { day: "Mardi", hours: "09h00 - 18h00" },
        { day: "Mercredi", hours: "09h00 - 18h00" },
        { day: "Jeudi", hours: "09h00 - 18h00" },
        { day: "Vendredi", hours: "09h00 - 17h00" },
        { day: "Samedi", hours: "Fermé" },
        { day: "Dimanche", hours: "Fermé" },
      ],
    });
  }
  writeLocations(items);
  invalidateLocationsCache();
  return json({ ok: true });
});

export const DELETE = handler(async (request: Request) => {
  const { id } = await request.json();
  if (!id) return badRequest("ID obligatoire.");
  const items = readLocations();
  const filtered = items.filter((l) => l.id !== id);
  if (filtered.length === items.length) return badRequest("Bureau introuvable.");
  writeLocations(filtered);
  invalidateLocationsCache();
  return json({ ok: true });
});
