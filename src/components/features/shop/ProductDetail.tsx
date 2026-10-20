"use client";

import { ArrowLeft, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { JournalMarkdown } from "@/components/features/details/sections/JournalChrome";
import { JournalSiteShell } from "@/components/features/landing/journal-site-shell";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import Image from "@/components/ui/image";
import {
  chip,
  Eyebrow,
  Handwritten,
  JournalHeading,
  PaperCard,
  Polaroid,
  polaroid,
  POLAROID_WINDOW,
  StickerButton,
  stickerButton,
  STICKY_NOTE,
  Tape,
  TapeCorners,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";
import { trackFeature } from "@/lib/analytics-client";
import {
  localizeProduct,
  localizeVariantName,
  productVariant,
  variantCompareAtPrice,
  variantImage,
  variantPrice,
} from "@/lib/products";
import { useBundles, useProduct, useProducts } from "@/lib/shop-queries";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import type { Product } from "@/types/product";

import { ComboHint } from "./ComboHint";
import { Price } from "./Price";
import { QuantityStepper } from "./QuantityStepper";

function ProductSheet({ product }: { product: Product }) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const copy = localizeProduct(product, locale);
  const variants = product.variants ?? [];
  const [variantId, setVariantId] = useState<string | undefined>(
    variants[0]?.id,
  );
  // A thumbnail the visitor picked; otherwise the variant's own photo.
  const [pickedImage, setPickedImage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const add = useCartStore((state) => state.add);
  const setOpen = useCartStore((state) => state.setOpen);

  const variant = productVariant(product, variantId);
  const mainImage = pickedImage ?? variantImage(product, variant);
  const gallery = Array.from(
    new Set([
      ...product.images,
      ...variants.flatMap((entry) => (entry.image ? [entry.image] : [])),
    ]),
  );
  const { data: bundles } = useBundles();
  const { data: catalog } = useProducts();
  const unitPrice = variantPrice(product, variant);
  const originalPrice = variantCompareAtPrice(product, variant);
  const variantName = variant ? localizeVariantName(variant, locale) : "";
  const alt = variantName ? `${copy.name} · ${variantName}` : copy.name;

  const chooseVariant = (id: string) => {
    setVariantId(id);
    setPickedImage(null);
  };

  const addToCart = () => {
    add({ productSlug: product.slug, variantId, quantity });
    trackFeature("shop", "cartAdd", product.slug);
    setOpen(true);
  };

  return (
    <article className="grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-12">
      <div>
        <Polaroid
          size="md"
          aspect="aspect-square"
          className="-rotate-1"
          pins={<TapeCorners />}
          caption={<span lang={copy.language}>{alt}</span>}
        >
          <Image
            key={mainImage}
            src={mainImage}
            alt={alt}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className={cn(
              "object-cover",
              !product.inStock && "opacity-60 grayscale",
            )}
          />
        </Polaroid>
        {gallery.length > 1 ? (
          <ul className="mt-6 flex flex-wrap gap-3">
            {gallery.map((image, index) => {
              const active = image === mainImage;
              return (
                <li key={image}>
                  <button
                    type="button"
                    aria-pressed={active}
                    aria-label={t("photoLabel", {
                      index: index + 1,
                      total: gallery.length,
                    })}
                    onClick={() => setPickedImage(image)}
                    className={cn(
                      polaroid({ size: "sm" }),
                      "block w-20 p-1.5 pb-1.5 transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      tiltAt(index, TILTS.scattered),
                      active && "rotate-0 ring-2 ring-primary",
                    )}
                  >
                    <span className={cn(POLAROID_WINDOW, "aspect-square")}>
                      <Image
                        src={image}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      <div>
        <Eyebrow tone="primary">{t("eyebrow")}</Eyebrow>
        <JournalHeading
          level={1}
          size="hero"
          lang={copy.language}
          className="mt-2 text-4xl md:text-5xl"
        >
          {copy.name}
        </JournalHeading>
        <Handwritten
          size="lg"
          tone="muted"
          lang={copy.language}
          className="mt-4"
        >
          {copy.tagline}
        </Handwritten>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Price amount={unitPrice} compareAt={originalPrice} size="lg" />
          {!product.inStock ? (
            <span
              className={cn(
                chip({ variant: "solid" }),
                "bg-stamp text-paper-card",
              )}
            >
              {t("outOfStock")}
            </span>
          ) : null}
        </div>

        {variants.length ? (
          <div className="mt-8">
            <p
              id={`variants-${product.slug}`}
              className="font-cute text-sm font-bold text-ink/80"
            >
              {copy.variantLabel || t("chooseVariant")}
            </p>
            <div
              role="group"
              aria-labelledby={`variants-${product.slug}`}
              className="mt-3 flex flex-wrap gap-2"
            >
              {variants.map((entry) => {
                const active = entry.id === variantId;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => chooseVariant(entry.id)}
                    className={cn(
                      chip({ variant: "toggle", selected: active }),
                      "font-cute text-sm transition-transform hover:-translate-y-0.5",
                      active && "-rotate-2",
                    )}
                  >
                    {localizeVariantName(entry, locale)}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <QuantityStepper value={quantity} onChange={setQuantity} />
          <StickerButton
            type="button"
            tone="primary"
            size="lg"
            disabled={!product.inStock}
            onClick={addToCart}
          >
            <ShoppingBag className="size-4" aria-hidden />
            {t("addToCart")}
          </StickerButton>
        </div>

        {bundles?.length && catalog ? (
          <ComboHint
            bundles={bundles}
            products={catalog}
            forProduct={product.slug}
            className="mt-8"
          />
        ) : null}

        {copy.fallback ? (
          <p className={cn(STICKY_NOTE, "mt-8 -rotate-1 text-sm")}>
            <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3 bg-paper-card/70" />
            {t("fallback")}
          </p>
        ) : null}

        <PaperCard
          variant="dashed"
          shadow="none"
          radius="2xl"
          className="mt-10 p-5 sm:p-6"
        >
          <JournalHeading level={2} size="small">
            {t("descriptionTitle")}
          </JournalHeading>
          <JournalMarkdown
            text={copy.description}
            className="mt-3"
            paragraphClassName="text-ink/80"
          />
        </PaperCard>
      </div>
    </article>
  );
}

export function ProductDetail({ slug }: { slug: string }) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const { data, error, isPending, refetch } = useProduct(slug);

  return (
    <JournalSiteShell className="px-4 pb-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/${locale}/shop`}
          className={cn(stickerButton({ size: "sm", raised: false }), "mb-10")}
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("backToShop")}
        </Link>
        {isPending || error || !data ? (
          <CatalogFeedback
            variant="journal"
            loading={isPending}
            error={error}
            onRetry={() => void refetch()}
          />
        ) : (
          <ProductSheet key={data.slug} product={data} />
        )}
      </div>
    </JournalSiteShell>
  );
}
