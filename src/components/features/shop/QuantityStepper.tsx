"use client";

import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { StickerIconButton } from "@/components/ui/journal";
import { MAX_QUANTITY } from "@/lib/cart";
import { cn } from "@/lib/utils";

/** Minus / count / plus. Clamped to 1..MAX_QUANTITY unless `allowZero`. */
export function QuantityStepper({
  value,
  onChange,
  allowZero = false,
  size = "md",
  label,
  className,
}: {
  value: number;
  onChange: (next: number) => void;
  /** Lets the minus button go to zero (the cart removes the line). */
  allowZero?: boolean;
  size?: "sm" | "md";
  label?: string;
  className?: string;
}) {
  const t = useTranslations("shop");
  const min = allowZero ? 0 : 1;

  return (
    <div
      role="group"
      aria-label={label ?? t("quantity")}
      className={cn("inline-flex items-center gap-2", className)}
    >
      <StickerIconButton
        type="button"
        size={size}
        raised={false}
        aria-label={t("decrease")}
        disabled={value <= min}
        className="hover:rotate-0 disabled:opacity-40"
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus className="size-4" aria-hidden />
      </StickerIconButton>
      <span
        aria-live="polite"
        className={cn(
          "min-w-8 text-center font-display font-bold text-ink tabular-nums",
          size === "sm" ? "text-base" : "text-xl",
        )}
      >
        {value}
      </span>
      <StickerIconButton
        type="button"
        size={size}
        raised={false}
        aria-label={t("increase")}
        disabled={value >= MAX_QUANTITY}
        className="hover:rotate-0 disabled:opacity-40"
        onClick={() => onChange(Math.min(MAX_QUANTITY, value + 1))}
      >
        <Plus className="size-4" aria-hidden />
      </StickerIconButton>
    </div>
  );
}
