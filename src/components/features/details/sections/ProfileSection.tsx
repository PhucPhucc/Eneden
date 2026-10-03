"use client";

import {
  BabyIcon,
  CatIcon,
  ClipboardListIcon,
  HandIcon,
  HourglassIcon,
  type LucideIcon,
  MoonIcon,
  PawPrintIcon,
  PersonStandingIcon,
  RulerIcon,
  SailboatIcon,
  SunIcon,
  SunMoonIcon,
  SunsetIcon,
  TreePineIcon,
  UtensilsIcon,
  WeightIcon,
} from "lucide-react";
import { motion, useInView } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/i18n/config";
import {
  compareSize,
  pickSizeReference,
  SIZE_REFERENCES,
  type SizeReferenceId,
} from "@/lib/animal-journal";
import { cn } from "@/lib/utils";
import type { AnimalActivity, AnimalProfile } from "@/types/animal";

import { ChapterHeading, JournalSection, localized } from "./JournalChrome";

interface ProfileSectionProps {
  profile: AnimalProfile;
  name: string;
  locale: Locale;
  index: number;
  onVisit: () => void;
}

const ACTIVITY_ICON: Record<AnimalActivity, LucideIcon> = {
  diurnal: SunIcon,
  nocturnal: MoonIcon,
  crepuscular: SunsetIcon,
  cathemeral: SunMoonIcon,
};

const REFERENCE_ICON: Record<SizeReferenceId, LucideIcon> = {
  hand: HandIcon,
  cat: CatIcon,
  child: BabyIcon,
  adult: PersonStandingIcon,
  boat: SailboatIcon,
};

const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];
const TINTS = ["bg-secondary", "bg-muted", "bg-paper-card", "bg-accent/30"];

interface Stat {
  key: string;
  icon: LucideIcon;
  label: string;
  value: string;
  note?: string;
}

export function ProfileSection({
  profile,
  name,
  locale,
  index,
  onVisit,
}: ProfileSectionProps) {
  const t = useTranslations("details.journal.profile");
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  useEffect(() => {
    if (inView) onVisit();
  }, [inView, onVisit]);

  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const stats: Stat[] = [];

  if (profile.lengthCm)
    stats.push({
      key: "length",
      icon: RulerIcon,
      label: t("length"),
      value:
        profile.lengthCm >= 100
          ? t("unitM", { value: number.format(profile.lengthCm / 100) })
          : t("unitCm", { value: number.format(profile.lengthCm) }),
    });
  if (profile.weightKg)
    stats.push({
      key: "weight",
      icon: WeightIcon,
      label: t("weight"),
      value:
        profile.weightKg >= 1
          ? t("unitKg", { value: number.format(profile.weightKg) })
          : t("unitG", { value: number.format(profile.weightKg * 1000) }),
    });
  if (profile.lifespanYears)
    stats.push({
      key: "lifespan",
      icon: HourglassIcon,
      label: t("lifespan"),
      value: t("unitYears", { value: number.format(profile.lifespanYears) }),
    });
  const dietText = localized(locale, profile.dietVi, profile.dietEn);
  if (profile.dietType || dietText)
    stats.push({
      key: "diet",
      icon: UtensilsIcon,
      label: t("diet"),
      value: profile.dietType ? t(`dietType.${profile.dietType}`) : dietText,
      note: profile.dietType ? dietText || undefined : undefined,
    });
  if (profile.activity)
    stats.push({
      key: "activity",
      icon: ACTIVITY_ICON[profile.activity],
      label: t("activity"),
      value: t(`activityType.${profile.activity}`),
    });
  const habitat = localized(locale, profile.habitatVi, profile.habitatEn);
  if (habitat)
    stats.push({
      key: "habitat",
      icon: TreePineIcon,
      label: t("habitat"),
      value: habitat,
    });

  return (
    <JournalSection chapter="profile">
      <ChapterHeading
        id="journal-profile-heading"
        index={index}
        icon={ClipboardListIcon}
        title={t("title")}
        hint={t("hint")}
      />
      <div ref={ref} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <ul
          aria-labelledby="journal-profile-heading"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3"
        >
          {stats.map((stat, statIndex) => (
            <motion.li
              key={stat.key}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.04 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.35, delay: statIndex * 0.06 }}
              className={cn(
                "flex flex-col gap-2 rounded-2xl border-2 border-ink p-4 text-ink shadow-[3px_3px_0_0_var(--ink)]",
                TILTS[statIndex % TILTS.length],
                TINTS[statIndex % TINTS.length],
              )}
            >
              <stat.icon className="size-6 text-primary" aria-hidden />
              <span className="text-xs font-semibold tracking-wide text-ink/60 uppercase">
                {stat.label}
              </span>
              <span className="font-cute text-xl leading-tight font-bold">
                {stat.value}
              </span>
              {stat.note ? (
                <span className="text-sm text-ink/70">{stat.note}</span>
              ) : null}
            </motion.li>
          ))}
        </ul>
        {profile.lengthCm ? (
          <SizeComparison
            lengthCm={profile.lengthCm}
            name={name}
            locale={locale}
          />
        ) : null}
      </div>
    </JournalSection>
  );
}

