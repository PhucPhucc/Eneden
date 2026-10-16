"use client";

import { ArrowUpRight, Gift } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import Image from "@/components/ui/image";
import {
  Chip,
  InkStamp,
  JournalHeading,
  paperCard,
  polaroid,
  POLAROID_WINDOW,
  revealUp,
  Tape,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";
import { localizeProduct } from "@/lib/products";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

import { Price } from "./Price";

export function ProductTile({
  product,
  index,
}: {
  product: Product;
  index: number;
}) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const copy = localizeProduct(product, locale);
  const variantCount = product.variants?.length ?? 0;

  return (
    <motion.li {...revealUp({ index })} className={tiltAt(index)}>
      <Link
        href={`/${locale}/shop/${product.slug}`}
        className={cn(
          paperCard({ radius: "2xl", shadow: "md" }),
          "group flex h-full flex-col p-3 pb-4 transition-transform hover:-translate-y-1.5 hover:rotate-0 focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-none",
        )}
      >
        <Tape
          size="sm"
          className={cn(
            "-top-3 left-1/2 z-10 -translate-x-1/2",
            tiltAt(index + 1, TILTS.scattered),
          )}
        />
        <span className={cn(polaroid({ size: "sm" }), "block")}>
          <span className={cn(POLAROID_WINDOW, "aspect-square")}>
            <Image
              src={product.images[0]}
              alt={copy.name}
              fill
              sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw"
              className={cn(
                "object-cover transition-transform duration-500 motion-safe:group-hover:scale-105",
                !product.inStock && "opacity-60 grayscale",
              )}
            />
            {!product.inStock ? (
              <span className="absolute inset-0 flex items-center justify-center">
                <InkStamp
                  size="lg"
                  tone="border-stamp text-stamp"
                  className="-rotate-12 bg-paper-card/90 font-display text-xl font-bold"
                >
                  {t("outOfStock")}
                </InkStamp>
              </span>
            ) : null}
          </span>
        </span>
        <span className="flex flex-1 flex-col px-1 pt-4">
          <JournalHeading
            level={2}
            size="small"
            lang={copy.language}
            className="line-clamp-2 min-h-[2.5rem]"
          >
            {copy.name}
          </JournalHeading>
          <span
            lang={copy.language}
            className="mt-2 line-clamp-2 min-h-[2.75rem] font-cute text-base leading-snug text-ink/80"
          >
            {copy.tagline}
          </span>
          <span className="mt-auto flex items-end justify-between gap-3 pt-4">
            <Price
              amount={product.price}
              compareAt={product.compareAtPrice}
              size="md"
              stacked
            />
            {variantCount > 1 ? (
              <Chip variant="dashed" className="shrink-0 font-cute text-xs">
                {t("variantsCount", { count: variantCount })}
              </Chip>
            ) : null}
          </span>
          <span className="inline-flex items-center gap-1.5 pt-4 font-cute text-base font-bold text-primary">
            <Gift
              className="size-4 motion-safe:group-hover:animate-wiggle motion-reduce:animate-none"
              aria-hidden
            />
            {t("view")}
            <ArrowUpRight
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </span>
        </span>
      </Link>
    </motion.li>
  );
}
