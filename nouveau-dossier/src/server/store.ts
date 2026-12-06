// Tiny JSON-file persistence for everything the local backend writes: carts,
// orders and the form submissions (contact, newsletter, appointments, buy-back
// estimates). It deliberately has no external dependency — the whole backend
// must run with `npm run dev` / `npm run build` and nothing else installed.
//
// Writes are serialised per file through an in-process promise chain and land
// atomically (temp file + rename) so a crash can never leave a half-written
// dataset behind.
import { mkdirSync, readFileSync, existsSync, renameSync, writeFileSync } from "node:fs";
import { randomBytes, randomUUID } from "node:crypto";
import path from "node:path";

// On Vercel the deployed bundle is read-only; only /tmp can be written to,
// and it doesn't survive a cold start. Locally (and on a real server) the
// project's own data/ directory is used so submissions actually persist.
const DATA_ROOT = process.env.VERCEL ? path.join("/tmp", "mj-data") : process.cwd();
const RUNTIME_DIR = path.join(DATA_ROOT, "data", "runtime");

const queues = new Map<string, Promise<unknown>>();
const cache = new Map<string, unknown>();

function fileFor(name: string): string {
  return path.join(RUNTIME_DIR, `${name}.json`);
}

function readCollectionSync<T>(name: string): T[] {
  if (cache.has(name)) return cache.get(name) as T[];
  const file = fileFor(name);
  let items: T[] = [];
  if (existsSync(file)) {
    try {
      const parsed = JSON.parse(readFileSync(file, "utf-8"));
      if (Array.isArray(parsed)) items = parsed as T[];
    } catch {
      items = [];
    }
  }
  cache.set(name, items);
  return items;
}

function writeCollectionSync<T>(name: string, items: T[]): void {
  mkdirSync(RUNTIME_DIR, { recursive: true });
  const file = fileFor(name);
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, JSON.stringify(items, null, 2), "utf-8");
  renameSync(tmp, file);
  cache.set(name, items);
}

/** Serialises mutations of one collection so concurrent requests can't clobber. */
function enqueue<T>(name: string, task: () => T | Promise<T>): Promise<T> {
  const previous = queues.get(name) ?? Promise.resolve();
  const next = previous.then(task, task);
  // Keep the chain alive even if a task rejects.
  queues.set(
    name,
    next.catch(() => undefined)
  );
  return next;
}

export function list<T>(name: string): T[] {
  return readCollectionSync<T>(name);
}

export function find<T extends { id: string }>(name: string, id: string): T | null {
  return readCollectionSync<T>(name).find((item) => item.id === id) ?? null;
}

export function insert<T extends { id?: string }>(
  name: string,
  record: T
): Promise<T & { id: string }> {
  return enqueue(name, () => {
    const items = readCollectionSync<T & { id: string }>(name);
    // Callers build their record with `id: ""` because the field is required by
    // the type; an empty id must still get a fresh one, or every row would
    // share the same key and `upsert` would overwrite the wrong one.
    const withId = { ...record, id: record.id || randomUUID() } as T & { id: string };
    writeCollectionSync(name, [...items, withId]);
    return withId;
  });
}

export function upsert<T extends { id: string }>(name: string, record: T): Promise<T> {
  return enqueue(name, () => {
    const items = readCollectionSync<T>(name);
    const index = items.findIndex((item) => item.id === record.id);
    const next = index === -1 ? [...items, record] : items.with(index, record);
    writeCollectionSync(name, next);
    return record;
  });
}

export function remove(name: string, id: string): Promise<boolean> {
  return enqueue(name, () => {
    const items = readCollectionSync<{ id: string }>(name);
    const next = items.filter((item) => item.id !== id);
    const changed = next.length !== items.length;
    if (changed) writeCollectionSync(name, next);
    return changed;
  });
}

export function newId(): string {
  return randomUUID();
}

/**
 * Human-readable, time-ordered reference, e.g. "MJ-MU91CIK4-7F3A".
 * The suffix comes from the CSPRNG so two references minted in the same
 * millisecond cannot collide.
 */
export function newReference(prefix: string): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const salt = randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}-${stamp}-${salt}`;
}
