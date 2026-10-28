"use client";

import { useTranslations } from "next-intl";

import { LUCKY_WHEEL_PRIZES, type LuckyWheelPrizeId } from "@/data/lucky-wheel";
import { cn } from "@/lib/utils";

import { PrizeTile } from "./prize-marks";

/** Every prize on the wheel, in its slice colour; the last win is ringed. */
export function RewardGrid({
  highlight,
}: {
  highlight: LuckyWheelPrizeId | null;
}) {
  const t = useTranslations("luckyWheel.prizes");

  return (
    <section className="rounded-4xl border-2 border-wheel-brown/10 bg-wheel-cream/95 p-4 shadow-wheel-card sm:p-6 lg:short:p-4">
      <h2 className="font-cute text-xl font-extrabold text-wheel-brown">
        {t("title")}
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:gap-4 lg:short:mt-2 lg:short:gap-2">
        {LUCKY_WHEEL_PRIZES.map((prize) => {
          const { id } = prize;
          // The keycap gets its own full-width row in chocolate and gold.
          const special = "stock" in prize;
          return (
            <li
              key={id}
              className={cn(
                "flex min-h-16 items-center gap-3 rounded-2xl border-2 p-2 transition-[translate,border-color,background-color] duration-200 hover:-translate-y-0.5 sm:p-3 lg:short:min-h-14 lg:short:p-2",
                special
                  ? "col-span-2 bg-wheel-brown text-wheel-cream"
                  : "bg-white/70 text-wheel-brown",
                id === highlight
                  ? "border-wheel-gold"
                  : special
                    ? "border-wheel-gold/60"
                    : "border-wheel-brown/10",
                id === highlight && !special && "bg-white",
              )}
            >
              <PrizeTile
                id={id}
                className={special ? "border-wheel-gold/60" : undefined}
              />
              <span className="text-sm leading-tight font-semibold sm:text-base">
                {t(id)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
