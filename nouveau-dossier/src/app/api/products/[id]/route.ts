import { getProductById, getProductBySlug } from "@/server/data";
import { handler, json, notFound } from "@/server/http";
import { relatedProducts } from "@/server/query";

export const dynamic = "force-dynamic";

/** GET /api/products/65086 — also accepts the product slug. */
export const GET = handler(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;
    const numeric = Number(id);
    const product = Number.isFinite(numeric)
      ? getProductById(numeric)
      : getProductBySlug(decodeURIComponent(id));

    if (!product) return notFound(`Aucun produit pour « ${id} ».`);

    return json({
      product,
      related: relatedProducts(product),
      availability: {
        inStock: product.quantity > 0,
        quantity: product.quantity,
        label:
          product.quantity > 0
            ? (product.deliveryInStock ?? "En stock")
            : (product.deliveryOutStock ?? "Sur commande"),
      },
    });
  }
);
