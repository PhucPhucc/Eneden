"use client";

import { CheckIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import {
  type KnowledgeResult,
  scoreKnowledgeCheck,
} from "@/lib/game-knowledge-check";
import { cn } from "@/lib/utils";
import type { KnowledgeQuestion } from "@/types/game";

export function KnowledgeCheck({
  questions,
  locale,
  onFinish,
}: {
  questions: KnowledgeQuestion[];
  locale: Locale;
  onFinish: (result: KnowledgeResult) => void;
}) {
  const t = useTranslations("game.strategy");
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [index, setIndex] = useState(0);
  const question = questions[index];
  const choice = answers[index];
  const vi = locale === "vi";
  const last = index === questions.length - 1;

  return (
    <div className="grid gap-4">
      <div>
        <p className="text-sm font-semibold text-emerald-700 dark:text-amber-300">
          {t("questionProgress", {
            current: index + 1,
            total: questions.length,
          })}
        </p>
        <h3 className="mt-1 font-display text-xl font-bold">
          {vi ? question.questionVi : question.questionEn}
        </h3>
      </div>
      <div className="grid gap-2" role="group">
        {question.options.map((option, i) => {
          const picked = choice === i;
          const reveal = choice !== undefined;
          return (
            <button
              key={i}
              type="button"
              disabled={reveal}
              onClick={() =>
                setAnswers((old) => {
                  const next = [...old];
                  next[index] = i;
                  return next;
                })
              }
              className={cn(
                "flex min-h-12 items-center gap-3 rounded-2xl border border-emerald-900/15 bg-white/70 px-4 py-2 text-left text-sm font-semibold transition-colors hover:border-emerald-700 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none disabled:cursor-default dark:border-white/15 dark:bg-white/5",
                reveal &&
                  option.correct &&
                  "border-emerald-600 bg-emerald-100 dark:border-emerald-300 dark:bg-emerald-900/50",
                reveal &&
                  picked &&
                  !option.correct &&
                  "border-red-500 bg-red-50 dark:border-red-400 dark:bg-red-950/40",
              )}
            >
              <span className="flex-1">
                {vi ? option.textVi : option.textEn}
              </span>
              {reveal && option.correct && (
                <CheckIcon aria-hidden className="size-5 text-emerald-700" />
              )}
              {reveal && picked && !option.correct && (
                <XIcon aria-hidden className="size-5 text-red-600" />
              )}
            </button>
          );
        })}
      </div>
      {choice !== undefined && (
        <div aria-live="polite" className="grid gap-3">
          <p className="font-bold">
            {question.options[choice].correct ? t("correct") : t("incorrect")}
          </p>
          <p className="text-sm leading-relaxed">
            {vi ? question.factRevealVi : question.factRevealEn}
          </p>
          <Button
            className="min-h-11"
            onClick={() =>
              last
                ? onFinish(scoreKnowledgeCheck(questions, answers))
                : setIndex(index + 1)
            }
          >
            {last ? t("finish") : t("next")}
          </Button>
        </div>
      )}
    </div>
  );
}
