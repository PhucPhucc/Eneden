import assert from "node:assert/strict";
import test from "node:test";

import type { SavedOrder } from "@/lib/order-history";
import {
  migrateOrderStore,
  ORDER_STORE_VERSION,
  useOrderStore,
} from "@/store/orderStore";

const order = (code: string, submittedAt: string): SavedOrder => ({
  code,
  submittedAt,
  locale: "vi",
  lines: [
    {
      productSlug: "bo-flashcard",
      nameVi: "Bộ flashcard",
      image: "https://res.cloudinary.com/eneden/image/upload/v1/a.jpg",
      quantity: 1,
      unitPrice: 120000,
      lineTotal: 120000,
    },
  ],
  count: 1,
  subtotal: 120000,
  discounts: [],
  total: 120000,
  contact: {
    name: "A",
    phone: "0901234567",
    email: "",
    address: "x",
    note: "",
  },
});

test.beforeEach(() => {
  useOrderStore.setState({ orders: [], contact: null, remember: true });
});

test("orders are kept newest first", () => {
  const store = useOrderStore.getState();
  store.addOrder(order("EN-261013-AAAA", "2026-10-13T00:00:00.000Z"));
  store.addOrder(order("EN-261014-BBBB", "2026-10-14T00:00:00.000Z"));
  assert.deepEqual(
    useOrderStore.getState().orders.map((entry) => entry.code),
    ["EN-261014-BBBB", "EN-261013-AAAA"],
  );
  store.clearOrders();
  assert.deepEqual(useOrderStore.getState().orders, []);
});

test("contact details can be remembered and forgotten", () => {
  const store = useOrderStore.getState();
  store.setContact({ name: "A", phone: "1", email: "", address: "x" });
  assert.equal(useOrderStore.getState().contact?.name, "A");
  store.setRemember(false);
  store.setContact(null);
  assert.equal(useOrderStore.getState().contact, null);
  assert.equal(useOrderStore.getState().remember, false);
});

test("older stored data is discarded on migration", () => {
  assert.equal(ORDER_STORE_VERSION, 1);
  assert.deepEqual(migrateOrderStore(), {
    orders: [],
    contact: null,
    remember: true,
  });
});
