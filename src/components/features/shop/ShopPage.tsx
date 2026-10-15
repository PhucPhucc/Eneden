"use client";

import { ArrowLeft, ReceiptText, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { JournalSiteShell } from "@/components/features/landing/journal-site-shell";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  Eyebrow,
  Handwritten,
  IconBadge,
  JournalHeading,
  STAMP_SPRING,
  stickerButton,
  STICKY_NOTE,
  Tape,
} from "@/components/ui/journal";
import { useBundles, useProducts } from "@/lib/shop-queries";
import { cn } from "@/lib/utils";
import { useOrderStore, useOrderStoreHydrated } from "@/store/orderStore";

import { ComboHint } from "./ComboHint";
import { ProductTile } from "./ProductTile";

export function ShopPage() {
  const t = useTranslations("shop");
  const locale = useLocale();
  const { data, error, isLoading, refetch } = useProducts();
  const products = data ?? [];
  const { data: bundles } = useBundles();
  const to = useTranslations("shop.orders");
  const ordersHydrated = useOrderStoreHydrated();
  const hasOrders = useOrderStore((state) => state.orders.length > 0);

  return (
    <JournalSiteShell className="px-4 pb-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/${locale}`}
            className={stickerButton({ size: "sm", raised: false })}
          >
            <ArrowLeft className="size-4" aria-hidden />
            {t("back")}
          </Link>
          {ordersHydrated && hasOrders ? (
            <Link
              href={`/${locale}/shop/orders`}
              className={stickerButton({ size: "sm", tone: "accent" })}
            >
              <ReceiptText className="size-4" aria-hidden />
              {to("link")}
            </Link>
          ) : null}
        </div>

        <header className="mb-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex items-start gap-4">
            <IconBadge
              icon={ShoppingBag}
              tilt
              shadow="sm"
              className="mt-2 hidden sm:flex"
            />
            <div className="max-w-3xl">
              <Eyebrow tone="primary">{t("eyebrow")}</Eyebrow>
              <JournalHeading level={1} size="hero" className="mt-2">
                {t("title")}
              </JournalHeading>
              <Handwritten size="lg" tone="muted" className="mt-4">
                {t("intro")}
              </Handwritten>
            </div>
          </div>
          {products.length ? (
            <motion.p
              initial={{ opacity: 0, scale: 0.6, rotate: 0 }}
              animate={{ opacity: 1, scale: 1, rotate: 3 }}
              transition={STAMP_SPRING}
              className={cn(STICKY_NOTE, "w-fit max-w-60 shrink-0")}
            >
              <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-2 bg-paper-card/70" />
              <span className="block font-display text-4xl font-bold">
                {t("count", { count: products.length })}
              </span>
              <span className="mt-1 block font-cute text-sm text-ink/80">
                {t("note")}
              </span>
            </motion.p>
          ) : null}
        </header>

        {bundles?.length && products.length ? (
          <ComboHint
            bundles={bundles}
            products={products}
            className="mb-10 max-w-2xl"
          />
        ) : null}

        {isLoading || error || !products.length ? (
          <CatalogFeedback
            variant="journal"
            loading={isLoading}
            error={error}
            onRetry={() => void refetch()}
          />
        ) : (
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <ProductTile key={product.slug} product={product} index={index} />
            ))}
          </ul>
        )}
      </div>
    </JournalSiteShell>
  );
}
