import { ArrowRightIcon, BadgeCheckIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import Image from "@/components/ui/image";
import {
  Chip,
  Handwritten,
  InkStamp,
  JournalHeading,
  paperCard,
  polaroid,
  POLAROID_WINDOW,
  ProgressBar,
  RED_LIST_STAMP_TONE,
  stickerButton,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { localize } from "@/lib/locale-text";
import type { SpeciesPage } from "@/lib/passport-dashboard";
import { cn } from "@/lib/utils";

import { slotHref, StampSlot } from "./StampSlot";

export function SpeciesPageCard({
  page,
  locale,
}: {
  page: SpeciesPage;
  locale: Locale;
}) {
  const t = useTranslations("passport");
  const { animal } = page;
  const name = localize(animal, "name", locale);
  const href = `/${locale}/animal/${animal.slug}`;

  return (
    <article
      className={cn(
        paperCard({ radius: "2xl", shadow: "md" }),
        "flex h-full flex-col p-5",
      )}
    >
      <div className="flex items-start gap-4">
        <Link
          href={href}
          className={cn(polaroid({ size: "sm" }), "w-20 shrink-0 -rotate-3")}
        >
          <span className={cn(POLAROID_WINDOW, "aspect-square")}>
            {animal.heroImage ? (
              <Image
                src={animal.heroImage}
                alt={name}
                fill
                sizes="80px"
                className="object-cover"
              />
            ) : null}
          </span>
        </Link>
        <div className="min-w-0 flex-1">
          <JournalHeading level={3} size="small" className="truncate">
            <Link href={href} className="hover:text-primary">
              {name}
            </Link>
          </JournalHeading>
          <Handwritten size="sm" tone="muted" className="mt-1">
            {t("species.progress", { earned: page.earned, total: page.total })}
          </Handwritten>
        </div>
        <InkStamp
          size="sm"
          tone={RED_LIST_STAMP_TONE[animal.redListStatus]}
          className="shrink-0 rotate-6"
        >
          <span className="text-sm leading-none font-bold">
            {animal.redListStatus}
          </span>
        </InkStamp>
      </div>

      <ProgressBar
        value={page.earned}
        max={Math.max(page.total, 1)}
        className="mt-4 w-full"
      />

      <ul className="mt-4 grid grid-cols-5 gap-1">
        {page.slots.map(({ slot, earned }) => (
          <StampSlot key={slot} slot={slot} earned={earned} />
        ))}
      </ul>

      <div className="mt-auto pt-5">
        {page.nextSlot ? (
          <Link
            href={slotHref(page.nextSlot, animal.slug, locale)}
            className={stickerButton({ size: "sm", raised: false })}
          >
            {t("species.next", { step: t(`slots.${page.nextSlot}.cta`) })}
            <ArrowRightIcon className="size-4" aria-hidden />
          </Link>
        ) : (
          <Chip variant="solid">
            <BadgeCheckIcon className="size-4" aria-hidden />
            {t("species.complete")}
          </Chip>
        )}
      </div>
    </article>
  );
}
