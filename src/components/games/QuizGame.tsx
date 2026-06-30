"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import type { Locale } from "@/i18n/config";
import { useUserStore } from "@/store/userStore";
import type { Animal } from "@/types/animal";

interface QuizOption {
  textVi: string;
  textEn: string;
  correct: boolean;
}

interface QuizQuestion {
  questionVi: string;
  questionEn: string;
  options: QuizOption[];
}

interface QuizGameProps {
  animal: Animal;
  locale: Locale;
}

function parseQuestions(config: Record<string, unknown>): QuizQuestion[] {
  const raw = config.questions;
  if (!Array.isArray(raw)) return [];
  return raw as QuizQuestion[];
}

export function QuizGame({ animal, locale }: QuizGameProps) {
  const t = useTranslations("game");
  const shouldReduce = useReducedMotion();
  const addStamp = useUserStore((s) => s.addStamp);

  const questions = useMemo(
    () => parseQuestions(animal.miniGame.config),
    [animal.miniGame.config],
  );

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const current = questions[index];
  const total = questions.length;

  if (total === 0) {
    return <p className="text-sm text-muted-foreground">{t("noQuestions")}</p>;
  }

  const handleAnswer = (optionIndex: number) => {
    if (selected !== null) return;
    setSelected(optionIndex);
    const correct = current.options[optionIndex]?.correct ?? false;
    if (correct) setScore((s) => s + 1);

    setTimeout(() => {
      const finalScore = score + (correct ? 1 : 0);
      if (index + 1 >= total) {
        setFinished(true);
        if (finalScore >= Math.ceil(total * 0.6)) {
          addStamp(`quiz_${animal.slug.replace(/-/g, "_")}`);
        }
      } else {
        setIndex((i) => i + 1);
        setSelected(null);
      }
    }, 900);
  };

  if (finished) {
    const passed = score >= Math.ceil(total * 0.6);
    return (
      <motion.div
        initial={shouldReduce ? false : { opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl border border-border bg-card p-8 text-center"
      >
        <p className="font-display text-3xl font-bold text-foreground">
          {score}/{total}
        </p>
        <p className="mt-2 text-muted-foreground">
          {passed ? t("scorePass") : t("scoreFail")}
        </p>
        <button
          type="button"
          onClick={() => {
            setIndex(0);
            setScore(0);
            setSelected(null);
            setFinished(false);
          }}
          className="mt-6 rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {t("playAgain")}
        </button>
      </motion.div>
    );
  }

  const question = locale === "vi" ? current.questionVi : current.questionEn;

  return (
    <div className="mx-auto max-w-2xl">
      <p className="mb-4 text-sm text-muted-foreground">
        {t("progress", { current: index + 1, total })}
      </p>
      <h3 className="font-display mb-6 text-xl font-semibold text-foreground">
        {question}
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {current.options.map((opt, i) => {
          const label = locale === "vi" ? opt.textVi : opt.textEn;
          const isSelected = selected === i;
          const showResult = selected !== null;
          const isCorrect = opt.correct;

          let ring = "ring-border hover:ring-primary";
          if (showResult && isSelected && isCorrect)
            ring = "ring-green-500 bg-green-50";
          if (showResult && isSelected && !isCorrect)
            ring = "ring-red-500 bg-red-50";
          if (showResult && !isSelected && isCorrect) ring = "ring-green-300";

          return (
            <motion.button
              key={i}
              type="button"
              disabled={selected !== null}
              onClick={() => handleAnswer(i)}
              whileTap={shouldReduce ? undefined : { scale: 0.98 }}
              className={`rounded-xl border border-border bg-card p-4 text-left text-sm ring-2 ${ring} transition-colors disabled:cursor-default`}
            >
              {label}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
