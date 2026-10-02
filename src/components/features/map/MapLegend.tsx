"use client";

import { PawPrint, Trees } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

function LegendRow({ swatch, label }: { swatch: ReactNode; label: string }) {
  return (
    <li className="flex items-center gap-2.5">
      <span className="flex size-5 shrink-0 items-center justify-center">
        {swatch}
      </span>
      <span>{label}</span>
    </li>
  );
}

export function MapLegend() {
  const t = useTranslations("map.legend");

  return (
    <aside
      aria-label={t("title")}
      className="absolute bottom-4 left-4 z-20 hidden rounded-3xl border-2 border-white bg-white/85 shadow-[0_5px_0_oklch(0.72_0.08_205/0.45),0_18px_32px_-16px_oklch(0.35_0.08_205/0.45)] backdrop-blur-xl p-3 font-cute text-sm font-semibold text-foreground sm:block"
    >
      <p className="mb-2 font-cute text-xs font-bold tracking-[0.14em] text-primary uppercase">
        {t("title")}
      </p>
      <ul className="space-y-1">
        <LegendRow
          swatch={
            <span className="size-4 rounded-md bg-[linear-gradient(135deg,oklch(0.74_0.15_148)_50%,oklch(0.69_0.14_160)_50%)] ring-2 ring-white" />
          }
          label={t("delta")}
        />
        <LegendRow
          swatch={
            <span className="size-4 rounded-md bg-[oklch(0.95_0.045_150)] ring-2 ring-white outline outline-[oklch(0.66_0.1_205)]" />
          }
          label={t("province")}
        />
        <LegendRow
          swatch={
            <span className="flex size-5 items-center justify-center rounded-full bg-white text-primary shadow-sm ring-1 ring-primary/40">
              <Trees className="size-3" aria-hidden />
            </span>
          }
          label={t("park")}
        />
        <LegendRow
          swatch={
            <span className="flex size-5 items-center justify-center rounded-full border-2 border-white bg-[oklch(0.87_0.15_88)] text-[0.7rem] font-extrabold text-[oklch(0.42_0.1_60)] shadow-[0_2px_0_oklch(0.62_0.13_65)]">
              {t("mysteryMark")}
            </span>
          }
          label={t("mystery")}
        />
        <LegendRow
          swatch={
            <span className="flex size-5 items-center justify-center rounded-full bg-card text-primary ring-2 ring-primary">
              <PawPrint className="size-3" aria-hidden />
            </span>
          }
          label={t("found")}
        />
      </ul>
    </aside>
  );
}
