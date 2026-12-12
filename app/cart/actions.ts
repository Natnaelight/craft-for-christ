"use server";

import { cartLinesSchema } from "@/lib/cart";
import { buildCartView, type CartViewResult } from "@/lib/cart-view";
import { loadCatalogForCart } from "@/lib/cart-data";

// Called by the cart drawer. Anyone can call this directly, so everything is checked here.
export async function getCartView(input: unknown): Promise<CartViewResult> {
  const parsed = cartLinesSchema.safeParse(input); // strict: anything odd is rejected
  if (!parsed.success) return { ok: false };

  const lines = parsed.data;
  const catalog = await loadCatalogForCart(lines.map((l) => l.variantId));
  return { ok: true, view: buildCartView(lines, catalog) };
}
