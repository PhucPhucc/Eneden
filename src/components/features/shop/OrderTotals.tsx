"use client";

import { useLocale, useTranslations } from "next-intl";

import { DASHED_RULE } from "@/components/ui/journal";
import { localized } from "@/lib/locale-text";
import { formatPrice } from "@/lib/products";
import { cn } from "@/lib/utils";

import { Price } from "./Price";

export interface DiscountRow {
  key: string;
  nameVi: string;
  nameEn?: string;
  variantNameVi?: string;
  variantNameEn?: string;
  count: number;
  saving: number;
}

/** Subtotal, one row per combo discount, and the total to pay. */
export function OrderTotals({
  subtotal,
  discounts,
  total,
  size = "md",
  className,
}: {
  subtotal: number;
  discounts: readonly DiscountRow[];
  total: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const label = cn(
    "font-cute font-bold text-ink/80",
    size === "sm" ? "text-sm" : "text-base",
  );

  if (!discounts.length)
    return (
      <div
        className={cn("flex items-baseline justify-between gap-4", className)}
      >
        <span className={label}>{t("cart.subtotal")}</span>
        <Price amount={total} size={size} />
      </div>
    );

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <span className={label}>{t("cart.subtotal")}</span>
        <Price
          amount={subtotal}
          size="sm"
          className="font-semibold text-ink/80"
        />
      </div>
      {discounts.map((row) => {
        const name = localized(locale, row.nameVi, row.nameEn) || row.nameVi;
        const variant =
          localized(locale, row.variantNameVi, row.variantNameEn) ||
          row.variantNameVi;
        const savingText = `-${formatPrice(row.saving, locale)}`;
        return (
          <div
            key={row.key}
            className="flex items-baseline justify-between gap-4 text-sm text-primary"
          >
            <span className="min-w-0 truncate font-cute font-bold">
              {variant
                ? t("combo.lineVariant", { name, variant })
                : t("combo.line", { name })}
              {row.count > 1 ? ` ${t("combo.sets", { count: row.count })}` : ""}
            </span>
            <span className="shrink-0 font-display font-bold tabular-nums">
              {savingText}
            </span>
          </div>
        );
      })}
      <div
        className={cn(
          "flex items-baseline justify-between gap-4 border-t-2 pt-2",
          DASHED_RULE,
        )}
      >
        <span className={label}>{t("combo.total")}</span>
        <Price amount={total} size={size} />
      </div>
    </div>
  );
}
