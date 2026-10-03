import { HelpCircleIcon, MapIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
import type { SpeciesPage } from "@/lib/passport-dashboard";

/** A species the visitor has not met yet: silhouette plus where to look. */
export function MysterySpeciesCard({
  page,
  regionName,
  locale,
}: {
  page: SpeciesPage;
  regionName: string | null;
  locale: Locale;
}) {
  const t = useTranslations("passport.species.mystery");
  const onMap = page.regionSlugs.length > 0;

  return (
    <article className="flex h-full flex-col items-center rounded-3xl border border-dashed border-border bg-card/40 p-5 text-center">
      <div className="relative size-20 overflow-hidden rounded-full bg-muted ring-1 ring-border">
        {page.animal.heroImage ? (
          <Image
            src={page.animal.heroImage}
            alt=""
            fill
            sizes="80px"
            className="scale-110 object-cover opacity-40 blur-md brightness-0 invert-[.35]"
          />
        ) : null}
        <HelpCircleIcon
          className="absolute inset-0 m-auto size-8 text-muted-foreground"
          aria-hidden
        />
      </div>
      <h3 className="mt-4 font-display text-xl text-foreground">
        {t("title")}
      </h3>
      <p className="mt-1 font-body text-sm text-muted-foreground">
        {regionName ? t("hint", { region: regionName }) : t("hintUnknown")}
      </p>
      <Link
        href={
          onMap ? `/${locale}/map` : `/${locale}/animal/${page.animal.slug}`
        }
        className="mt-auto inline-flex items-center gap-1.5 pt-4 font-body text-sm font-medium text-primary hover:text-primary/80"
      >
        <MapIcon className="size-4" aria-hidden />
        {onMap ? t("ctaMap") : t("ctaPage")}
      </Link>
    </article>
  );
}
