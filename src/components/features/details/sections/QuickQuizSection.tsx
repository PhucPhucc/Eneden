"use client";

import {
  ArrowRightIcon,
  CheckIcon,
  Gamepad2Icon,
  LightbulbIcon,
  PuzzleIcon,
  RotateCcwIcon,
  TrophyIcon,
  XIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import type { AnimalQuickQuestion } from "@/types/animal";

import { ChapterHeading, JournalSection, localized } from "./JournalChrome";

interface QuickQuizSectionProps {
  questions: AnimalQuickQuestion[];
  locale: Locale;
  gameHref: string;
  index: number;
  onComplete: () => void;
}

const CONFETTI_COLORS = [
  "bg-accent",
  "bg-primary",
  "bg-stamp",
  "bg-chart-3",
  "bg-secondary",
];
const CONFETTI = Array.from({ length: 14 }, (_, piece) => {
  const angle = (piece / 14) * Math.PI * 2;
  const distance = 70 + (piece % 3) * 24;
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 30,
    rotate: piece * 47,
    color: CONFETTI_COLORS[piece % CONFETTI_COLORS.length],
  };
});

function Confetti() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 motion-reduce:hidden"
    >
      {CONFETTI.map((piece, pieceIndex) => (
        <motion.span
          key={pieceIndex}
          className={cn("absolute size-2.5 rounded-sm", piece.color)}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
          animate={{
            x: piece.x,
            y: [0, piece.y, piece.y + 60],
            opacity: [1, 1, 0],
            rotate: piece.rotate,
            scale: 1,
          }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      ))}
    </span>
  );
}

