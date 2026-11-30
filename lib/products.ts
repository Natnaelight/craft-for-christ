import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "../generated/prisma/client";
import { prisma } from "./prisma";
import {
  CACHE_TAGS,
  compareSizes,
  imagesForColor,
  type Audience,
  type GalleryImage,
} from "./catalog";
import type { ProductFilters } from "./validation";

// ---------- Shapes of the data our pages will receive ----------

export type Swatch = { name: string; hex: string | null };

export type ProductSummary = {
  id: string;
  slug: string;
  name: string;
  categoryName: string;
  categorySlug: string;
  audience: Audience;
  fromPrice: number; // santim: the lowest price among variants
  hasPriceRange: boolean; // true if some sizes cost more
  inStock: boolean; // true if any variant has stock available
  featured: boolean;
  image: GalleryImage | null; // main photo for cards
  hoverImage: GalleryImage | null; // shown when hovering a card
  colors: Swatch[];
};

export type VariantInfo = {
  id: string;
  sku: string;
  size: string;
  color: string;
  colorHex: string | null;
  price: number; // santim, final price for this variant
  available: number; // stock minus reserved, never below zero
};

export type ProductDetail = ProductSummary & {
  description: string;
  images: GalleryImage[]; // the full gallery
  variants: VariantInfo[];
  sizes: string[]; // in the correct display order
};

// ---------- Internal helpers (not cached themselves) ----------

const summaryInclude = {
  category: true,
  variants: { orderBy: { color: "asc" } },
  images: { orderBy: { position: "asc" } },
} satisfies Prisma.ProductInclude;

type SummaryRow = Prisma.ProductGetPayload<{ include: typeof summaryInclude }>;

// A variant uses its own price if it has one, otherwise the product's price.
function effectivePrice(productPrice: number, override: number | null): number {
  return override ?? productPrice;
}

function toPhotos(row: SummaryRow): GalleryImage[] {
  return row.images.map((i) => ({
    publicId: i.publicId,
    alt: i.alt || row.name,
    color: i.color,
  }));
}

function toSummary(row: SummaryRow): ProductSummary {
  const prices = row.variants.map((v) =>
    effectivePrice(row.price, v.priceOverride),
  );
  const fromPrice = prices.length ? Math.min(...prices) : row.price;
  const hasPriceRange = prices.length > 0 && Math.max(...prices) !== fromPrice;

  const seen = new Set<string>();
  const colors: Swatch[] = [];
  for (const v of row.variants) {
    if (!seen.has(v.color)) {
      seen.add(v.color);
      colors.push({ name: v.color, hex: v.colorHex });
    }
  }

  // Cards show the photos of the first color
  const cardPhotos = imagesForColor(toPhotos(row), colors[0]?.name);

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    categoryName: row.category.name,
    categorySlug: row.category.slug,
    audience: row.audience,
    fromPrice,
    hasPriceRange,
    inStock: row.variants.some((v) => v.stock - v.reserved > 0),
    featured: row.featured,
    image: cardPhotos[0] ?? null,
    hoverImage: cardPhotos[1] ?? null,
    colors,
  };
}

function queryProducts(where: Prisma.ProductWhereInput, take?: number) {
  return prisma.product.findMany({
    where: { active: true, ...where },
    include: summaryInclude,
    orderBy: { createdAt: "desc" },
    take,
  });
}

// ---------- Public functions (cached) ----------

export async function getCategories() {
  "use cache";
  cacheLife("days");
  cacheTag(CACHE_TAGS.categories);

  return prisma.category.findMany({
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
}

// ---------- Search and listing ----------

// "black  Hoodie" -> ["black", "Hoodie"]  (at most 5 words)
function searchWords(q: string | undefined): string[] {
  return q ? q.split(" ").filter(Boolean).slice(0, 5) : [];
}

// Matches one word against name, description, category name, or a variant color.
// A word ending in "s" (longer than 3 letters) also tries the singular,
// so "hoodies" finds "Hoodie".
function wordMatch(word: string): Prisma.ProductWhereInput {
  const patterns =
    word.length > 3 && word.endsWith("s") ? [word, word.slice(0, -1)] : [word];
  return {
    OR: patterns.flatMap((p) => [
      { name: { contains: p, mode: "insensitive" as const } },
      { description: { contains: p, mode: "insensitive" as const } },
      { category: { name: { contains: p, mode: "insensitive" as const } } },
      {
        variants: {
          some: { color: { contains: p, mode: "insensitive" as const } },
        },
      },
    ]),
  };
}

// The real work. Not cached by itself: the two functions below decide that.
async function findProducts(
  filters: ProductFilters,
): Promise<ProductSummary[]> {
  const words = searchWords(filters.q);

  const rows = await queryProducts({
    ...(filters.category ? { category: { slug: filters.category } } : {}),
    ...(filters.audience ? { audience: filters.audience } : {}),
    ...(words.length ? { AND: words.map(wordMatch) } : {}),
  });
  const items = rows.map(toSummary);

  if (filters.sort === "price-asc") {
    items.sort((a, b) => a.fromPrice - b.fromPrice);
  } else if (filters.sort === "price-desc") {
    items.sort((a, b) => b.fromPrice - a.fromPrice);
  } else if (words.length) {
    // Searching with the default order: products whose NAME contains every word come first
    const nameScore = (p: ProductSummary) =>
      words.every((w) => p.name.toLowerCase().includes(w.toLowerCase()))
        ? 0
        : 1;
    items.sort((a, b) => nameScore(a) - nameScore(b));
  }
  return items;
}

// Cached version, used only when there is NO search text
async function getCatalog(filters: ProductFilters): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.products);

  return findProducts(filters);
}

// The function the rest of the app calls. Its signature is unchanged.
export async function getProducts(
  filters: ProductFilters,
): Promise<ProductSummary[]> {
  if (filters.q) return findProducts(filters); // searches are live, never cached

  // Build the cache key from only the fields that matter
  const base: ProductFilters = { sort: filters.sort };
  if (filters.category) base.category = filters.category;
  if (filters.audience) base.audience = filters.audience;
  return getCatalog(base);
}

export async function getFeaturedProducts(
  limit = 4,
): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.products);

  const rows = await queryProducts({ featured: true }, limit);
  return rows.map(toSummary);
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.products);

  const row = await prisma.product.findFirst({
    where: { slug, active: true },
    include: summaryInclude,
  });
  if (!row) return null;

  const variants: VariantInfo[] = row.variants
    .map((v) => ({
      id: v.id,
      sku: v.sku,
      size: v.size,
      color: v.color,
      colorHex: v.colorHex,
      price: effectivePrice(row.price, v.priceOverride),
      available: Math.max(0, v.stock - v.reserved),
    }))
    .sort(
      (a, b) => a.color.localeCompare(b.color) || compareSizes(a.size, b.size),
    );

  const sizes = [...new Set(variants.map((v) => v.size))].sort(compareSizes);

  return {
    ...toSummary(row),
    description: row.description,
    images: toPhotos(row),
    variants,
    sizes,
  };
}
