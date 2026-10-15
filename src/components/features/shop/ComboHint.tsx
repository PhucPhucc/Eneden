"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { Eyebrow, STICKY_NOTE, Tape } from "@/components/ui/journal";
import { localizeBundleName } from "@/lib/bundles";
import { formatPrice, localizeProduct } from "@/lib/products";
import { cn } from "@/lib/utils";
import type { Bundle } from "@/types/bundle";
import type { Product } from "@/types/product";

/**
 * Sticky note advertising the combos a product takes part in (or every
 * combo, on the shop page). Hidden when nothing applies.
 */
export function ComboHint({
  bundles,
  products,
  forProduct,
  className,
}: {
  bundles: readonly Bundle[];
  products: readonly Product[];
  /** Only combos containing this product; the note links to the others. */
  forProduct?: string;
  className?: string;
}) {
  const t = useTranslations("shop.combo");
  const locale = useLocale();

  const notes = bundles.flatMap((bundle) => {
    if (forProduct && !bundle.productSlugs.includes(forProduct)) return [];
    const members = bundle.productSlugs.map((slug) =>
      products.find((product) => product.slug === slug),
    );
    if (members.some((product) => !product)) return [];
    const list = members as Product[];
    const regular = list.reduce((sum, product) => sum + product.price, 0);
    if (regular <= bundle.price) return [];
    return [{ bundle, list, saving: regular - bundle.price }];
  });
  if (!notes.length) return null;

  return (
    <div className={cn("space-y-4", className)}>
      {notes.map(({ bundle, list, saving }) => {
        const names = list.map(
          (product) => localizeProduct(product, locale).name,
        );
        const products = names.reduce((acc, name) =>
          t("pair", { a: acc, b: name }),
        );
        return (
          <div
            key={bundle.slug}
            className={cn(STICKY_NOTE, "-rotate-1 text-sm leading-relaxed")}
          >
            <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-2 bg-paper-card/70" />
            <Eyebrow tone="stamp" className="flex items-center gap-1.5">
              <Sparkles className="size-3.5" aria-hidden />
              {localizeBundleName(bundle, locale)}
            </Eyebrow>
            <span className="mt-1 block">
              {t(bundle.sameVariant ? "hint" : "hintAny", {
                products,
                price: formatPrice(bundle.price, locale),
                saving: formatPrice(saving, locale),
              })}
            </span>
            {forProduct ? (
              <span className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                {list
                  .filter((product) => product.slug !== forProduct)
                  .map((product) => (
                    <Link
                      key={product.slug}
                      href={`/${locale}/shop/${product.slug}`}
                      className="font-cute font-bold text-primary underline-offset-2 hover:underline"
                    >
                      {localizeProduct(product, locale).name}
                    </Link>
                  ))}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
