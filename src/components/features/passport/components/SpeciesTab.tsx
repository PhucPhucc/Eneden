import { useTranslations } from "next-intl";
import { useState } from "react";

import type { Locale } from "@/i18n/config";
import {
  filterSpecies,
  type PassportDashboard,
  SPECIES_FILTERS,
  type SpeciesFilter,
} from "@/lib/passport-dashboard";
import { cn } from "@/lib/utils";

import { MysterySpeciesCard } from "./MysterySpeciesCard";
import { SpeciesPageCard } from "./SpeciesPageCard";

export function SpeciesTab({
  dashboard,
  locale,
}: {
  dashboard: PassportDashboard;
  locale: Locale;
}) {
  const t = useTranslations("passport.species");
  const [filter, setFilter] = useState<SpeciesFilter>("all");
  const species = filterSpecies(dashboard.species, filter);
  const regionNames = new Map(
    dashboard.regions.map(({ place }) => [
      place.slug,
      locale === "vi" ? place.nameVi : place.nameEn,
    ]),
  );

  return (
    <div>
      <div className="max-w-3xl">
        <h2 className="font-display text-3xl leading-tight tracking-tight text-foreground md:text-4xl">
          {t("title")}
        </h2>
        <p className="mt-3 font-body text-sm font-light leading-relaxed text-muted-foreground md:text-base">
          {t("description")}
        </p>
      </div>

      <div
        role="group"
        aria-label={t("filtersLabel")}
        className="mt-6 flex flex-wrap gap-2"
      >
        {SPECIES_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
            className={cn(
              "min-h-9 cursor-pointer rounded-full border px-4 font-body text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              filter === item
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border bg-card/60 text-muted-foreground hover:text-foreground",
            )}
          >
            {t(`filters.${item}`)}
          </button>
        ))}
      </div>

      {species.length ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {species.map((page) => (
            <li key={page.animal.slug}>
              {page.revealed ? (
                <SpeciesPageCard page={page} locale={locale} />
              ) : (
                <MysterySpeciesCard
                  page={page}
                  locale={locale}
                  regionName={
                    regionNames.get(page.regionSlugs[0] ?? "") ?? null
                  }
                />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 font-body text-sm text-muted-foreground">
          {t("empty")}
        </p>
      )}
    </div>
  );
}
