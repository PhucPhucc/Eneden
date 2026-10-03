"use client";

import {
  BookOpenIcon,
  LockIcon,
  RotateCcwIcon,
  SproutIcon,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { GameCard, Takeaway } from "@/types/game";

/** End screen: what happened, the cards collected, and what to do next. */
export function FieldNotebook({
  success,
  title,
  summary,
  cards,
  collected,
  takeaways,
  locale,
  animalSlug,
  onReplay,
}: {
  success: boolean;
  title: string;
  summary: string;
  cards: GameCard[];
  collected: string[];
  takeaways: Takeaway[];
  locale: Locale;
  animalSlug: string;
  onReplay: () => void;
}) {
  const t = useTranslations("game.adventure");
  const vi = locale === "vi";
  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-semibold text-emerald-700 dark:text-amber-300">
          {success ? t("success") : t("tryAgain")}
        </p>
        <h3 className="font-display text-2xl font-bold sm:text-3xl">{title}</h3>
        <p className="mt-1 text-sm">{summary}</p>
        {success && (
          <p className="mt-1 text-sm font-semibold">{t("recorded")}</p>
        )}
      </div>
      <section>
        <h4 className="flex items-center gap-2 font-bold">
          <BookOpenIcon aria-hidden className="size-4" />
          {t("notebook", { count: collected.length, total: cards.length })}
        </h4>
        <ul className="mt-2 grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {cards.map((card) => {
            const open = collected.includes(card.id);
            return (
              <li
                key={card.id}
                className="rounded-xl border border-emerald-900/10 bg-white/70 p-3 text-sm dark:border-white/10 dark:bg-white/5"
              >
                {open ? (
                  <>
                    <p className="font-semibold">
                      {vi ? card.titleVi : card.titleEn}
                    </p>
                    <p className="mt-0.5 leading-snug">
                      {vi ? card.textVi : card.textEn}
                    </p>
                    <a
                      href={card.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-xs font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      {t("source")}
                    </a>
                  </>
                ) : (
                  <p className="flex items-center gap-2 opacity-60">
                    <LockIcon aria-hidden className="size-4" />
                    {t("locked")}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h4 className="flex items-center gap-2 font-bold">
          <SproutIcon aria-hidden className="size-4" />
          {t("takeaways")}
        </h4>
        <ul className="mt-2 grid list-disc gap-1 pl-5 text-sm">
          {takeaways.map((item) => (
            <li key={item.id}>{vi ? item.textVi : item.textEn}</li>
          ))}
        </ul>
      </section>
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
