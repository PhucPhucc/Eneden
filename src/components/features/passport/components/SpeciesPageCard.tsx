import { ArrowRightIcon, BadgeCheckIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { RedListBadge } from "@/components/ui/RedListBadge";
import type { Locale } from "@/i18n/config";
import type { SpeciesPage } from "@/lib/passport-dashboard";
import { cn } from "@/lib/utils";

import { slotHref, StampSlot } from "./StampSlot";

/** Accent `<progress>` bar; callers add height and spacing. */
export const PROGRESS_BAR_CLASS =
  "block w-full overflow-hidden rounded-full [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-accent";

export function SpeciesPageCard({
  page,
  locale,
}: {
  page: SpeciesPage;
  locale: Locale;
}) {
  const t = useTranslations("passport");
  const { animal } = page;
  const name = locale === "vi" ? animal.nameVi : animal.nameEn;

  return (
    <article className="flex h-full flex-col rounded-3xl border border-border bg-card/80 p-5 ring-1 ring-white/5 backdrop-blur">
      <div className="flex items-center gap-4">
        <Link
          href={`/${locale}/animal/${animal.slug}`}
          className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-muted ring-1 ring-border"
        >
          {animal.heroImage ? (
            <Image
              src={animal.heroImage}
              alt={name}
              fill
              sizes="64px"
              className="object-cover"
            />
          ) : null}
        </Link>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-xl text-foreground">
            <Link
              href={`/${locale}/animal/${animal.slug}`}
              className="hover:text-primary"
            >
              {name}
            </Link>
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <RedListBadge status={animal.redListStatus} />
            <span className="font-body text-xs text-muted-foreground tabular-nums">
              {t("species.progress", {
                earned: page.earned,
                total: page.total,
              })}
            </span>
          </div>
        </div>
      </div>

      <progress
        aria-hidden
        className={cn(PROGRESS_BAR_CLASS, "mt-4 h-1.5")}
        value={page.earned}
        max={Math.max(page.total, 1)}
      />

      <ul className="mt-4 grid grid-cols-5 gap-1">
        {page.slots.map(({ slot, earned }) => (
          <StampSlot key={slot} slot={slot} earned={earned} />
        ))}
      </ul>

      <div className="mt-auto pt-4">
        {page.nextSlot ? (
          <Link
            href={slotHref(page.nextSlot, animal.slug, locale)}
            className="inline-flex items-center gap-1.5 font-body text-sm font-medium text-primary hover:text-primary/80"
          >
            {t("species.next", {
              step: t(`slots.${page.nextSlot}.cta`),
            })}
            <ArrowRightIcon className="size-4" aria-hidden />
          </Link>
        ) : (
          <p className="inline-flex items-center gap-1.5 font-body text-sm font-medium text-accent">
            <BadgeCheckIcon className="size-4" aria-hidden />
            {t("species.complete")}
          </p>
        )}
      </div>
    </article>
  );
}
