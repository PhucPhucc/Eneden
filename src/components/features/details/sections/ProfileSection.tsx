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

import {
  chip,
  PaperCard,
  revealUp,
  statTile,
  tiltAt,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import {
  compareSize,
  pickSizeReference,
  SIZE_REFERENCES,
  type SizeReferenceId,
} from "@/lib/animal-journal";
import { localized } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { AnimalActivity, AnimalProfile } from "@/types/animal";

import { FieldGuideCards, type FieldGuideRows } from "./FieldGuideSection";
import { ChapterHeading, JournalSection } from "./JournalChrome";

interface ProfileSectionProps {
  /** The quick numbers; absent when only the field guide has content. */
  profile?: AnimalProfile;
  /** Field-guide rows, shown under the numbers so the chapter reads once. */
  guide: FieldGuideRows;
  name: string;
  locale: Locale;
  index: number;
  /** Called when the numbers scroll into view; only given with `profile`. */
  onVisit?: () => void;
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

interface Stat {
  key: string;
  icon: LucideIcon;
  label: string;
  value: string;
  note?: string;
}

export function ProfileSection({
  profile = {},
  guide,
  name,
  locale,
  index,
  onVisit,
}: ProfileSectionProps) {
  const t = useTranslations("details.journal.profile");
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  useEffect(() => {
    if (inView) onVisit?.();
  }, [inView, onVisit]);

  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const stats: Stat[] = [];
  // The field guide tells the diet and habitat in full; the tiles then keep
  // only the one-word diet type so the chapter says each thing once.
  const guideHasDiet = !!guide.diet?.length;
  const guideHasHabitat = !!guide.habitat?.length;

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
  const dietText = guideHasDiet
    ? ""
    : localized(locale, profile.dietVi, profile.dietEn);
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
  const habitat = guideHasHabitat
    ? ""
    : localized(locale, profile.habitatVi, profile.habitatEn);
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
      {stats.length ? (
        <div
          ref={ref}
          className="grid gap-6 md:gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]"
        >
          <ul
            aria-labelledby="journal-profile-heading"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
          >
            {stats.map((stat, statIndex) => (
              <motion.li
                key={stat.key}
                {...revealUp({
                  index: statIndex,
                  y: 16,
                  amount: 0.4,
                  duration: 0.35,
                })}
                whileHover={{ scale: 1.04 }}
                className={cn(statTile(statIndex), tiltAt(statIndex))}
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
      ) : null}
      <div className={stats.length ? "mt-10 md:mt-12" : undefined}>
        <FieldGuideCards guide={guide} locale={locale} />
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
    <PaperCard variant="dashed" className="p-5">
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
              className={chip({ variant: "toggle", selected })}
            >
              <Icon className="size-3.5" aria-hidden />
              {t(`referenceChips.${entry.id}`)}
            </button>
          );
        })}
      </div>
    </PaperCard>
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
