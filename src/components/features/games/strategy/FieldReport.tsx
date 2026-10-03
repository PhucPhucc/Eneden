"use client";

import { AwardIcon, RotateCcwIcon, SproutIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { KnowledgeResult } from "@/lib/game-knowledge-check";
import type { GameFact, Takeaway } from "@/types/game";

export function FieldReport({
  success,
  title,
  reason,
  stats,
  knowledge,
  facts,
  takeaways,
  locale,
  animalSlug,
  onReplay,
}: {
  success: boolean;
  title: string;
  reason?: string;
  stats: { label: string; value: string | number }[];
  knowledge?: KnowledgeResult;
  facts: GameFact[];
  takeaways: Takeaway[];
  locale: Locale;
  animalSlug: string;
  onReplay: () => void;
}) {
  const t = useTranslations("game.strategy");
  const vi = locale === "vi";
  return (
    <div className="grid gap-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-700 dark:text-amber-300">
            {success ? t("successBadge") : t("failBadge")}
          </p>
          <h3 className="font-display text-2xl font-bold sm:text-3xl">
            {title}
          </h3>
          {reason && <p className="mt-1 text-sm">{reason}</p>}
        </div>
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amber-300 text-emerald-950">
          <AwardIcon aria-hidden className="size-6" />
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl bg-white/70 p-3 dark:bg-white/5"
          >
            <dt className="text-xs font-semibold opacity-70">{stat.label}</dt>
            <dd className="font-display text-2xl font-bold tabular-nums">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
      {knowledge && (
        <p className="text-sm font-semibold">
          {t("score", { correct: knowledge.correct, total: knowledge.total })}{" "}
          {success && t("recorded")}
        </p>
      )}
      {!success && <p className="text-sm">{t("retryHint")}</p>}
      <section>
        <h4 className="flex items-center gap-2 font-bold">
          <SproutIcon aria-hidden className="size-4" />
          {t("takeaways")}
        </h4>
        <ul className="mt-2 grid gap-2 text-sm">
          {takeaways.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-emerald-900/10 bg-white/60 px-3 py-2 dark:border-white/10 dark:bg-white/5"
            >
              {vi ? item.textVi : item.textEn}
            </li>
          ))}
        </ul>
      </section>
      {facts.length > 0 && (
        <section>
          <h4 className="font-bold">{t("learned")}</h4>
          <ul className="mt-2 grid max-h-56 gap-2 overflow-y-auto text-sm">
            {facts.map((fact) => (
              <li key={fact.id}>
                {vi ? fact.textVi : fact.textEn}{" "}
                <a
                  href={fact.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {t("source")}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        <Button className="min-h-11" onClick={onReplay}>
          <RotateCcwIcon aria-hidden />
          {t("playAgain")}
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link href={`/${locale}/animal/${animalSlug}`}>
            {t("backToAnimal")}
          </Link>
        </Button>
      </div>
    </div>
  );
}
