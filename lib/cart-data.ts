import { prisma } from "./prisma";
import { imagesForColor, type GalleryImage } from "./catalog";
import type { CartItemView } from "./cart-view";

// Looks up the REAL, current details of cart variants. Never cached: stock changes.
// Products switched off in the admin (active: false) are simply not returned.
export async function loadCatalogForCart(
  variantIds: string[],
): Promise<Map<string, CartItemView>> {
  const catalog = new Map<string, CartItemView>();
  if (variantIds.length === 0) return catalog;

  const variants = await prisma.variant.findMany({
    where: { id: { in: variantIds }, product: { active: true } },
    include: {
      product: {
        include: {
          category: { select: { slug: true } },
          images: { orderBy: { position: "asc" } },
        },
      },
    },
  });

  for (const v of variants) {
    const photos: GalleryImage[] = v.product.images.map((i) => ({
      publicId: i.publicId,
      alt: i.alt || v.product.name,
      color: i.color,
    }));

    catalog.set(v.id, {
      variantId: v.id,
      sku: v.sku,
      productSlug: v.product.slug,
      productName: v.product.name,
      categorySlug: v.product.category.slug,
      color: v.color,
      colorHex: v.colorHex,
      size: v.size,
      unitPrice: v.priceOverride ?? v.product.price,
      available: Math.max(0, v.stock - v.reserved),
      image: imagesForColor(photos, v.color)[0] ?? null,
    });
  }
  return catalog;
}
