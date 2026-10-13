"use client";

import { ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";

import { stickerIconButton } from "@/components/ui/journal";
import { cn } from "@/lib/utils";
import {
  selectCartCount,
  useCartHydrated,
  useCartStore,
} from "@/store/cartStore";

/** Floating basket sticker; the count only shows once the stored cart loaded. */
export function CartButton({
  open,
  onClick,
}: {
  open: boolean;
  onClick: () => void;
}) {
  const t = useTranslations("shop.cart");
  const hydrated = useCartHydrated();
  const count = useCartStore(selectCartCount);
  const shown = hydrated ? count : 0;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-label={t("open", { count: shown })}
      className={cn(
        stickerIconButton({ tone: "accent" }),
        "light fixed right-3 bottom-3 z-40 size-14 sm:right-5 sm:bottom-5 sm:size-16",
      )}
    >
      <ShoppingBag className="size-6" aria-hidden />
      {shown > 0 ? (
        <span
          aria-hidden
          className="absolute -top-1.5 -right-1.5 flex min-w-6 items-center justify-center rounded-full border-2 border-ink bg-stamp px-1 font-cute text-xs font-bold text-paper-card"
        >
          {shown}
        </span>
      ) : null}
    </button>
  );
}
