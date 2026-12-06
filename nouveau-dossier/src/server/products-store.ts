// Decrements product stock when an order is placed, so two customers can
// never both walk away with the last unit.
//
// data/products.json is the live catalogue's source of truth today (see
// BACKEND.md — WooCommerce owns its own stock once the catalogue is wired to
// it, which supersedes this). getProducts() memoizes that file's contents as
// a single array of objects; getProductById()/getProductByPath() are Maps
// built over those *same* objects. Mutating a product's `quantity` in place
// therefore updates every lookup immediately, for every request this server
// process still handles — no cache to invalidate. It's then written back to
// disk (temp file + rename, same pattern as store.ts) so the count survives a
// restart.
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { getProductById, getProducts, isStockManaged } from "./data";

// Same read-only-bundle constraint as store.ts: on Vercel, stock decrements
// still apply in memory (mutating the objects getProducts() already
// returned) but persist to /tmp instead of the deployment bundle, so they
// don't survive a cold start — acceptable for a preview deploy without a
// real database.
const DATA_ROOT = process.env.VERCEL ? path.join("/tmp", "mj-data") : process.cwd();
const FILE = path.join(DATA_ROOT, "data", "products.json");

function persist(): void {
  const items = getProducts();
  mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(
    tmp,
    JSON.stringify({ generatedAt: new Date().toISOString(), count: items.length, items }, null, 2),
    "utf-8"
  );
  renameSync(tmp, FILE);
}

export interface StockAdjustment {
  productId: number;
  name: string;
  requested: number;
  /** What was actually reserved for this order — may be lower than requested
   *  if stock ran out in the instant between the cart being shown and the
   *  order being placed. */
  reserved: number;
}

// Every reservation runs through this single chain, so two orders placed in
// the same millisecond are still applied one after the other, never both
// reading the same pre-decrement quantity.
let queue: Promise<unknown> = Promise.resolve();

/**
 * Decrements stock for each line, clamped to what is actually available.
 * Products that were never stock-tracked (`isStockManaged` false — "sur
 * commande", see data.ts) are left untouched and always fully reserved,
 * matching ProductTemplate's own stock badge. A tracked product is enforced
 * by `isStockManaged`, not by its live quantity, so one that has sold down to
 * exactly 0 is still correctly treated as "out of stock" rather than as an
 * untracked/unlimited item.
 */
export function reserveStock(
  lines: { productId: number; quantity: number }[]
): Promise<StockAdjustment[]> {
  const task = (): StockAdjustment[] => {
    const adjustments: StockAdjustment[] = [];
    let changed = false;
    for (const line of lines) {
      const product = getProductById(line.productId);
      if (!product) continue;
      if (!isStockManaged(product.id)) continue; // made-to-order: unlimited, nothing to reserve
      const reserved = Math.max(0, Math.min(line.quantity, product.quantity));
      if (reserved > 0) {
        product.quantity -= reserved;
        changed = true;
      }
      adjustments.push({ productId: product.id, name: product.name, requested: line.quantity, reserved });
    }
    if (changed) persist();
    return adjustments;
  };
  queue = queue.then(task, task);
  return queue as Promise<StockAdjustment[]>;
}
