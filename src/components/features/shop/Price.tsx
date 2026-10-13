"use client";

import { useLocale } from "next-intl";

import { formatPrice } from "@/lib/products";
import { cn } from "@/lib/utils";

const SIZE = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-3xl md:text-4xl",
} as const;

/** A VND amount in the journal's display face. */
export function Price({
  amount,
  size = "md",
  className,
}: {
  amount: number;
  size?: keyof typeof SIZE;
  className?: string;
}) {
  const locale = useLocale();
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
}
