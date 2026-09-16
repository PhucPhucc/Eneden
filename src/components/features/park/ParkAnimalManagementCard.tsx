"use client";

import {
  AlertTriangleIcon,
  CameraIcon,
  ClockIcon,
  HeartPulseIcon,
  HomeIcon,
  UtensilsIcon,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import type {
  HealthStatus,
  ParkAnimalRecordEnriched,
} from "@/types/parkAnimalRecord";

const HEALTH_STYLES: Record<HealthStatus, string> = {
  healthy: "bg-[var(--badge-lc-bg)] text-[var(--badge-lc-text)]",
  monitoring: "bg-[var(--badge-nt-bg)] text-[var(--badge-nt-text)]",
  needs_rescue: "bg-[var(--badge-cr-bg)] text-[var(--badge-cr-text)]",
  rescued: "bg-[var(--badge-vu-bg)] text-[var(--badge-vu-text)]",
};

interface ParkAnimalManagementCardProps {
  record: ParkAnimalRecordEnriched;
  locale: Locale;
  title: string;
  titleHref: string;
  subtitle?: string;
  className?: string;
}

function formatDate(iso: string, locale: Locale) {
  try {
    return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

// Reserved for the future management view; not mounted by the current park page.
export function ParkAnimalManagementCard({
  record,
  locale,
  title,
  titleHref,
  subtitle,
  className,
}: ParkAnimalManagementCardProps) {
  const t = useTranslations("park.management");
  const growth = record.growthBreakdown;
  const hasGrowth =
    !!growth && growth.adult + growth.juvenile + growth.newborn > 0;

  const habitatNotes =
    locale === "vi" ? record.habitatNotesVi : record.habitatNotesEn;
  const healthNotes =
    locale === "vi" ? record.healthNotesVi : record.healthNotesEn;
  const feeding = record.feedingProgram;
  const latest = record.latestSighting;
  const latestNote = latest
    ? locale === "vi"
      ? latest.noteVi
      : latest.noteEn
    : undefined;

  return (
    <div
      className={cn(
        "rounded-2xl border border-border/50 bg-card/90 p-4 shadow-sm backdrop-blur-md sm:p-5 md:p-6",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Link
            href={titleHref}
            className="font-display text-base font-bold text-foreground transition-colors hover:text-primary sm:text-lg md:text-xl"
          >
            {title}
          </Link>
          {subtitle ? (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
            HEALTH_STYLES[record.healthStatus],
          )}
        >
          <HeartPulseIcon className="size-3.5" />
          {t(`health.${record.healthStatus}`)}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-muted/60 px-3 py-2">
          <p className="text-xs text-muted-foreground">{t("population")}</p>
          <p className="text-base font-semibold text-foreground sm:text-lg">
            {record.populationCount}
          </p>
        </div>
        {hasGrowth ? (
          <>
            <div className="rounded-xl bg-muted/60 px-3 py-2">
              <p className="text-xs text-muted-foreground">{t("adult")}</p>
              <p className="text-base font-semibold text-foreground sm:text-lg">
                {growth!.adult}
              </p>
            </div>
            <div className="rounded-xl bg-muted/60 px-3 py-2">
              <p className="text-xs text-muted-foreground">{t("juvenile")}</p>
              <p className="text-base font-semibold text-foreground sm:text-lg">
                {growth!.juvenile}
                {growth!.newborn > 0 ? ` +${growth!.newborn}` : ""}
              </p>
            </div>
          </>
        ) : null}
      </div>

      {healthNotes ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {healthNotes}
        </p>
      ) : null}

      {record.localThreats.length > 0 ? (
        <div className="mt-4">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-destructive">
            <AlertTriangleIcon className="size-3.5" />
            {t("threats")}
          </p>
          <ul className="flex flex-col gap-1">
            {record.localThreats.map((threat) => (
              <li key={threat} className="text-sm text-muted-foreground">
                • {threat}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {habitatNotes ? (
        <div className="mt-4">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-foreground">
            <HomeIcon className="size-3.5" />
            {t("habitat")}
          </p>
          <p className="text-sm text-muted-foreground">{habitatNotes}</p>
        </div>
      ) : null}

      {feeding ? (
        <div className="mt-4">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-foreground">
            <UtensilsIcon className="size-3.5" />
            {t("food")}
          </p>
          <p className="text-sm text-muted-foreground">
            {locale === "vi" ? feeding.dietVi : feeding.dietEn}
          </p>
          {locale === "vi" && feeding.scheduleVi ? (
            <p className="text-xs text-muted-foreground/80">
              {feeding.scheduleVi}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 rounded-xl border border-border/40 bg-background/60 px-3 py-2.5">
        <p className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-foreground">
          <CameraIcon className="size-3.5" />
          {t("lastSighting")}
        </p>
        {latest ? (
          <p className="text-sm text-muted-foreground">
            {formatDate(latest.dateObserved, locale)} —{" "}
            {t(`sightingStatus.${latest.status}`)} · {latest.confirmedBy}
            {latestNote ? (
              <span className="block text-xs italic text-muted-foreground/80">
                {latestNote}
              </span>
            ) : null}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">{t("noSighting")}</p>
        )}
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground/70">
        <ClockIcon className="size-3" />
        {t("lastUpdated")}: {formatDate(record.lastUpdatedAt, locale)} —{" "}
        {record.lastUpdatedBy}
      </p>
    </div>
  );
}
