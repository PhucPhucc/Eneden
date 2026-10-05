"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";

import {
  DASHED_RULE,
  Eyebrow,
  InkStamp,
  JournalHeading,
  polaroid,
  POLAROID_WINDOW,
  RED_LIST_STAMP_TONE,
  TapeCorners,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { localized } from "@/lib/locale-text";
import { toShareDescription } from "@/lib/social-share";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";

interface AnimalShareCardProps {
  animal: Animal;
  locale: Locale;
  /** Shown as plain text on the card, e.g. "eneden.id.vn/vi/animal/x". */
  displayUrl: string;
}

/** 4:5 journal card, sized for Instagram/TikTok when exported at 3×. */
export function AnimalShareCard({
  animal,
  locale,
  displayUrl,
}: AnimalShareCardProps) {
  const t = useTranslations();
  const name = localized(locale, animal.nameVi, animal.nameEn);
  // Tagline when the CMS has one, otherwise the opening of the description.
  const blurb =
    localized(locale, animal.taglineVi, animal.taglineEn) ||
    toShareDescription(
      localized(locale, animal.descriptionVi, animal.descriptionEn),
      90,
    );

  return (
    <div className="relative flex aspect-4/5 w-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-paper bg-(image:--gradient-kraft) bg-size-[14px_14px] p-4 text-ink">
      <Eyebrow tone="primary" className="text-xs font-bold">
        {t("share.animal.cardBrand")}
      </Eyebrow>

      <div
        className={cn(
          polaroid({ size: "sm" }),
          "mx-auto mt-3 w-[86%] -rotate-2",
        )}
      >
        <TapeCorners size="sm" />
        <div className={cn(POLAROID_WINDOW, "aspect-4/3")}>
          <Image
            src={animal.heroImage}
            alt={name}
            fill
            sizes="300px"
            className="object-cover"
          />
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <JournalHeading level={3} size="card">
            {name}
          </JournalHeading>
          <p className="truncate text-xs text-ink/70 italic">
            {animal.scientificName}
          </p>
        </div>
        <InkStamp
          size="sm"
          tone={RED_LIST_STAMP_TONE[animal.redListStatus]}
          className="shrink-0 rotate-6"
        >
          <span className="text-[0.5rem] font-bold tracking-widest">
            {t("share.animal.stampLabel")}
          </span>
          <span className="text-sm leading-none font-bold">
            {animal.redListStatus}
          </span>
        </InkStamp>
      </div>

      {blurb ? (
        <p className="font-cute mt-2 line-clamp-2 text-sm leading-snug text-primary">
          {blurb}
        </p>
      ) : null}

      <div
        className={cn(
          "mt-auto flex items-center justify-between gap-2 border-t-2 pt-2 text-[0.65rem] text-ink/70",
          DASHED_RULE,
        )}
      >
        <span className="shrink-0">{t("share.animal.cardCta")}</span>
        <span className="truncate font-semibold text-ink">{displayUrl}</span>
      </div>
    </div>
  );
}
