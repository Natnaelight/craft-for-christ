import assert from "node:assert/strict";
import { MAX_LINE_QUANTITY, cartLinesSchema, type CartLine } from "../lib/cart";
import { buildCartView, type CartItemView } from "../lib/cart-view";

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log("  ok  ", name);
}

function item(id: string, overrides: Partial<CartItemView> = {}): CartItemView {
  return {
    variantId: id,
    sku: `SKU-${id}`,
    productSlug: "grace-hoodie",
    productName: "Grace Hoodie",
    categorySlug: "hoodies",
    color: "Black",
    colorHex: "#111111",
    size: "M",
    unitPrice: 185000,
    available: 12,
    image: null,
    ...overrides,
  };
}

const catalog = new Map<string, CartItemView>([
  ["a", item("a")],
  [
    "b",
    item("b", {
      unitPrice: 85000,
      size: "L",
      productName: "Faith Over Fear Tee",
    }),
  ],
  ["low", item("low", { available: 2 })],
  ["gone", item("gone", { available: 0, size: "XXL" })],
  ["plenty", item("plenty", { available: 50 })],
]);

test("an ordinary cart is priced from the catalog", () => {
  const view = buildCartView(
    [
      { variantId: "a", quantity: 2 },
      { variantId: "b", quantity: 1 },
    ],
    catalog,
  );
  assert.equal(view.issues.length, 0);
  assert.equal(view.lines[0].lineTotal, 370000);
  assert.equal(view.lines[1].lineTotal, 85000);
  assert.equal(view.subtotal, 455000);
  assert.equal(view.itemCount, 3);
});

test("the client cannot influence the price (extra fields are ignored)", () => {
  const sneaky = [
    { variantId: "a", quantity: 1, price: 1, unitPrice: 1, lineTotal: 1 },
  ] as unknown as CartLine[];
  const view = buildCartView(sneaky, catalog);
  assert.equal(view.lines[0].unitPrice, 185000);
  assert.equal(view.subtotal, 185000);
});

test("an unknown variant is removed with an issue", () => {
  const view = buildCartView(
    [{ variantId: "does-not-exist", quantity: 1 }],
    catalog,
  );
  assert.deepEqual(view.lines, []);
  assert.deepEqual(view.issues, [
    { kind: "removed", variantId: "does-not-exist" },
  ]);
  assert.equal(view.subtotal, 0);
});

test("ids that match built-in object names are simply 'not found'", () => {
  for (const id of [
    "constructor",
    "__proto__",
    "toString",
    "hasOwnProperty",
    "valueOf",
  ]) {
    const view = buildCartView([{ variantId: id, quantity: 1 }], catalog);
    assert.deepEqual(view.lines, [], id);
    assert.equal(view.issues[0].kind, "removed", id);
    assert.equal(Number.isNaN(view.subtotal), false, id);
  }
});

test("a sold-out variant is removed and named", () => {
  const view = buildCartView([{ variantId: "gone", quantity: 1 }], catalog);
  assert.deepEqual(view.lines, []);
  assert.equal(view.issues[0].kind, "sold_out");
  assert.match(
    (view.issues[0] as { name: string }).name,
    /Grace Hoodie \(Black, XXL\)/,
  );
});

test("asking for more than is available reduces the quantity", () => {
  const view = buildCartView([{ variantId: "low", quantity: 5 }], catalog);
  assert.equal(view.lines[0].quantity, 2);
  assert.deepEqual(view.issues[0], {
    kind: "reduced",
    variantId: "low",
    name: "Grace Hoodie (Black, M)",
    from: 5,
    to: 2,
  });
  assert.equal(view.subtotal, 370000);
});

test("asking for exactly what is available is fine", () => {
  const view = buildCartView([{ variantId: "low", quantity: 2 }], catalog);
  assert.equal(view.lines[0].quantity, 2);
  assert.equal(view.issues.length, 0);
});

test("quantity never exceeds the cart maximum, even with plenty of stock", () => {
  const view = buildCartView([{ variantId: "plenty", quantity: 50 }], catalog);
  assert.equal(view.lines[0].quantity, MAX_LINE_QUANTITY);
});

test("duplicate lines are merged", () => {
  const view = buildCartView(
    [
      { variantId: "a", quantity: 3 },
      { variantId: "a", quantity: 4 },
    ],
    catalog,
  );
  assert.equal(view.lines.length, 1);
  assert.equal(view.lines[0].quantity, 7);
});

test("duplicates are merged BEFORE stock is checked", () => {
  const view = buildCartView(
    [
      { variantId: "low", quantity: 2 },
      { variantId: "low", quantity: 2 },
    ],
    catalog,
  );
  assert.equal(view.lines[0].quantity, 2);
  assert.equal(view.issues[0].kind, "reduced");
});

test("order of lines is kept, and good lines survive bad ones", () => {
  const view = buildCartView(
    [
      { variantId: "b", quantity: 1 },
      { variantId: "nope", quantity: 1 },
      { variantId: "a", quantity: 1 },
      { variantId: "gone", quantity: 1 },
    ],
    catalog,
  );
  assert.deepEqual(
    view.lines.map((l) => l.variantId),
    ["b", "a"],
  );
  assert.equal(view.issues.length, 2);
});

test("an empty cart gives an empty view", () => {
  const view = buildCartView([], catalog);
  assert.deepEqual(view, { lines: [], issues: [], subtotal: 0, itemCount: 0 });
});

test("inputs are not modified", () => {
  const lines: CartLine[] = [{ variantId: "low", quantity: 5 }];
  const before = JSON.stringify(lines);
  buildCartView(lines, catalog);
  assert.equal(JSON.stringify(lines), before);
});

test("totals are whole numbers (no decimals creep in)", () => {
  const view = buildCartView([{ variantId: "a", quantity: 7 }], catalog);
  assert.equal(Number.isInteger(view.subtotal), true);
  assert.equal(view.subtotal, 1295000);
});

// What happens BEFORE buildCartView: the strict door check on the server
test("tampered requests are rejected outright by the strict schema", () => {
  const bad: unknown[] = [
    [{ variantId: "a", quantity: -5 }],
    [{ variantId: "a", quantity: 0 }],
    [{ variantId: "a", quantity: 1.5 }],
    [{ variantId: "a", quantity: 11 }],
    [{ variantId: "a", quantity: "3" }],
    [{ variantId: "a" }],
    [{ quantity: 1 }],
    [{ variantId: "", quantity: 1 }],
    [{ variantId: "x".repeat(41), quantity: 1 }],
    [null],
    "a string",
    42,
    null,
    { variantId: "a", quantity: 1 },
    Array.from({ length: 21 }, (_, i) => ({ variantId: `v${i}`, quantity: 1 })),
  ];
  for (const input of bad) {
    assert.equal(
      cartLinesSchema.safeParse(input).success,
      false,
      JSON.stringify(input)?.slice(0, 60),
    );
  }
});

console.log(`\n${passed} tests passed.`);