interface SizeComparisonProps {
  lengthCm: number;
  name: string;
  locale: Locale;
}

function SizeComparison({ lengthCm, name, locale }: SizeComparisonProps) {
  const t = useTranslations("details.journal.profile");
  const [referenceId, setReferenceId] = useState<SizeReferenceId>(
    () => pickSizeReference(lengthCm).id,
  );
  const reference =
    SIZE_REFERENCES.find((entry) => entry.id === referenceId) ??
    SIZE_REFERENCES[0];
  const comparison = compareSize(lengthCm, reference);
  const ReferenceIcon = REFERENCE_ICON[reference.id];
  const referenceName = t(`references.${reference.id}`);
  const number = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 1,
  });

  const sentence =
    comparison.verdict === "longer"
      ? t("sizeLonger", {
          name,
          ratio: number.format(comparison.ratio),
          reference: referenceName,
        })
      : comparison.verdict === "shorter"
        ? t("sizeShorter", {
            name,
            percent: Math.round(comparison.ratio * 100),
            reference: referenceName,
          })
        : t("sizeSimilar", { name, reference: referenceName });

  return (
    <div className="relative rounded-3xl border-2 border-dashed border-paper-edge bg-paper-card p-5">
      <h3 className="font-cute text-xl font-bold text-ink">{t("sizeTitle")}</h3>
      <p className="mt-1 text-sm text-ink/70">{t("sizeHint", { name })}</p>

      <div className="mt-4 flex h-44 items-end justify-center gap-10 border-b-2 border-ink/40 pb-1">
        <SizeBar
          percent={comparison.animalPercent}
          icon={PawPrintIcon}
          className="bg-primary text-primary-foreground"
        />
        <SizeBar
          percent={comparison.referencePercent}
          icon={ReferenceIcon}
          className="bg-accent text-ink"
        />
      </div>
      <div className="mt-2 flex justify-center gap-10 text-xs font-semibold text-ink/70">
        <span className="w-14 truncate text-center">{name}</span>
        <span className="w-14 truncate text-center">
          {t(`referenceChips.${reference.id}`)}
        </span>
      </div>

      <p
        aria-live="polite"
        className="font-cute mt-4 text-lg leading-snug text-ink"
      >
        {sentence}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {SIZE_REFERENCES.map((entry) => {
          const Icon = REFERENCE_ICON[entry.id];
          const selected = entry.id === referenceId;
          return (
            <button
              key={entry.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setReferenceId(entry.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-semibold transition-colors",
                selected
                  ? "border-ink bg-accent text-ink"
                  : "border-paper-edge text-ink/70 hover:border-ink",
              )}
            >
              <Icon className="size-3.5" aria-hidden />
              {t(`referenceChips.${entry.id}`)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SizeBar({
  percent,
  icon: Icon,
  className,
}: {
  percent: number;
  icon: LucideIcon;
  className: string;
}) {
  return (
    <div className="flex h-full w-14 items-end">
      <motion.div
        initial={false}
        animate={{ height: `${percent}%` }}
        transition={{ type: "spring", stiffness: 140, damping: 18 }}
        className={cn(
          "flex min-h-8 w-full items-start justify-center rounded-t-2xl border-2 border-ink pt-1.5",
          className,
        )}
      >
        <Icon className="size-5" aria-hidden />
      </motion.div>
    </div>
  );
}
