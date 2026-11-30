export const AUDIENCES = ["MEN", "WOMEN", "UNISEX", "KIDS"] as const;
export type Audience = (typeof AUDIENCES)[number];

export const AUDIENCE_LABELS: Record<Audience, string> = {
  MEN: "Men",
  WOMEN: "Women",
  UNISEX: "Unisex",
  KIDS: "Kids",
};

// At or below this many items, product pages show "Only N left"
export const LOW_STOCK_THRESHOLD = 5;

// Labels for cached data. Admin code will invalidate these after edits.
export const CACHE_TAGS = {
  products: "products",
  categories: "categories",
} as const;

// Sizes sort in this order, not alphabetically (alphabetical gives L, M, S, XL).
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

function sizeRank(size: string): number {
  const index = SIZE_ORDER.indexOf(size.toUpperCase());
  if (index !== -1) return index;
  const age = parseInt(size, 10); // kids sizes such as "4-5Y" sort by the first number
  return Number.isNaN(age) ? 999 : 100 + age;
}

export function compareSizes(a: string, b: string): number {
  return sizeRank(a) - sizeRank(b) || a.localeCompare(b);
}
// ---------- Product photos ----------

export type GalleryImage = {
  publicId: string; // Cloudinary id
  alt: string;
  color: string | null; // null means "shown for every color"
};

// Which photos to show when a color is selected:
// 1. that color's own photos, followed by the shared ones
// 2. if the color has none of its own, only the shared ones
// 3. if there are none of those either, everything (better than nothing)
export function imagesForColor<T extends { color: string | null }>(
  images: T[],
  color: string | undefined,
): T[] {
  const own = images.filter((i) => i.color !== null && i.color === color);
  const shared = images.filter((i) => i.color === null);
  if (own.length > 0) return [...own, ...shared];
  if (shared.length > 0) return shared;
  return images;
}
