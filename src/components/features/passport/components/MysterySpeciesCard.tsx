import { HelpCircleIcon, MapIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import Image from "@/components/ui/image";
import {
  Handwritten,
  JournalHeading,
  PaperCard,
  stickerButton,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import type { SpeciesPage } from "@/lib/passport-dashboard";

/** A species the visitor has not met yet: a silhouette and where to look. */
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
    <PaperCard
      variant="dashed"
      radius="2xl"
      className="flex h-full flex-col items-center p-5 text-center"
    >
      <div className="relative size-20 overflow-hidden rounded-full border-2 border-dashed border-paper-edge bg-paper">
        {page.animal.heroImage ? (
          <Image
            src={page.animal.heroImage}
            alt=""
            fill
            sizes="80px"
            className="scale-110 object-cover opacity-30 blur-md brightness-0"
          />
        ) : null}
        <HelpCircleIcon
          className="absolute inset-0 m-auto size-8 text-ink/70"
          aria-hidden
        />
      </div>
      <JournalHeading level={3} size="small" className="mt-4">
        {t("title")}
      </JournalHeading>
      <Handwritten size="sm" tone="muted" className="mt-1">
        {regionName ? t("hint", { region: regionName }) : t("hintUnknown")}
      </Handwritten>
      <div className="mt-auto pt-5">
        <Link
          href={
            onMap ? `/${locale}/map` : `/${locale}/animal/${page.animal.slug}`
          }
          className={stickerButton({ size: "sm", raised: false })}
        >
          <MapIcon className="size-4" aria-hidden />
          {onMap ? t("ctaMap") : t("ctaPage")}
        </Link>
      </div>
    </PaperCard>
  );
}
