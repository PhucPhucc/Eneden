"use client";

import { useCartStore } from "@/store/cartStore";

import { CartButton } from "./CartButton";
import { CartDrawer } from "./CartDrawer";

/** The floating basket button and its drawer, shared by every shop page. */
export function CartDock() {
  const isOpen = useCartStore((state) => state.isOpen);
  const setOpen = useCartStore((state) => state.setOpen);

  return (
    <>
      <CartButton open={isOpen} onClick={() => setOpen(true)} />
      <CartDrawer open={isOpen} onOpenChange={setOpen} />
    </>
  );
}
