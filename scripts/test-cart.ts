import assert from "node:assert/strict";
import {
  MAX_LINES,
  MAX_LINE_QUANTITY,
  cartLinesSchema,
  cartReducer,
  countItems,
  parseStoredCart,
  type CartLine,
} from "../lib/cart";

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log("  ok  ", name);
}

const empty: CartLine[] = [];

test("add creates a new line", () => {
  const next = cartReducer(empty, { type: "add", variantId: "a", quantity: 1 });
  assert.deepEqual(next, [{ variantId: "a", quantity: 1 }]);
});
test("add to an existing line increases the quantity", () => {
  const one = cartReducer(empty, { type: "add", variantId: "a", quantity: 1 });
  const two = cartReducer(one, { type: "add", variantId: "a", quantity: 2 });
  assert.deepEqual(two, [{ variantId: "a", quantity: 3 }]);
});
test("quantity is capped at the maximum", () => {
  let c = cartReducer(empty, { type: "add", variantId: "a", quantity: 8 });
  c = cartReducer(c, { type: "add", variantId: "a", quantity: 8 });
  assert.equal(c[0].quantity, MAX_LINE_QUANTITY);
});
test("adding past the cap changes nothing (same array back)", () => {
  const full = cartReducer(empty, {
    type: "add",
    variantId: "a",
    quantity: MAX_LINE_QUANTITY,
  });
  assert.equal(
    cartReducer(full, { type: "add", variantId: "a", quantity: 1 }),
    full,
  );
});
test("a 21st different line is refused", () => {
  let c = empty;
  for (let i = 0; i < MAX_LINES; i++)
    c = cartReducer(c, { type: "add", variantId: `v${i}`, quantity: 1 });
  assert.equal(c.length, MAX_LINES);
  assert.equal(
    cartReducer(c, { type: "add", variantId: "extra", quantity: 1 }),
    c,
  );
});
test("bad quantities are ignored", () => {
  for (const q of [0, -1, 1.5, NaN]) {
    assert.equal(
      cartReducer(empty, { type: "add", variantId: "a", quantity: q }),
      empty,
    );
  }
});
test("setQuantity changes, caps, and removes at zero", () => {
  const c = cartReducer(empty, { type: "add", variantId: "a", quantity: 2 });
  assert.equal(
    cartReducer(c, { type: "setQuantity", variantId: "a", quantity: 5 })[0]
      .quantity,
    5,
  );
  assert.equal(
    cartReducer(c, { type: "setQuantity", variantId: "a", quantity: 99 })[0]
      .quantity,
    MAX_LINE_QUANTITY,
  );
  assert.deepEqual(
    cartReducer(c, { type: "setQuantity", variantId: "a", quantity: 0 }),
    [],
  );
});
test("setQuantity on a missing line changes nothing", () => {
  assert.equal(
    cartReducer(empty, { type: "setQuantity", variantId: "zzz", quantity: 3 }),
    empty,
  );
});
test("remove and clear", () => {
  let c = cartReducer(empty, { type: "add", variantId: "a", quantity: 1 });
  c = cartReducer(c, { type: "add", variantId: "b", quantity: 1 });
  assert.deepEqual(cartReducer(c, { type: "remove", variantId: "a" }), [
    { variantId: "b", quantity: 1 },
  ]);
  assert.equal(cartReducer(c, { type: "remove", variantId: "nope" }), c);
  assert.deepEqual(cartReducer(c, { type: "clear" }), []);
  assert.equal(cartReducer(empty, { type: "clear" }), empty);
});
test("the reducer never changes the array it was given", () => {
  const c = cartReducer(empty, { type: "add", variantId: "a", quantity: 1 });
  const copy = JSON.stringify(c);
  cartReducer(c, { type: "add", variantId: "a", quantity: 1 });
  cartReducer(c, { type: "remove", variantId: "a" });
  assert.equal(JSON.stringify(c), copy);
});
test("countItems adds up quantities", () => {
  assert.equal(
    countItems([
      { variantId: "a", quantity: 2 },
      { variantId: "b", quantity: 3 },
    ]),
    5,
  );
});

// Loading saved data
test("parse: empty, null, broken, or wrong-shaped saved data gives an empty cart", () => {
  assert.deepEqual(parseStoredCart(null), []);
  assert.deepEqual(parseStoredCart(""), []);
  assert.deepEqual(parseStoredCart("not json"), []);
  assert.deepEqual(parseStoredCart('{"a":1}'), []);
  assert.deepEqual(parseStoredCart("42"), []);
});
test("parse: valid data loads", () => {
  assert.deepEqual(parseStoredCart('[{"variantId":"a","quantity":2}]'), [
    { variantId: "a", quantity: 2 },
  ]);
});
test("parse: bad entries are dropped, good ones kept", () => {
  const raw = JSON.stringify([
    { variantId: "good", quantity: 1 },
    { variantId: "", quantity: 1 },
    { variantId: "neg", quantity: -3 },
    { variantId: "huge", quantity: 999 },
    { variantId: "frac", quantity: 1.5 },
    { variantId: "str", quantity: "2" },
    "junk",
    null,
  ]);
  assert.deepEqual(parseStoredCart(raw), [{ variantId: "good", quantity: 1 }]);
});
test("parse: duplicate lines are merged and capped", () => {
  const raw = JSON.stringify([
    { variantId: "a", quantity: 4 },
    { variantId: "a", quantity: 9 },
  ]);
  assert.deepEqual(parseStoredCart(raw), [
    { variantId: "a", quantity: MAX_LINE_QUANTITY },
  ]);
});
test("parse: more than the allowed number of lines is trimmed", () => {
  const many = Array.from({ length: 30 }, (_, i) => ({
    variantId: `v${i}`,
    quantity: 1,
  }));
  assert.equal(parseStoredCart(JSON.stringify(many)).length, MAX_LINES);
});

// The strict server-side schema
test("strict schema accepts a good cart and rejects bad ones", () => {
  assert.equal(
    cartLinesSchema.safeParse([{ variantId: "a", quantity: 1 }]).success,
    true,
  );
  assert.equal(
    cartLinesSchema.safeParse([{ variantId: "a", quantity: 0 }]).success,
    false,
  );
  assert.equal(
    cartLinesSchema.safeParse([{ variantId: "a", quantity: 11 }]).success,
    false,
  );
  assert.equal(cartLinesSchema.safeParse("hello").success, false);
  const tooMany = Array.from({ length: MAX_LINES + 1 }, (_, i) => ({
    variantId: `v${i}`,
    quantity: 1,
  }));
  assert.equal(cartLinesSchema.safeParse(tooMany).success, false);
});

console.log(`\n${passed} tests passed.`);
