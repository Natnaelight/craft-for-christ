import { z } from "zod";

// ---------- Limits (one place, used by the browser and, later, the server) ----------
export const MAX_LINE_QUANTITY = 10; // most of one item (size + color) in a cart
export const MAX_LINES = 20; // most different items in a cart

// ---------- Shape ----------
// The cart stores ONLY which variant and how many. Names, photos and prices
// are looked up fresh from the server, so a stale or tampered cart can never
// change what something costs.
export type CartLine = { variantId: string; quantity: number };

export const cartLineSchema = z.object({
  variantId: z.string().min(1).max(40),
  quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
});

// Strict version: the server will use this to reject anything odd (Session 17).
export const cartLinesSchema = z.array(cartLineSchema).max(MAX_LINES);

// ---------- Changes ----------
export type CartAction =
  | { type: "add"; variantId: string; quantity: number }
  | { type: "setQuantity"; variantId: string; quantity: number }
  | { type: "remove"; variantId: string }
  | { type: "clear" };

function isValidQuantity(n: number): boolean {
  return Number.isInteger(n) && n >= 1;
}

// Pure function: (current cart, action) -> new cart.
// If nothing changes it returns the SAME array, so the app can tell "no change".
export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "add": {
      if (!isValidQuantity(action.quantity)) return lines;
      const existing = lines.find((l) => l.variantId === action.variantId);
      if (existing) {
        const quantity = Math.min(
          MAX_LINE_QUANTITY,
          existing.quantity + action.quantity,
        );
        if (quantity === existing.quantity) return lines;
        return lines.map((l) =>
          l.variantId === action.variantId ? { ...l, quantity } : l,
        );
      }
      if (lines.length >= MAX_LINES) return lines;
      return [
        ...lines,
        {
          variantId: action.variantId,
          quantity: Math.min(MAX_LINE_QUANTITY, action.quantity),
        },
      ];
    }
    case "setQuantity": {
      const existing = lines.find((l) => l.variantId === action.variantId);
      if (!existing) return lines;
      if (!Number.isInteger(action.quantity) || action.quantity < 1) {
        return lines.filter((l) => l.variantId !== action.variantId);
      }
      const quantity = Math.min(MAX_LINE_QUANTITY, action.quantity);
      if (quantity === existing.quantity) return lines;
      return lines.map((l) =>
        l.variantId === action.variantId ? { ...l, quantity } : l,
      );
    }
    case "remove": {
      if (!lines.some((l) => l.variantId === action.variantId)) return lines;
      return lines.filter((l) => l.variantId !== action.variantId);
    }
    case "clear":
      return lines.length === 0 ? lines : [];
  }
}

// ---------- Loading a saved cart ----------
// Forgiving: anything unusable in saved data is dropped, the rest is kept.
export function parseStoredCart(raw: string | null): CartLine[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];

  const merged = new Map<string, number>();
  for (const item of data) {
    const result = cartLineSchema.safeParse(item);
    if (!result.success) continue;
    const { variantId, quantity } = result.data;
    merged.set(
      variantId,
      Math.min(MAX_LINE_QUANTITY, (merged.get(variantId) ?? 0) + quantity),
    );
  }
  return [...merged.entries()]
    .slice(0, MAX_LINES)
    .map(([variantId, quantity]) => ({ variantId, quantity }));
}

export function countItems(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}
