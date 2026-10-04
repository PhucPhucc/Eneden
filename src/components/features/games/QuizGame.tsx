"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import {
  chip,
  JournalHeading,
  PaperCard,
  ProgressBar,
  rubberStamp,
  StickerButton,
  stickerButton,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { getEarnedStampKeys } from "@/lib/gamification";
import { cn } from "@/lib/utils";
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
    return <p className="font-cute text-lg text-ink/70">{t("noQuestions")}</p>;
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
        <PaperCard className="flex flex-col items-center p-8 text-center">
          <motion.span
            initial={shouldReduce ? false : { rotate: -20, scale: 0.4 }}
            animate={{ rotate: -6, scale: 1 }}
            transition={{ type: "spring", stiffness: 240, damping: 12 }}
            className={cn(
              rubberStamp({ size: "lg" }),
              "size-28",
              passed ? "" : "border-paper-edge text-ink/70",
            )}
          >
            <span className="font-display text-3xl font-bold">
              {t("scoreValue", { score, total })}
            </span>
          </motion.span>

          <JournalHeading level={2} size="card" className="mt-5">
            {t("scoreTitle", { score, total })}
          </JournalHeading>
          <p
            className={cn(
              "font-cute mt-1 text-lg font-bold",
              passed ? "text-primary" : "text-stamp",
            )}
          >
            {passed ? t("scorePass") : t("scoreFail")}
          </p>

          {passed && !alreadyHasStamp && (
            <motion.p
              initial={shouldReduce ? false : { scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className={cn(chip({ variant: "solid" }), "mt-4")}
            >
              {t("stampAdded", { name: animalName })}
            </motion.p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <StickerButton type="button" onClick={handleRestart} raised={false}>
              {t("playAgain")}
            </StickerButton>
            <Link
              href={`/${locale}/animal/${animal.slug}`}
              className={stickerButton({ tone: "primary", size: "lg" })}
            >
              {t("backToDetail")}
            </Link>
          </div>
        </PaperCard>
      </motion.div>
    );
  }

  const question = locale === "vi" ? current.questionVi : current.questionEn;

  return (
    <PaperCard className="mx-auto max-w-2xl p-5 sm:p-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <span className={chip({ variant: "solid" })}>
          {t("progress", { current: index + 1, total })}
        </span>
        <ProgressBar
          value={index}
          max={total}
          label={t("progress", { current: index + 1, total })}
          className="w-32 sm:w-48"
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={shouldReduce ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={shouldReduce ? undefined : { opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
        >
          <JournalHeading level={2} size="section" className="mb-6">
            {question}
          </JournalHeading>

          <div className="grid gap-3 sm:grid-cols-2">
            {current.options.map((opt, i) => {
              const label = locale === "vi" ? opt.textVi : opt.textEn;
              const letter = OPTION_LETTERS[i] ?? String(i + 1);
              const isSelected = selected === i;
              const showResult = phase === "reveal";
              const showCorrect = showResult && opt.correct;
              const showWrong = showResult && isSelected && !opt.correct;

              return (
                <motion.button
                  key={i}
                  type="button"
                  disabled={phase !== "question"}
                  onClick={() => handleAnswer(i)}
                  aria-pressed={isSelected}
                  whileTap={
                    shouldReduce || phase !== "question"
                      ? undefined
                      : { scale: 0.96 }
                  }
                  animate={showWrong ? { x: [0, -8, 8, -5, 5, 0] } : {}}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition-colors disabled:cursor-default",
                    showCorrect
                      ? "border-primary bg-primary text-primary-foreground"
                      : showWrong
                        ? "border-stamp bg-(--badge-cr-bg) text-(--badge-cr-text)"
                        : showResult
                          ? "border-paper-edge text-ink/60"
                          : "border-ink bg-paper text-ink hover:-translate-y-0.5 hover:bg-accent/40",
                  )}
                >
                  <span className="font-cute flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-current">
                    {letter}
                  </span>
                  <span className="leading-snug">{label}</span>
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
                <p
                  role="status"
                  className={cn(
                    "font-cute mb-3 text-2xl font-bold",
                    isCorrect ? "text-primary" : "text-stamp",
                  )}
                >
                  {isCorrect ? t("correct") : t("incorrect")}
                </p>

                {/* Educational fact */}
                {factReveal && (
                  <div className="rounded-2xl bg-secondary/70 p-4 text-secondary-foreground">
                    <p className="font-cute mb-1 text-sm font-bold uppercase tracking-wide">
                      {t("factRevealLabel")}
                    </p>
                    <p className="text-sm leading-relaxed">{factReveal}</p>
                  </div>
                )}

                <StickerButton
                  type="button"
                  tone="accent"
                  size="lg"
                  onClick={handleNext}
                  className="mt-5 w-full"
                >
                  {isLastQuestion ? t("seeResult") : t("nextQuestion")}
                </StickerButton>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </PaperCard>
  );
}
