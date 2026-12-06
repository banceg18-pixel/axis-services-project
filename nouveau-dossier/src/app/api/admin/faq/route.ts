import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { handler, json, badRequest } from "@/server/http";
import { randomUUID } from "node:crypto";
import { invalidateDataCache } from "@/server/data";

export const dynamic = "force-dynamic";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "faq.json");

interface FaqItem { id: string; question: string; answer: string; order: number }
interface FaqFile { items: FaqItem[] }

function readFaq(): FaqFile {
  if (!existsSync(FILE)) return { items: [] };
  try { return JSON.parse(readFileSync(FILE, "utf-8")); } catch { return { items: [] }; }
}

function writeFaq(data: FaqFile): void {
  mkdirSync(DATA_DIR, { recursive: true });
  const { renameSync } = require("node:fs");
  const tmp = `${FILE}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(data, null, 2), "utf-8");
  renameSync(tmp, FILE);
  invalidateDataCache();
}

export const GET = handler(async () => {
  const data = readFaq();
  return json({ total: data.items.length, items: data.items.sort((a, b) => a.order - b.order) });
});

export const POST = handler(async (request: Request) => {
  const body = await request.json();
  if (!body.question) return badRequest("La question est obligatoire.");

  const data = readFaq();
  if (body.id) {
    const idx = data.items.findIndex((f) => f.id === body.id);
    if (idx === -1) return badRequest("Question introuvable.");
    data.items[idx] = { ...data.items[idx], ...body };
  } else {
    const maxOrder = data.items.reduce((m, f) => Math.max(m, f.order), 0);
    data.items.push({
      id: randomUUID(),
      question: body.question,
      answer: body.answer ?? "",
      order: body.order ?? maxOrder + 1,
    });
  }
  writeFaq(data);
  return json({ ok: true });
});

export const DELETE = handler(async (request: Request) => {
  const { id } = await request.json();
  if (!id) return badRequest("ID obligatoire.");
  const data = readFaq();
  const before = data.items.length;
  data.items = data.items.filter((f) => f.id !== id);
  if (data.items.length === before) return badRequest("Question introuvable.");
  writeFaq(data);
  return json({ ok: true });
});
