"use client";

import { CheckCircle2, ShoppingBag, Trash2, XIcon } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import Image from "@/components/ui/image";
import {
  Chip,
  DASHED_RULE,
  Handwritten,
  IconBadge,
  JOURNAL_OVERLAY,
  journalHeading,
  PaperCard,
  paperCard,
  polaroid,
  POLAROID_WINDOW,
  StickerButton,
  stickerButton,
  stickerIconButton,
  STICKY_NOTE,
} from "@/components/ui/journal";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { type CartLine, cartSummary } from "@/lib/cart";
import {
  localizeProduct,
  localizeVariantName,
  variantImage,
} from "@/lib/products";
import { useBundles, useProducts } from "@/lib/shop-queries";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useOrderStore, useOrderStoreHydrated } from "@/store/orderStore";

import { OrderTotals } from "./OrderTotals";
import { PreorderForm } from "./PreorderForm";
import { Price } from "./Price";
import { QuantityStepper } from "./QuantityStepper";

type Stage = "cart" | "form" | "done";

function CartRow({ line }: { line: CartLine }) {
  const t = useTranslations("shop.cart");
  const locale = useLocale();
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const copy = localizeProduct(line.product, locale);
  const variantName = line.variant
    ? localizeVariantName(line.variant, locale)
    : "";

  return (
    <li className={cn("flex gap-3 border-b-2 py-4", DASHED_RULE)}>
      <Link
        href={`/${locale}/shop/${line.product.slug}`}
        className={cn(
          polaroid({ size: "sm" }),
          "block w-20 shrink-0 -rotate-2 p-1.5 pb-1.5",
        )}
      >
        <span className={cn(POLAROID_WINDOW, "aspect-square")}>
          <Image
            src={variantImage(line.product, line.variant)}
            alt=""
            fill
            sizes="80px"
            className="object-cover"
          />
        </span>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p
              lang={copy.language}
              className="truncate font-display text-lg leading-tight font-bold text-ink"
            >
              {copy.name}
            </p>
            {variantName ? (
              <p className="truncate font-cute text-sm text-ink/70">
                {variantName}
              </p>
            ) : null}
            {!line.available ? (
              <Chip
                variant="solid"
                className="mt-1 bg-stamp text-xs text-paper-card"
              >
                {t("unavailable")}
              </Chip>
            ) : null}
          </div>
          <button
            type="button"
            aria-label={t("remove", { name: copy.name })}
            onClick={() => remove(line.key)}
            className={cn(
              stickerIconButton({ size: "sm", raised: false }),
              "hover:rotate-0",
            )}
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <QuantityStepper
            size="sm"
            allowZero
            value={line.quantity}
            onChange={(next) => setQuantity(line.key, next)}
          />
          <Price amount={line.lineTotal} size="sm" />
        </div>
      </div>
    </li>
  );
}

