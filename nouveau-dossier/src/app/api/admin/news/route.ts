import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { handler, json, badRequest } from "@/server/http";
import { randomUUID } from "node:crypto";
import { invalidateDataCache } from "@/server/data";
import { broadcastNews } from "@/server/newsletter";

export const dynamic = "force-dynamic";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "news.json");

interface NewsItem { id: string; slug: string; title: string; excerpt: string; body: string; date: string; image: string | null; published: boolean }
interface NewsFile { items: NewsItem[] }

function readNews(): NewsFile {
  if (!existsSync(FILE)) return { items: [] };
  try { return JSON.parse(readFileSync(FILE, "utf-8")); } catch { return { items: [] }; }
}

function writeNews(data: NewsFile): void {
  mkdirSync(DATA_DIR, { recursive: true });
  const { renameSync } = require("node:fs");
  const tmp = `${FILE}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(data, null, 2), "utf-8");
  renameSync(tmp, FILE);
  invalidateDataCache();
}

export const GET = handler(async () => {
  const data = readNews();
  return json({ total: data.items.length, items: data.items });
});

export const POST = handler(async (request: Request) => {
  const body = await request.json();
  if (!body.title) return badRequest("Le titre est obligatoire.");

  const data = readNews();
  const slug = body.slug || String(body.title).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  if (body.id) {
    const idx = data.items.findIndex((n) => n.id === body.id);
    if (idx === -1) return badRequest("Actualité introuvable.");
    data.items[idx] = { ...data.items[idx], ...body, slug };
  } else {
    data.items.unshift({
      id: randomUUID(),
      slug,
      title: body.title,
      excerpt: body.excerpt ?? "",
      body: body.body ?? "",
      date: body.date ?? new Date().toISOString().slice(0, 10),
      image: body.image ?? null,
      published: body.published !== false,
    });
  }
  writeNews(data);

  // A published post goes to the newsletter's confirmed subscribers (once: see server/newsletter.ts).
  const saved = data.items.find((n) => n.slug === slug);
  const newsletter = saved?.published
    ? await broadcastNews(saved, new URL(request.url).origin).catch((error: unknown) => {
        console.error("[news] newsletter non envoyée", error);
        return null;
      })
    : null;
  return json({ ok: true, newsletter });
});

export const DELETE = handler(async (request: Request) => {
  const { id } = await request.json();
  if (!id) return badRequest("ID obligatoire.");
  const data = readNews();
  const before = data.items.length;
  data.items = data.items.filter((n) => n.id !== id);
  if (data.items.length === before) return badRequest("Actualité introuvable.");
  writeNews(data);
  return json({ ok: true });
});
