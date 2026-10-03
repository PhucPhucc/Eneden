"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import type { Locale } from "@/i18n/config";
import { getEarnedStampKeys } from "@/lib/gamification";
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
  factRevealVi?: string;
  factRevealEn?: string;
}

interface QuizGameProps {
  animal: Animal;
  locale: Locale;
  /** Records the win; GameRouter owns Passport progress. */
  onComplete: () => void;
}

function parseQuestions(config: Record<string, unknown>): QuizQuestion[] {
  let raw: unknown = config.questions;

  // FireCMS keyValue:true stores complex values as JSON strings
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      return [];
    }
  }

  if (Array.isArray(raw)) return raw as QuizQuestion[];

  // Firebase Console sometimes creates arrays as maps with numeric keys
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const entries = Object.entries(raw as Record<string, unknown>);
    if (entries.length > 0 && entries.every(([k]) => !isNaN(Number(k)))) {
      return entries
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([, v]) => v as QuizQuestion);
    }
  }

  return [];
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

type GamePhase = "question" | "reveal" | "result";

export function QuizGame({ animal, locale, onComplete }: QuizGameProps) {
  const t = useTranslations("game");
  const shouldReduce = useReducedMotion();
  // Read once on mount so the "stamp added" note still shows after this win.
  const [alreadyHasStamp] = useState(() =>
    getEarnedStampKeys(useUserStore.getState().events).has(
      `game:${animal.slug}`,
    ),
  );

  const questions = useMemo(
    () => parseQuestions(animal.miniGame.config),
    [animal.miniGame.config],
  );

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [phase, setPhase] = useState<GamePhase>("question");

  const current = questions[index];
  const total = questions.length;

  if (total === 0) {
    return <p className="text-sm text-muted-foreground">{t("noQuestions")}</p>;
  }

  const isLastQuestion = index + 1 >= total;
  const isCorrect =
    selected !== null && (current.options[selected]?.correct ?? false);
  const factReveal =
    locale === "vi" ? current.factRevealVi : current.factRevealEn;

  const handleAnswer = (optionIndex: number) => {
    if (phase !== "question") return;
    const correct = current.options[optionIndex]?.correct ?? false;
    setSelected(optionIndex);
    if (correct) setScore((s) => s + 1);
    setPhase("reveal");
  };

  const handleNext = () => {
    const finalScore = score + (isCorrect ? 0 : 0); // already accumulated
    if (isLastQuestion) {
      const passed = finalScore >= Math.ceil(total * 0.6);
      if (passed) {
        onComplete();
      }
      setPhase("result");
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setPhase("question");
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setScore(0);
    setSelected(null);
    setPhase("question");
  };

  if (phase === "result") {
    const passed = score >= Math.ceil(total * 0.6);
    const animalName = locale === "vi" ? animal.nameVi : animal.nameEn;

    return (
      <motion.div
        key="result"
        initial={shouldReduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-md"
      >
        <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          {/* Score ring */}
          <div className="relative mx-auto mb-5 size-28">
            <svg className="size-full -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="15.9"
                fill="none"
                className="stroke-muted"
                strokeWidth="2.5"
              />
              <circle
                cx="18"
                cy="18"
                r="15.9"
                fill="none"
                className={passed ? "stroke-green-500" : "stroke-amber-500"}
                strokeWidth="2.5"
                strokeDasharray={`${(score / total) * 100} 100`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-display text-3xl font-bold text-foreground">
                {score}/{total}
              </span>
            </div>
          </div>

          <p className="font-display mb-1 text-lg font-semibold text-foreground">
            {t("scoreTitle", { score, total })}
          </p>
          <p
            className={`text-sm font-medium ${passed ? "text-green-600" : "text-amber-600"}`}
          >
            {passed ? t("scorePass") : t("scoreFail")}
          </p>

          {passed && !alreadyHasStamp && (
            <motion.div
              initial={shouldReduce ? false : { scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-medium text-amber-800"
            >
              {t("stampAdded", { name: animalName })}
            </motion.div>
          )}

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={handleRestart}
              className="rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
            >
              {t("playAgain")}
            </button>
            <Link
              href={`/${locale}/animal/${animal.slug}`}
              className="rounded-xl bg-primary px-5 py-2.5 text-center text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              {t("backToDetail")}
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  const question = locale === "vi" ? current.questionVi : current.questionEn;
  const progressPct = (index / total) * 100;
  const progressLabel = `${Math.round(progressPct)}%`;

  return (
    <div className="mx-auto max-w-2xl">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
          <span>{t("progress", { current: index + 1, total })}</span>
          <span>{progressLabel}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={shouldReduce ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={shouldReduce ? undefined : { opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
        >
          {/* Question */}
          <p className="font-display mb-6 text-lg font-semibold leading-snug text-foreground sm:text-xl">
            {question}
          </p>

          {/* Options */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {current.options.map((opt, i) => {
              const label = locale === "vi" ? opt.textVi : opt.textEn;
              const letter = OPTION_LETTERS[i] ?? String(i + 1);
              const isSelected = selected === i;
              const showResult = phase === "reveal";

              let stateClass =
                "border-border bg-card hover:border-primary/60 hover:bg-primary/5";
              let letterClass = "bg-muted text-muted-foreground";

              if (showResult) {
                if (opt.correct) {
                  stateClass = "border-green-500 bg-green-50";
                  letterClass = "bg-green-500 text-white";
                } else if (isSelected && !opt.correct) {
                  stateClass = "border-red-400 bg-red-50";
                  letterClass = "bg-red-400 text-white";
                } else {
                  stateClass = "border-border bg-card opacity-50";
                }
              }

              return (
                <motion.button
                  key={i}
                  type="button"
                  disabled={phase !== "question"}
                  onClick={() => handleAnswer(i)}
                  whileTap={
                    shouldReduce || phase !== "question"
                      ? undefined
                      : { scale: 0.98 }
                  }
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left text-sm ring-0 transition-all duration-200 disabled:cursor-default ${stateClass}`}
                >
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors ${letterClass}`}
                  >
                    {letter}
                  </span>
                  <span className="leading-snug text-foreground">{label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Fact reveal */}
          <AnimatePresence>
            {phase === "reveal" && (
              <motion.div
                initial={shouldReduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="mt-5"
              >
                {/* Answer feedback banner */}
                <div
                  className={`mb-3 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium ${
                    isCorrect
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  <span>{isCorrect ? "✓" : "✗"}</span>
                  <span>{isCorrect ? t("correct") : t("incorrect")}</span>
                </div>

                {/* Educational fact */}
                {factReveal && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-amber-700">
                      {t("factRevealLabel")}
                    </p>
                    <p className="text-sm leading-relaxed text-amber-900">
                      {factReveal}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  className="mt-4 w-full rounded-xl bg-primary py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  {isLastQuestion ? t("seeResult") : t("nextQuestion")}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
