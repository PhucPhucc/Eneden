"use client";

import { useLocale, useTranslations } from "next-intl";

import { chip } from "@/components/ui/journal";
import { discountPercent, formatPrice } from "@/lib/products";
import { cn } from "@/lib/utils";

const SIZE = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-3xl md:text-4xl",
} as const;

const ORIGINAL_SIZE = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-lg md:text-xl",
} as const;

/**
 * A VND amount in the journal's display face. With `compareAt` above
 * `amount`, the original price is struck through and a "-10%" sticker shows.
 * `stacked` keeps the original line above the sale price and reserves that
 * line even without a discount, so cards in a grid line up.
 */
export function Price({
  amount,
  compareAt,
  size = "md",
  stacked = false,
  className,
}: {
  amount: number;
  compareAt?: number;
  size?: keyof typeof SIZE;
  stacked?: boolean;
  className?: string;
}) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const percent = discountPercent(amount, compareAt);
  const discounted = percent > 0 && compareAt != null;

  if (stacked)
    return (
      <span className={cn("flex flex-col items-start gap-1", className)}>
        <span
          className={cn("flex min-h-6 items-center gap-2", ORIGINAL_SIZE[size])}
        >
          {discounted ? (
            <>
              <s
                aria-label={t("originalPrice")}
                className="font-display text-ink/60 line-through decoration-stamp decoration-2 tabular-nums"
              >
                {formatPrice(compareAt, locale)}
              </s>
              <span
                className={cn(
                  chip({ variant: "solid" }),
                  "-rotate-3 border-2 border-ink bg-tape px-2 py-0 text-xs",
                )}
              >
                {t("discount", { percent })}
              </span>
            </>
          ) : null}
        </span>
        <span
          aria-label={discounted ? t("salePrice") : undefined}
          className={cn(
            "font-display font-bold tabular-nums",
            discounted ? "text-stamp" : "text-ink",
            SIZE[size],
          )}
        >
          {formatPrice(amount, locale)}
        </span>
      </span>
    );

  if (!discounted)
    return (
      <span
        className={cn(
          "font-display font-bold text-ink tabular-nums",
          SIZE[size],
          className,
        )}
      >
        {formatPrice(amount, locale)}
      </span>
    );

  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5",
        className,
      )}
    >
      <s
        aria-label={t("originalPrice")}
        className={cn(
          "font-display text-ink/60 line-through decoration-stamp decoration-2 tabular-nums",
          ORIGINAL_SIZE[size],
        )}
      >
        {formatPrice(compareAt, locale)}
      </s>
      <span
        aria-label={t("salePrice")}
        className={cn(
          "font-display font-bold text-stamp tabular-nums",
          SIZE[size],
        )}
      >
        {formatPrice(amount, locale)}
      </span>
      <span
        className={cn(
          chip({ variant: "solid" }),
          "-rotate-3 border-2 border-ink bg-tape px-2 py-0 text-xs",
          size === "lg" && "text-sm",
        )}
      >
        {t("discount", { percent })}
      </span>
    </span>
  );
}
