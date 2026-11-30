import { z } from "zod";
import { AUDIENCES, type Audience } from "./catalog";

export const SORT_OPTIONS = ["newest", "price-asc", "price-desc"] as const;
export type Sort = (typeof SORT_OPTIONS)[number];

export const SORT_LABELS: Record<Sort, string> = {
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};

export type ProductFilters = {
  q?: string;
  category?: string;
  audience?: Audience;
  sort: Sort;
};

const productFiltersSchema = z.object({
  q: z.string().max(100).optional().catch(undefined),
  category: z.string().trim().min(1).max(60).optional().catch(undefined),
  audience: z.enum(AUDIENCES).optional().catch(undefined),
  sort: z.enum(SORT_OPTIONS).catch("newest"),
});

// Search text is free typing, so we clean it before anything else sees it:
// - % and _ are wildcards in database text matching, so they become spaces
// - repeated spaces collapse, edges are trimmed, length is capped
function cleanQuery(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const cleaned = value
    .replace(/[%_\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
  return cleaned || undefined;
}

export function parseProductFilters(
  input: Record<string, unknown>,
): ProductFilters {
  const parsed = productFiltersSchema.parse(input);
  return { ...parsed, q: cleanQuery(parsed.q) };
}

// Builds a /products URL from the current filters plus any changes.
// Default values are left out so URLs stay short and clean.
export function productsHref(
  current: ProductFilters,
  changes: Partial<ProductFilters> = {},
): string {
  const next = { ...current, ...changes };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.category) params.set("category", next.category);
  if (next.audience) params.set("audience", next.audience);
  if (next.sort !== "newest") params.set("sort", next.sort);
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

// Product slugs are lowercase words joined by hyphens, like "grace-hoodie".
// Checking the shape first stops random junk URLs from hitting the database
// (and from filling the cache with useless entries).
const slugSchema = z
  .string()
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export function parseSlug(value: string): string | null {
  const result = slugSchema.safeParse(value);
  return result.success ? result.data : null;
}
