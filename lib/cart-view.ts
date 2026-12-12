import { MAX_LINE_QUANTITY, type CartLine } from "./cart";
import type { GalleryImage } from "./catalog";

// ---------- What the server knows about one item (read from the database) ----------
export type CartItemView = {
  variantId: string;
  sku: string;
  productSlug: string;
  productName: string;
  categorySlug: string;
  color: string;
  colorHex: string | null;
  size: string;
  unitPrice: number; // santim, the REAL price (variant override, else product price)
  available: number; // stock minus reserved, never below zero
  image: GalleryImage | null;
};

// A line the customer can actually buy, with the server's numbers
export type PricedLine = CartItemView & { quantity: number; lineTotal: number };

// Something we had to change or remove, and why
export type CartIssue =
  | { kind: "removed"; variantId: string }
  | { kind: "sold_out"; variantId: string; name: string }
  | {
      kind: "reduced";
      variantId: string;
      name: string;
      from: number;
      to: number;
    };

export type CartView = {
  lines: PricedLine[];
  issues: CartIssue[];
  subtotal: number; // santim
  itemCount: number;
};

export type CartViewResult = { ok: true; view: CartView } | { ok: false };

function label(item: CartItemView): string {
  return `${item.productName} (${item.color}, ${item.size})`;
}

// Pure function: no database, no browser. Given what the customer ASKED for and
// what the database SAYS exists, work out what they can really have.
// The catalog is a Map on purpose: ids like "constructor" or "__proto__" in a
// plain object would match built-in properties instead of being "not found".
export function buildCartView(
  lines: CartLine[],
  catalog: Map<string, CartItemView>,
): CartView {
  // Merge duplicate lines (never trust the sender to have done it), keep first-seen order
  const wanted = new Map<string, number>();
  for (const line of lines) {
    const sum = (wanted.get(line.variantId) ?? 0) + line.quantity;
    wanted.set(line.variantId, Math.min(MAX_LINE_QUANTITY, sum));
  }

  const priced: PricedLine[] = [];
  const issues: CartIssue[] = [];

  for (const [variantId, requested] of wanted) {
    const item = catalog.get(variantId);
    if (!item) {
      issues.push({ kind: "removed", variantId });
      continue;
    }
    if (item.available < 1) {
      issues.push({ kind: "sold_out", variantId, name: label(item) });
      continue;
    }
    const quantity = Math.min(requested, item.available, MAX_LINE_QUANTITY);
    if (quantity < requested) {
      issues.push({
        kind: "reduced",
        variantId,
        name: label(item),
        from: requested,
        to: quantity,
      });
    }
    priced.push({ ...item, quantity, lineTotal: item.unitPrice * quantity });
  }

  return {
    lines: priced,
    issues,
    subtotal: priced.reduce((sum, l) => sum + l.lineTotal, 0),
    itemCount: priced.reduce((sum, l) => sum + l.quantity, 0),
  };
}
