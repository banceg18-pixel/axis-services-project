import { promises as fs } from "node:fs";
import path from "node:path";
import type { Order, OrderStatus } from "@/lib/orders";

/**
 * Server-side order store — the source of truth for order status.
 *
 * Backed by a JSON file under .data/ so it survives across requests of a single
 * Node server (next dev / next start). For production replace this module with a
 * real database (Postgres/Neon/Supabase, etc.) — the function surface stays the
 * same. Order status is updated by the Bridge webhook handler, never the client.
 */

const DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DIR, "orders.json");

type Db = Record<string, Order>;

async function readDb(): Promise<Db> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as Db;
  } catch {
    return {};
  }
}

async function writeDb(db: Db): Promise<void> {
  await fs.mkdir(DIR, { recursive: true });
  // Atomic-ish write: temp file then rename.
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

export async function createOrder(order: Order): Promise<Order> {
  const db = await readDb();
  db[order.id] = order;
  await writeDb(db);
  return order;
}

export async function getOrder(id: string): Promise<Order | null> {
  const db = await readDb();
  return db[id] ?? null;
}

export async function findByPaymentRequestId(prId: string): Promise<Order | null> {
  const db = await readDb();
  return Object.values(db).find((o) => o.paymentRequestId === prId) ?? null;
}

export async function patchOrder(
  id: string,
  patch: Partial<Order>,
): Promise<Order | null> {
  const db = await readDb();
  const existing = db[id];
  if (!existing) return null;
  const updated: Order = { ...existing, ...patch, updatedAt: new Date().toISOString() };
  db[id] = updated;
  await writeDb(db);
  return updated;
}

export async function setOrderStatus(
  id: string,
  status: OrderStatus,
  extra: Partial<Order> = {},
): Promise<Order | null> {
  const patch: Partial<Order> = { status, ...extra };
  if (status === "paid") patch.paidAt = new Date().toISOString();
  return patchOrder(id, patch);
}
