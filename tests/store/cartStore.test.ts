import assert from "node:assert/strict";
import test from "node:test";

import { MAX_QUANTITY } from "@/lib/cart";
import {
  CART_STORE_VERSION,
  migrateCartStore,
  selectCartCount,
  useCartStore,
} from "@/store/cartStore";

test.beforeEach(() => {
  useCartStore.setState({ items: [], isOpen: false });
});

test("adding the same line twice merges it and the count follows", () => {
  const store = useCartStore.getState();
  store.add({ productSlug: "keychain", variantId: "seu", quantity: 1 });
  store.add({ productSlug: "keychain", variantId: "seu", quantity: 2 });
  store.add({ productSlug: "flashcard", quantity: 1 });

  assert.deepEqual(useCartStore.getState().items, [
    { productSlug: "keychain", variantId: "seu", quantity: 3 },
    { productSlug: "flashcard", quantity: 1 },
  ]);
  assert.equal(selectCartCount(useCartStore.getState()), 4);
});

test("quantities are capped, lines can be removed and the cart cleared", () => {
  const store = useCartStore.getState();
  store.add({ productSlug: "flashcard", quantity: 1 });
  store.setQuantity("flashcard::", MAX_QUANTITY + 10);
  assert.equal(useCartStore.getState().items[0].quantity, MAX_QUANTITY);

  store.setQuantity("flashcard::", 0);
  assert.deepEqual(useCartStore.getState().items, []);

  store.add({ productSlug: "flashcard", quantity: 1 });
  store.add({ productSlug: "keychain", quantity: 1 });
  store.remove("flashcard::");
  assert.deepEqual(useCartStore.getState().items, [
    { productSlug: "keychain", quantity: 1 },
  ]);

  store.clear();
  assert.deepEqual(useCartStore.getState().items, []);
});

test("the drawer flag is plain UI state", () => {
  useCartStore.getState().setOpen(true);
  assert.equal(useCartStore.getState().isOpen, true);
});

test("older stored carts are discarded on migration", () => {
  assert.equal(CART_STORE_VERSION, 1);
  assert.deepEqual(migrateCartStore(), { items: [] });
});
