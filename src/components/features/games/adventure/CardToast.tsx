"use client";

import { BookOpenIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
import type { GameCard } from "@/types/game";

/** One-sentence card that slides in without stopping play. */
export function CardToast({
  card,
  locale,
}: {
  card: GameCard | null;
  locale: Locale;
}) {
  const t = useTranslations("game.adventure");
  const reduce = useReducedMotion();
  const vi = locale === "vi";
  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-x-3 top-3 z-10 flex justify-center"
    >
      <AnimatePresence mode="wait">
        {card && (
          <motion.div
            key={card.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex max-w-lg items-start gap-3 rounded-2xl border border-white/40 bg-emerald-950/85 px-4 py-3 text-white shadow-xl backdrop-blur-md"
          >
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-amber-300 text-emerald-950">
              <BookOpenIcon aria-hidden className="size-4" />
            </span>
            <span>
              <span className="block text-xs font-semibold text-amber-200">
                {t("newCard")} · {vi ? card.titleVi : card.titleEn}
              </span>
              <span className="block text-sm leading-snug">
                {vi ? card.textVi : card.textEn}
              </span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
