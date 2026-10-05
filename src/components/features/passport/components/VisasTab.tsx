import { LockIcon, type LucideIcon, MapPinIcon, TreesIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  ChapterHeading,
  Chip,
  inkStamp,
  PaperCard,
  stickerButton,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { localize } from "@/lib/locale-text";
import type {
  PassportDashboard,
  PassportPark,
  PassportRegion,
  VisaState,
} from "@/lib/passport-dashboard";
import { cn } from "@/lib/utils";

function VisaStamp({
  name,
  visited,
  locked,
  href,
  cta,
  tilt,
}: {
  name: string;
  visited: boolean;
  locked: boolean;
  href: string;
  cta: string;
  tilt: string;
}) {
  const t = useTranslations("passport.visas");

  // A visited place is an inked visa stamp; the rest are pencilled outlines.
  if (visited) {
    return (
      <li className="flex items-center justify-center p-2">
        <p
          className={cn(
            inkStamp({ size: "lg" }),
            "w-full max-w-44 border-stamp py-3 text-stamp",
            tilt,
          )}
        >
          <span className="text-[0.65rem] font-semibold tracking-[0.2em]">
            {t("visited")}
          </span>
          <span className="font-display text-lg leading-tight font-bold normal-case">
            {name}
          </span>
        </p>
      </li>
    );
  }

  return (
    <li className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-paper-edge p-4 text-center">
      {locked ? <LockIcon className="size-5 text-ink/70" aria-hidden /> : null}
      <p className="font-display text-lg leading-tight font-bold text-ink/70">
        {name}
      </p>
      <p className="font-cute text-xs font-semibold tracking-wide text-ink/70 uppercase">
        {locked ? t("comingSoon") : t("notVisited")}
      </p>
      {!locked ? (
        <Link
          href={href}
          className={stickerButton({ size: "sm", raised: false })}
        >
          {cta}
        </Link>
      ) : null}
    </li>
  );
}

function VisaPage<T extends PassportPark | PassportRegion>({
  id,
  icon,
  title,
  description,
  visas,
  locale,
  href,
  cta,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  visas: VisaState<T>[];
  locale: Locale;
  href: (visa: VisaState<T>) => string;
  cta: string;
}) {
  const t = useTranslations("passport.visas");
  const tStats = useTranslations("passport.stats");
  const counted = visas.filter((visa) => visa.counted);

  return (
    <section aria-labelledby={id}>
      <ChapterHeading
        id={id}
        icon={icon}
        title={title}
        hint={description}
        aside={
          counted.length ? (
            <Chip variant="solid">
              {tStats("value", {
                value: counted.filter((visa) => visa.visited).length,
                total: counted.length,
              })}
            </Chip>
          ) : null
        }
      />
      <PaperCard className="p-5 sm:p-8">
        {visas.length ? (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {visas.map((visa, index) => (
              <VisaStamp
                key={visa.place.slug}
                name={localize(visa.place, "name", locale)}
                visited={visa.visited}
                locked={!visa.counted}
                href={href(visa)}
                cta={cta}
                tilt={tiltAt(index, TILTS.scattered)}
              />
            ))}
          </ul>
        ) : (
          <p className="font-cute text-lg text-ink/70">{t("empty")}</p>
        )}
      </PaperCard>
    </section>
  );
}

export function VisasTab({
  dashboard,
  locale,
}: {
  dashboard: PassportDashboard;
  locale: Locale;
}) {
  const t = useTranslations("passport.visas");

  return (
    <div className="flex flex-col gap-14">
      <VisaPage
        id="passport-parks-heading"
        icon={TreesIcon}
        title={t("parksTitle")}
        description={t("parksDescription")}
        visas={dashboard.parks}
        locale={locale}
        href={(visa) => `/${locale}/park/${visa.place.slug}`}
        cta={t("ctaPark")}
      />
      <VisaPage
        id="passport-regions-heading"
        icon={MapPinIcon}
        title={t("regionsTitle")}
        description={t("regionsDescription")}
        visas={dashboard.regions}
        locale={locale}
        href={() => `/${locale}/map`}
        cta={t("ctaMap")}
      />
    </div>
  );
}
