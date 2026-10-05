"use client";

import { BookOpen, CircleDot, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type {
  EcosystemInteraction,
  EcosystemScore,
} from "@/lib/ecosystem-arcade";
import { localize } from "@/lib/locale-text";
import type { EcosystemArcadeConfig, EcosystemSpecies } from "@/types/game";

export function HudValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/55 px-2 py-1.5 dark:bg-white/8 sm:min-w-20">
      <p className="font-display text-sm font-black sm:text-base">{value}</p>
      <p className="text-[10px] opacity-65">{label}</p>
    </div>
  );
}

export function ResultValue({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl bg-emerald-900/8 p-3 dark:bg-white/7">
      <p className="font-display text-2xl font-black">{value}</p>
      <p className="text-xs opacity-70">{label}</p>
    </div>
  );
}

export function IntroRule({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-emerald-900/7 p-3 dark:bg-white/7">
      <span className="[&_svg]:size-5">{icon}</span>
      <span>{text}</span>
    </div>
  );
}

export function DirectionButton({
  label,
  className,
  onPress,
  onRelease,
  children,
}: {
  label: string;
  className: string;
  onPress: () => void;
  onRelease: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);
        onPress();
      }}
      onPointerUp={onRelease}
      onPointerCancel={onRelease}
      onLostPointerCapture={onRelease}
      className={`${className} grid size-10 touch-none place-items-center rounded-xl border border-white/55 bg-emerald-950/78 text-white shadow-lg active:scale-95`}
    >
      {children}
    </button>
  );
}

export function ArcadeIntro({
  config,
  onStart,
}: {
  config: EcosystemArcadeConfig;
  onStart: () => void;
}) {
  const t = useTranslations("game.ecosystem");
  return (
    <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-emerald-950/72 p-4 backdrop-blur-sm">
      <div className="my-auto w-full max-w-xl rounded-3xl border border-white/20 bg-[#f4fff4] p-5 text-emerald-950 shadow-2xl sm:p-7 dark:bg-[#173b35] dark:text-emerald-50">
        <div className="mb-4 flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-amber-300 text-emerald-950">
            <Sparkles aria-hidden className="size-6" />
          </span>
          <div>
            <h3 className="font-display text-2xl font-bold">
              {t("introTitle")}
            </h3>
            <p className="text-sm opacity-75">{t("introContext")}</p>
          </div>
        </div>
        <p className="text-sm leading-relaxed sm:text-base">
          {t("introDescription", {
            meals: config.adultPreyTarget,
            species: config.targetDiscoveries,
            balance: config.minimumBalance,
          })}
        </p>
        <div className="mt-5 grid gap-2 text-sm sm:grid-cols-3">
          <IntroRule icon={<CircleDot />} text={t("ruleHunt")} />
          <IntroRule icon={<BookOpen />} text={t("ruleLearn")} />
          <IntroRule icon={<ShieldCheck />} text={t("ruleProtect")} />
        </div>
        <Button
          type="button"
          onClick={onStart}
          className="mt-6 min-h-12 w-full bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-amber-300 dark:text-emerald-950 dark:hover:bg-amber-200"
        >
          {t("start")}
        </Button>
      </div>
    </div>
  );
}

export function FactNoticeCard({
  notice,
  locale,
}: {
  notice: { species: EcosystemSpecies; outcome: EcosystemInteraction };
  locale: Locale;
}) {
  const t = useTranslations("game.ecosystem");
  return (
    <div
      role="status"
      className="absolute top-3 right-3 left-3 mx-auto max-w-xl rounded-2xl border border-white/35 bg-emerald-950/88 p-4 text-white shadow-xl backdrop-blur-md"
    >
      <div className="flex items-start gap-3">
        <BookOpen
          aria-hidden
          className="mt-0.5 size-5 shrink-0 text-amber-300"
        />
        <div>
          <p className="font-bold">
            {localize(notice.species, "name", locale)}
            <span className="ml-2 font-body text-xs font-normal italic opacity-75">
              {notice.species.scientificName}
            </span>
          </p>
          <p className="mt-1 text-sm leading-snug">
            {localize(notice.species, "fact", locale)}
          </p>
          <p className="mt-2 text-xs font-semibold text-amber-200">
            {t(`outcome.${notice.outcome}`)}
          </p>
        </div>
      </div>
    </div>
  );
}

export function ArcadeResult({
  won,
  score,
  species,
  locale,
  animalHref,
}: {
  won: boolean;
  score: EcosystemScore;
  species: EcosystemSpecies[];
  locale: Locale;
  animalHref: string;
}) {
  const t = useTranslations("game.ecosystem");
  return (
    <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-emerald-950/78 p-4 backdrop-blur-sm">
      <div className="my-auto w-full max-w-2xl rounded-3xl border border-white/20 bg-[#f4fff4] p-5 text-emerald-950 shadow-2xl sm:p-7 dark:bg-[#173b35] dark:text-emerald-50">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-emerald-700 dark:text-amber-300">
              {won ? t("resultSuccess") : t("resultTryAgain")}
            </p>
            <h3 className="font-display text-2xl font-bold sm:text-3xl">
              {won ? t("successTitle") : t("retryTitle")}
            </h3>
          </div>
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amber-300 text-emerald-950">
            {won ? <ShieldCheck aria-hidden /> : <BookOpen aria-hidden />}
          </span>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          <ResultValue label={t("survival")} value={score.survival} />
          <ResultValue label={t("knowledge")} value={score.knowledge} />
          <ResultValue label={t("conservation")} value={score.conservation} />
        </div>
        <div className="mt-5">
          <p className="text-sm font-bold">{t("fieldGuide")}</p>
          <div className="mt-2 flex max-h-28 flex-wrap gap-2 overflow-y-auto">
            {species.map((entry) => (
              <Link
                key={entry.id}
                href={entry.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-emerald-900/15 bg-white/70 px-3 py-1.5 text-xs font-semibold hover:border-emerald-700 dark:border-white/15 dark:bg-white/5"
              >
                {localize(entry, "name", locale)}
              </Link>
            ))}
          </div>
        </div>
        <div className="mt-6">
          <p role="status" className="mb-3 text-center text-sm opacity-75">
            {t("redirectingToAnimal")}
          </p>
          <Button
            asChild
            className="min-h-12 w-full bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-amber-300 dark:text-emerald-950 dark:hover:bg-amber-200"
          >
            <Link href={animalHref}>{t("viewAnimal")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
