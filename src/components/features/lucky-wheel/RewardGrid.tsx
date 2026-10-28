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
    <section className="rounded-4xl border-2 border-wheel-brown/10 bg-wheel-cream/95 p-4 shadow-wheel-card sm:p-6">
      <h2 className="font-cute text-xl font-extrabold text-wheel-brown">
        {t("title")}
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:gap-4">
        {LUCKY_WHEEL_PRIZES.map(({ id }) => (
          <li
            key={id}
            className={cn(
              "flex min-h-16 items-center gap-3 rounded-2xl border-2 bg-white/70 p-2 transition-[translate,border-color,background-color] duration-200 hover:-translate-y-0.5 sm:p-3",
              id === highlight
                ? "border-wheel-gold bg-white"
                : "border-wheel-brown/10",
            )}
          >
            <PrizeTile id={id} />
            <span className="text-sm leading-tight font-semibold text-wheel-brown sm:text-base">
              {t(id)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