export function CartDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("shop.cart");
  const tp = useTranslations("shop.preorder");
  const to = useTranslations("shop.orders");
  const locale = useLocale();
  const items = useCartStore((state) => state.items);
  const clear = useCartStore((state) => state.clear);
  const { data, error, isLoading, refetch } = useProducts();
  const { data: bundles } = useBundles();
  const summary = cartSummary(items, data ?? [], bundles ?? []);
  const showCatalogState = items.length > 0 && (isLoading || error);
  const ordersHydrated = useOrderStoreHydrated();
  const hasOrders = useOrderStore((state) => state.orders.length > 0);
  const [requestedStage, setStage] = useState<Stage>("cart");
  const [orderCode, setOrderCode] = useState("");
  const canPreorder =
    summary.lines.length > 0 && summary.lines.every((line) => line.available);
  // The form only makes sense over a non-empty, orderable cart.
  const stage: Stage =
    requestedStage === "form" && !canPreorder ? "cart" : requestedStage;

  const handleOpenChange = (next: boolean) => {
    if (!next && stage === "done") setStage("cart");
    onOpenChange(next);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        overlayClassName={JOURNAL_OVERLAY}
        className={cn(
          paperCard({ radius: "xl", shadow: "none" }),
          "light fixed inset-y-0 right-0 flex h-full w-full flex-col gap-0 rounded-none border-y-0 border-r-0 border-l-2 border-ink bg-paper p-0 text-ink shadow-none data-[side=right]:w-full data-[side=right]:sm:max-w-md",
        )}
      >
        <div
          className={cn(
            "flex items-start justify-between gap-4 border-b-2 px-5 py-4",
            DASHED_RULE,
          )}
        >
          <div className="flex items-center gap-3">
            <IconBadge
              icon={ShoppingBag}
              size="sm"
              tilt
              className="rounded-xl"
            />
            <div>
              <SheetTitle className={journalHeading({ size: "card" })}>
                {t("title")}
              </SheetTitle>
              <SheetDescription className="text-sm text-ink/70">
                {t("hint")}
              </SheetDescription>
            </div>
          </div>
          <SheetClose
            aria-label={t("close")}
            className={stickerIconButton({ size: "sm", raised: false })}
          >
            <XIcon className="size-4" aria-hidden />
          </SheetClose>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          {stage === "done" ? (
            <PaperCard
              variant="dashed"
              shadow="none"
              radius="2xl"
              className="my-8 flex flex-col items-center px-6 py-10 text-center"
            >
              <CheckCircle2 className="size-10 text-primary" aria-hidden />
              <Handwritten size="lg" className="mt-3">
                {tp("done.title")}
              </Handwritten>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">
                {tp("done.body", { code: orderCode })}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <SheetClose asChild>
                  <Link
                    href={`/${locale}/shop/orders`}
                    className={stickerButton({ tone: "primary" })}
                  >
                    {tp("done.viewOrders")}
                  </Link>
                </SheetClose>
                <SheetClose className={stickerButton({ raised: false })}>
                  {tp("done.close")}
                </SheetClose>
              </div>
            </PaperCard>
          ) : stage === "form" ? (
            <PreorderForm
              summary={summary}
              onBack={() => setStage("cart")}
              onSuccess={(code) => {
                setOrderCode(code);
                setStage("done");
              }}
            />
          ) : showCatalogState ? (
            <CatalogFeedback
              variant="journal"
              loading={isLoading}
              error={error}
              onRetry={() => void refetch()}
            />
          ) : summary.lines.length === 0 ? (
            <PaperCard
              variant="dashed"
              shadow="none"
              radius="2xl"
              className="my-8 flex flex-col items-center px-6 py-12 text-center"
            >
              <Handwritten size="lg" tone="muted">
                {t("empty")}
              </Handwritten>
              <SheetClose asChild>
                <Link
                  href={`/${locale}/shop`}
                  className={cn(stickerButton({ tone: "primary" }), "mt-6")}
                >
                  {t("continue")}
                </Link>
              </SheetClose>
            </PaperCard>
          ) : (
            <ul>
              {summary.lines.map((line) => (
                <CartRow key={line.key} line={line} />
              ))}
            </ul>
          )}
          {summary.dropped > 0 && data ? (
            <p className={cn(STICKY_NOTE, "my-6 -rotate-1 text-sm")}>
              {t("dropped", { count: summary.dropped })}
            </p>
          ) : null}
        </div>

        {stage === "cart" && summary.lines.length > 0 ? (
          <div className={cn("border-t-2 px-5 py-4", DASHED_RULE)}>
            <OrderTotals
              subtotal={summary.subtotal}
              total={summary.total}
              discounts={summary.discounts.map((entry) => ({
                key: `${entry.bundle.slug}::${entry.variantId ?? ""}`,
                nameVi: entry.bundle.nameVi,
                nameEn: entry.bundle.nameEn,
                variantNameVi: entry.variantNameVi,
                variantNameEn: entry.variantNameEn,
                count: entry.count,
                saving: entry.saving,
              }))}
            />
            <StickerButton
              type="button"
              tone="primary"
              shape="block"
              disabled={!canPreorder}
              onClick={() => setStage("form")}
              className="mt-4 justify-center"
            >
              {t("checkout")}
            </StickerButton>
            <p className="mt-2 text-xs leading-relaxed text-ink/70">
              {canPreorder ? t("checkoutHint") : t("unavailableHint")}
            </p>
            <button
              type="button"
              onClick={clear}
              className={cn(
                stickerButton({ size: "sm", raised: false }),
                "mt-3 w-full justify-center",
              )}
            >
              {t("clear")}
            </button>
            {ordersHydrated && hasOrders ? (
              <SheetClose asChild>
                <Link
                  href={`/${locale}/shop/orders`}
                  className="mt-3 block text-center font-cute text-sm font-bold text-primary underline-offset-2 hover:underline"
                >
                  {to("link")}
                </Link>
              </SheetClose>
            ) : null}
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