export function QuickQuizSection({
  questions,
  locale,
  gameHref,
  index,
  onComplete,
}: QuickQuizSectionProps) {
  const t = useTranslations("details.journal.quiz");
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) onComplete();
  }, [finished, onComplete]);

  if (!questions.length) return null;

  const question = questions[current];
  const answered = selected !== null;
  const isCorrect = answered && question.options[selected].correct;
  const explanation = localized(
    locale,
    question.explanationVi,
    question.explanationEn,
  );
  const isLast = current === questions.length - 1;

  const choose = (optionIndex: number) => {
    if (answered) return;
    setSelected(optionIndex);
    if (question.options[optionIndex].correct) setScore((value) => value + 1);
  };

  const next = () => {
    if (isLast) {
      setFinished(true);
      return;
    }
    setCurrent((value) => value + 1);
    setSelected(null);
  };

  const restart = () => {
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  const resultMessage =
    score === questions.length
      ? t("resultPerfect")
      : score * 2 >= questions.length
        ? t("resultGood")
        : t("resultRetry");

  return (
    <JournalSection chapter="quiz" className="bg-primary/8">
      <ChapterHeading
        id="journal-quiz-heading"
        index={index}
        icon={PuzzleIcon}
        title={t("title")}
        hint={t("hint")}
      />

      <div className="relative mx-auto max-w-3xl rounded-3xl border-2 border-ink bg-paper-card p-5 shadow-[6px_6px_0_0_var(--ink)] sm:p-8">
        <AnimatePresence mode="wait">
          {finished ? (
            <motion.div
              key="result"
              role="status"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="relative flex flex-col items-center gap-4 py-4 text-center"
            >
              {score === questions.length ? <Confetti /> : null}
              <motion.span
                initial={{ rotate: -20, scale: 0.4 }}
                animate={{ rotate: -6, scale: 1 }}
                transition={{ type: "spring", stiffness: 240, damping: 12 }}
                className="flex size-20 items-center justify-center rounded-full border-4 border-double border-stamp text-stamp"
              >
                <TrophyIcon className="size-9" aria-hidden />
              </motion.span>
              <p className="font-display text-3xl font-bold text-ink">
                {t("result", { score, total: questions.length })}
              </p>
              <p className="font-cute max-w-md text-lg text-ink/80">
                {resultMessage}
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={restart}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper-card px-4 py-2 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5"
                >
                  <RotateCcwIcon className="size-4" aria-hidden />
                  {t("retry")}
                </button>
                <Link
                  href={gameHref}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-[3px_3px_0_0_var(--ink)] transition-transform hover:-translate-y-0.5"
                >
                  <Gamepad2Icon className="size-4" aria-hidden />
                  {t("playFull")}
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25 }}
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="font-cute rounded-full bg-accent px-3 py-0.5 text-sm font-bold text-ink">
                  {t("progress", {
                    index: current + 1,
                    total: questions.length,
                  })}
                </span>
                <div className="flex gap-1" aria-hidden>
                  {questions.map((_, dot) => (
                    <span
                      key={dot}
                      className={cn(
                        "h-1.5 w-6 rounded-full",
                        dot <= current ? "bg-primary" : "bg-paper-edge",
                      )}
                    />
                  ))}
                </div>
              </div>

              <p
                id="journal-quiz-question"
                className="font-display text-2xl leading-snug font-bold text-ink md:text-3xl"
              >
                {localized(locale, question.questionVi, question.questionEn)}
              </p>

              <div
                role="group"
                aria-labelledby="journal-quiz-question"
                className="mt-6 grid gap-3 sm:grid-cols-2"
              >
                {question.options.map((option, optionIndex) => {
                  const isSelected = selected === optionIndex;
                  const showCorrect = answered && option.correct;
                  const showWrong = isSelected && !option.correct;
                  return (
                    <motion.button
                      key={optionIndex}
                      type="button"
                      onClick={() => choose(optionIndex)}
                      disabled={answered}
                      aria-pressed={isSelected}
                      whileTap={answered ? undefined : { scale: 0.96 }}
                      animate={showWrong ? { x: [0, -8, 8, -5, 5, 0] } : {}}
                      transition={{ duration: 0.4 }}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition-colors",
                        showCorrect
                          ? "border-primary bg-primary text-primary-foreground"
                          : showWrong
                            ? "border-stamp bg-(--badge-cr-bg) text-(--badge-cr-text)"
                            : answered
                              ? "border-paper-edge text-ink/50"
                              : "border-ink bg-paper text-ink hover:-translate-y-0.5 hover:bg-accent/40",
                      )}
                    >
                      <span className="font-cute flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-current">
                        {showCorrect ? (
                          <CheckIcon className="size-4" aria-hidden />
                        ) : showWrong ? (
                          <XIcon className="size-4" aria-hidden />
                        ) : (
                          String.fromCharCode(65 + optionIndex)
                        )}
                      </span>
                      {localized(locale, option.textVi, option.textEn)}
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence>
                {answered ? (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
                  >
                    {isCorrect ? <Confetti /> : null}
                    <div role="status" className="flex-1">
                      <p
                        className={cn(
                          "font-cute text-2xl font-bold",
                          isCorrect ? "text-primary" : "text-stamp",
                        )}
                      >
                        {isCorrect ? t("correct") : t("incorrect")}
                      </p>
                      {explanation ? (
                        <p className="mt-2 flex gap-2 rounded-2xl bg-secondary/70 p-3 text-sm leading-relaxed text-secondary-foreground">
                          <LightbulbIcon
                            className="mt-0.5 size-4 shrink-0"
                            aria-hidden
                          />
                          <span>
                            <span className="font-semibold">
                              {t("explanation")}:{" "}
                            </span>
                            {explanation}
                          </span>
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={next}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border-2 border-ink bg-accent px-5 py-2 text-sm font-bold text-ink shadow-[3px_3px_0_0_var(--ink)] transition-transform hover:-translate-y-0.5"
                    >
                      {isLast ? t("finish") : t("next")}
                      <ArrowRightIcon className="size-4" aria-hidden />
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </JournalSection>
  );
}
