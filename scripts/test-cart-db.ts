import "dotenv/config";
import assert from "node:assert/strict";
import { prisma } from "../lib/prisma";
import { loadCatalogForCart } from "../lib/cart-data";
import { buildCartView } from "../lib/cart-view";
import type { CartLine } from "../lib/cart";

const SLUG = "light-of-the-world-hoodie";

let passed = 0;
async function test(name: string, fn: () => Promise<void>) {
  await fn();
  passed++;
  console.log("  ok  ", name);
}

async function viewFor(lines: CartLine[]) {
  const catalog = await loadCatalogForCart(lines.map((l) => l.variantId));
  return buildCartView(lines, catalog);
}

async function main() {
  const product = await prisma.product.findUniqueOrThrow({
    where: { slug: SLUG },
    include: { variants: true },
  });

  function variantEndingWith(suffix: string) {
    const v = product.variants.find((x) => x.sku.endsWith(suffix));
    if (!v)
      throw new Error(`No variant ending in ${suffix}. Run: npm run db:seed`);
    return v;
  }

  const plenty = variantEndingWith("-BLACK-L"); // seeded with plenty of stock
  const soldOut = variantEndingWith("-BLACK-XXL"); // seeded with 0
  const low = variantEndingWith("-SAND-S"); // seeded with 2

  const lowAvailable = low.stock - low.reserved;
  if (
    plenty.stock - plenty.reserved < 3 ||
    soldOut.stock - soldOut.reserved !== 0 ||
    lowAvailable < 1 ||
    lowAvailable > 4
  ) {
    throw new Error(
      "The sample stock numbers have changed. Run: npm run db:seed, then try again.",
    );
  }

  await test("price comes from the database, not the cart", async () => {
    const view = await viewFor([{ variantId: plenty.id, quantity: 2 }]);
    const expected = plenty.priceOverride ?? product.price;
    assert.equal(view.lines[0].unitPrice, expected);
    assert.equal(view.subtotal, expected * 2);
    assert.equal(view.issues.length, 0);
  });

  await test("a sold-out variant is removed", async () => {
    const view = await viewFor([{ variantId: soldOut.id, quantity: 1 }]);
    assert.deepEqual(view.lines, []);
    assert.equal(view.issues[0].kind, "sold_out");
  });

  await test("a low-stock variant is reduced to what exists", async () => {
    const view = await viewFor([{ variantId: low.id, quantity: 5 }]);
    assert.equal(view.lines[0].quantity, lowAvailable);
    assert.equal(view.issues[0].kind, "reduced");
  });

  await test("an invented id is removed", async () => {
    const view = await viewFor([{ variantId: "not-a-real-id", quantity: 1 }]);
    assert.deepEqual(view.lines, []);
    assert.equal(view.issues[0].kind, "removed");
  });

  await test("a mixed cart keeps the good lines and reports the rest", async () => {
    const view = await viewFor([
      { variantId: plenty.id, quantity: 1 },
      { variantId: soldOut.id, quantity: 1 },
      { variantId: low.id, quantity: 5 },
      { variantId: "fake", quantity: 1 },
    ]);
    assert.equal(view.lines.length, 2);
    assert.deepEqual(view.issues.map((i) => i.kind).sort(), [
      "reduced",
      "removed",
      "sold_out",
    ]);
  });

  await test("a product switched off in the admin disappears from carts", async () => {
    await prisma.product.update({
      where: { id: product.id },
      data: { active: false },
    });
    try {
      const view = await viewFor([{ variantId: plenty.id, quantity: 1 }]);
      assert.deepEqual(view.lines, []);
      assert.equal(view.issues[0].kind, "removed");
    } finally {
      await prisma.product.update({
        where: { id: product.id },
        data: { active: true },
      });
    }
  });

  console.log(`\n${passed} tests passed.`);
}

main()
  .catch((e) => {
    console.error("Test failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
