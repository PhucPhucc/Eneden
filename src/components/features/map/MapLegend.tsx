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
      className="absolute bottom-4 left-4 z-20 hidden rounded-2xl border border-white/60 bg-card/85 p-3 text-xs text-foreground shadow-lg shadow-primary/10 backdrop-blur-xl sm:block"
    >
      <p className="mb-2 text-[0.65rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
        {t("title")}
      </p>
      <ul className="space-y-1.5">
        <LegendRow
          swatch={
            <span className="size-4 rounded-sm bg-primary ring-1 ring-white" />
          }
          label={t("delta")}
        />
        <LegendRow
          swatch={
            <span className="size-4 rounded-sm bg-primary/15 ring-1 ring-primary/30" />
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
            <span className="flex size-5 items-center justify-center rounded-full bg-accent text-[0.7rem] font-bold text-accent-foreground ring-2 ring-white">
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
