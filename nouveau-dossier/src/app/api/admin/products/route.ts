import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { handler, json, badRequest } from "@/server/http";
import { invalidateDataCache } from "@/server/data";

export const dynamic = "force-dynamic";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "products.json");

interface ProductFile { generatedAt?: string; count: number; items: Record<string, unknown>[] }

function readProducts(): ProductFile {
  if (!existsSync(FILE)) return { count: 0, items: [] };
  try { return JSON.parse(readFileSync(FILE, "utf-8")); } catch { return { count: 0, items: [] }; }
}

function writeProducts(data: ProductFile): void {
  mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify({ generatedAt: new Date().toISOString(), count: data.items.length, items: data.items }, null, 2), "utf-8");
  const { renameSync } = require("node:fs");
  renameSync(tmp, FILE);
  invalidateDataCache();
  try {
    const { revalidatePath } = require("next/cache");
    revalidatePath("/", "layout");
    revalidatePath("/catalogue", "page");
    revalidatePath("/[...slug]", "page");
  } catch {}
}

/** GET /api/admin/products — list all products */
export const GET = handler(async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const search = (params.get("search") ?? "").toLowerCase();
  const data = readProducts();
  let items = data.items;
  if (search) {
    items = items.filter((p) =>
      String(p.name ?? "").toLowerCase().includes(search) ||
      String(p.slug ?? "").toLowerCase().includes(search) ||
      String(p.id ?? "").includes(search)
    );
  }
  return json({ total: data.items.length, items: items.slice(0, 200) });
});

/** POST /api/admin/products — add or update a product (upsert supported) */
export const POST = handler(async (request: Request) => {
  const body = await request.json();
  if (!body.name) return badRequest("Le nom du produit est obligatoire.");

  const data = readProducts();
  const numId = body.id !== undefined && body.id !== null ? Number(body.id) : null;

  if (numId !== null) {
    const idx = data.items.findIndex((p) => Number(p.id) === numId);
    if (idx !== -1) {
      // Update existing item
      const existing = data.items[idx] as Record<string, any>;
      const price = body.priceTaxIncl !== undefined ? Number(body.priceTaxIncl) : (body.price !== undefined ? Number(body.price) : existing.price);
      const priceTaxExcluded = body.priceTaxExcl !== undefined ? Number(body.priceTaxExcl) : (body.priceTaxExcluded !== undefined ? Number(body.priceTaxExcluded) : price);
      const coverImage = body.coverImage !== undefined ? body.coverImage : existing.coverImage;
      const images = body.images && Array.isArray(body.images) && body.images.length > 0
        ? body.images
        : (coverImage ? [{ id: `img-${numId}-1`, src: coverImage, thumb: coverImage, webp: null, thumbWebp: null, hasMaster: true, remoteMaster: null, alt: body.name || existing.name }] : existing.images);

      data.items[idx] = {
        ...existing,
        ...body,
        id: numId,
        name: body.name || existing.name,
        price,
        priceTaxExcluded,
        coverImage,
        images,
        quantity: body.quantity !== undefined ? Number(body.quantity) : existing.quantity,
        active: body.active !== undefined ? Boolean(body.active) : existing.active,
      };
    } else {
      // Upsert: Item has an explicit ID but is not yet in products.json (e.g. created in WordPress)
      const slug = body.slug || String(body.name).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const price = Number(body.priceTaxIncl ?? body.price ?? 0);
      const priceTaxExcluded = Number(body.priceTaxExcl ?? body.priceTaxExcluded ?? price);
      const coverImage = body.coverImage ?? "";
      const images = body.images && Array.isArray(body.images) && body.images.length > 0
        ? body.images
        : (coverImage ? [{ id: `img-${numId}-1`, src: coverImage, thumb: coverImage, webp: null, thumbWebp: null, hasMaster: true, remoteMaster: null, alt: body.name }] : []);

      const newProduct = {
        id: numId,
        name: body.name,
        slug,
        path: body.path ?? `/boutique/${slug}/`,
        categoryPath: body.categoryPath ?? "/boutique/",
        active: body.active !== false,
        quantity: Number(body.quantity ?? 10),
        price,
        priceTaxExcluded,
        taxRate: Number(body.taxRate ?? 0),
        coverImage,
        images,
        manufacturer: body.manufacturer ?? "",
        reference: body.reference ?? `PROD-${numId}`,
        description: body.description ?? "",
        shortDescription: body.shortDescription ?? "",
        metaTitle: body.metaTitle ?? `${body.name} | Maison Joubert`,
        metaDescription: body.metaDescription ?? "",
        weight: body.weight ?? "",
        features: body.features ?? {},
        deliveryInStock: body.deliveryInStock ?? "En stock",
        deliveryOutStock: body.deliveryOutStock ?? "Sur commande",
      };
      data.items.push(newProduct);
    }
  } else {
    // Create new with auto-increment ID
    const maxId = data.items.reduce((m, p) => Math.max(m, Number(p.id ?? 0)), 0);
    const newId = maxId + 1;
    const slug = String(body.name).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const price = Number(body.priceTaxIncl ?? body.price ?? 0);
    const priceTaxExcluded = Number(body.priceTaxExcl ?? body.priceTaxExcluded ?? price);
    const coverImage = body.coverImage ?? "";
    const images = body.images && Array.isArray(body.images) && body.images.length > 0
      ? body.images
      : (coverImage ? [{ id: `img-${newId}-1`, src: coverImage, thumb: coverImage, webp: null, thumbWebp: null, hasMaster: true, remoteMaster: null, alt: body.name }] : []);

    const newProduct = {
      id: newId,
      name: body.name,
      slug,
      path: `/boutique/${slug}/`,
      categoryPath: body.categoryPath ?? "/boutique/",
      active: body.active !== false,
      quantity: Number(body.quantity ?? 0),
      price,
      priceTaxExcluded,
      taxRate: Number(body.taxRate ?? 20),
      coverImage,
      images,
      manufacturer: body.manufacturer ?? "",
      reference: body.reference ?? "",
      description: body.description ?? "",
      shortDescription: body.shortDescription ?? "",
      metaTitle: body.metaTitle ?? "",
      metaDescription: body.metaDescription ?? "",
      weight: body.weight ?? "",
      features: body.features ?? {},
      deliveryInStock: body.deliveryInStock ?? "En stock",
      deliveryOutStock: body.deliveryOutStock ?? "Sur commande",
    };
    data.items.push(newProduct);
  }
  writeProducts(data);
  return json({ ok: true });
});

/** DELETE /api/admin/products */
export const DELETE = handler(async (request: Request) => {
  const { id } = await request.json();
  if (!id) return badRequest("ID obligatoire.");
  const data = readProducts();
  const before = data.items.length;
  data.items = data.items.filter((p) => p.id !== id);
  if (data.items.length === before) return badRequest("Produit introuvable.");
  writeProducts(data);
  return json({ ok: true });
});
