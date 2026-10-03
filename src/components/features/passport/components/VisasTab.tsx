import { LockIcon, MapPinIcon, StampIcon, TreesIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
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
}: {
  name: string;
  visited: boolean;
  locked: boolean;
  href: string;
  cta: string;
}) {
  const t = useTranslations("passport.visas");

  return (
    <li
      className={cn(
        "flex h-full flex-col items-center justify-center gap-2 rounded-3xl border-2 p-5 text-center",
        visited
          ? "border-double border-accent bg-accent/10"
          : "border-dashed border-border bg-card/40",
      )}
    >
      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-full border-2",
          visited
            ? "-rotate-12 border-accent text-accent"
            : "border-border text-muted-foreground/60",
        )}
      >
        {locked ? (
          <LockIcon className="size-5" aria-hidden />
        ) : (
          <StampIcon className="size-5" aria-hidden />
        )}
      </span>
      <p className="font-display text-lg leading-tight text-foreground">
        {name}
      </p>
      <p
        className={cn(
          "font-body text-[11px] font-medium uppercase tracking-[0.16em]",
          visited ? "text-accent" : "text-muted-foreground",
        )}
      >
        {visited ? t("visited") : locked ? t("comingSoon") : t("notVisited")}
      </p>
      {!visited && !locked ? (
        <Link
          href={href}
          className="font-body text-sm font-medium text-primary hover:text-primary/80"
        >
          {cta}
        </Link>
      ) : null}
    </li>
  );
}

function VisaSection<T extends PassportPark | PassportRegion>({
  icon: Icon,
  title,
  description,
  visas,
  locale,
  href,
  cta,
}: {
  icon: typeof MapPinIcon;
  title: string;
  description: string;
  visas: VisaState<T>[];
  locale: Locale;
  href: (visa: VisaState<T>) => string;
  cta: string;
}) {
  const t = useTranslations("passport.visas");
  const counted = visas.filter((visa) => visa.counted);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl">
          <h3 className="flex items-center gap-2 font-display text-2xl text-foreground">
            <Icon className="size-5 text-primary" aria-hidden />
            {title}
          </h3>
          <p className="mt-2 font-body text-sm font-light text-muted-foreground">
            {description}
          </p>
        </div>
        {counted.length ? (
          <span className="rounded-full bg-primary/10 px-3 py-1 font-body text-xs font-medium text-primary tabular-nums ring-1 ring-primary/15">
            {counted.filter((visa) => visa.visited).length}/{counted.length}
          </span>
        ) : null}
      </div>
      {visas.length ? (
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {visas.map((visa) => (
            <VisaStamp
              key={visa.place.slug}
              name={locale === "vi" ? visa.place.nameVi : visa.place.nameEn}
              visited={visa.visited}
              locked={!visa.counted}
              href={href(visa)}
              cta={cta}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-5 font-body text-sm text-muted-foreground">
          {t("empty")}
        </p>
      )}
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
    <div className="flex flex-col gap-12">
      <VisaSection
        icon={TreesIcon}
        title={t("parksTitle")}
        description={t("parksDescription")}
        visas={dashboard.parks}
        locale={locale}
        href={(visa) => `/${locale}/park/${visa.place.slug}`}
        cta={t("ctaPark")}
      />
      <VisaSection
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
