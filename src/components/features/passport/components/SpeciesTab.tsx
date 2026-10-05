import { PawPrintIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  ChapterHeading,
  chip,
  revealUp,
  tiltAt,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { localize } from "@/lib/locale-text";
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
      localize(place, "name", locale),
    ]),
  );

  return (
    <div>
      <ChapterHeading
        id="passport-species-heading"
        icon={PawPrintIcon}
        title={t("title")}
        hint={t("description")}
      />

      <div
        role="group"
        aria-label={t("filtersLabel")}
        className="-mt-2 mb-8 flex flex-wrap gap-2"
      >
        {SPECIES_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
            className={cn(
              chip({ variant: "toggle", selected: filter === item }),
              "min-h-9 cursor-pointer px-4 text-sm",
            )}
          >
            {t(`filters.${item}`)}
          </button>
        ))}
      </div>

      {species.length ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {species.map((page, index) => (
            <motion.li
              key={page.animal.slug}
              {...revealUp({ index: index % 6 })}
              className={tiltAt(index)}
            >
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
            </motion.li>
          ))}
        </ul>
      ) : (
        <p className="font-cute text-lg text-ink/70">{t("empty")}</p>
      )}
    </div>
  );
}
