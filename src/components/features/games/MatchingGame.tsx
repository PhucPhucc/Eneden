"use client";

import { CheckIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import {
  chip,
  Eyebrow,
  INK_SHADOW,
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

// ─── Types ────────────────────────────────────────────────────────────────────

interface RawPair {
  leftVi: string;
  leftEn: string;
  rightVi: string;
  rightEn: string;
}

interface MatchingPair extends RawPair {
  id: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CELEBRATION_EMOJI = "🎉";

function parsePairs(config: Record<string, unknown>): MatchingPair[] {
  let raw: unknown = config.pairs;

  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      return [];
    }
  }

  if (Array.isArray(raw)) {
    return (raw as RawPair[]).map((p, i) => ({ ...p, id: i }));
  }

  // Firebase Console numeric-key map fallback
  if (raw && typeof raw === "object") {
    const entries = Object.entries(raw as Record<string, unknown>);
    if (entries.length > 0 && entries.every(([k]) => !isNaN(Number(k)))) {
      return entries
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([, v], i) => ({ ...(v as RawPair), id: i }));
    }
  }

  return [];
}

function shuffleIndices(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j] as number, arr[i] as number];
  }
  return arr;
}

// ─── Sub-components ────────────────────────────────────────────────────────────

interface CardProps {
  label: string;
  isMatched: boolean;
  isSelected: boolean;
  isWrong: boolean;
  isActive: boolean;
  onClick: () => void;
}

function MatchCard({
  label,
  isMatched,
  isSelected,
  isWrong,
  isActive,
  onClick,
}: CardProps) {
  let cls = "cursor-default border-paper-edge bg-paper-card text-ink/60";

  if (isMatched) {
    cls = "cursor-default border-primary bg-primary text-primary-foreground";
  } else if (isWrong) {
    cls =
      "cursor-pointer border-stamp bg-(--badge-cr-bg) text-(--badge-cr-text)";
  } else if (isSelected) {
    cls = cn(
      "-rotate-1 cursor-pointer border-ink bg-accent text-ink",
      INK_SHADOW.sm,
    );
  } else if (isActive) {
    cls =
      "cursor-pointer border-ink bg-paper text-ink hover:-translate-y-0.5 hover:bg-accent/40";
  }

  return (
    <motion.button
      type="button"
      disabled={isMatched}
      onClick={onClick}
      animate={isWrong ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      className={cn(
        "flex h-full min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border-2 p-3 text-center text-sm leading-snug font-semibold transition-all duration-200",
        cls,
      )}
    >
      {isMatched && <CheckIcon className="size-4 shrink-0" strokeWidth={3} />}
      <span>{label}</span>
    </motion.button>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

interface MatchingGameProps {
  animal: Animal;
  locale: Locale;
  /** Records the win; GameRouter owns Passport progress. */
  onComplete: () => void;
}

export function MatchingGame({
  animal,
  locale,
  onComplete,
}: MatchingGameProps) {
  const t = useTranslations("matching");
  const shouldReduce = useReducedMotion();
  // Read once on mount so the "stamp added" note still shows after this win.
  const [alreadyHasStamp] = useState(() =>
    getEarnedStampKeys(useUserStore.getState().events).has(
      `game:${animal.slug}`,
    ),
  );

  const pairs = useMemo(
    () => parsePairs(animal.miniGame.config),
    [animal.miniGame.config],
  );

  const [rightOrder] = useState<number[]>(() => shuffleIndices(pairs.length));
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [wrongLeft, setWrongLeft] = useState<number | null>(null);
  const [wrongRight, setWrongRight] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [mistakes, setMistakes] = useState(0);

  const total = pairs.length;

  if (total === 0) {
    return <p className="font-cute text-lg text-ink/70">{t("noPairs")}</p>;
  }

  // ── Handlers ────────────────────────────────────────────────────────────────

  function handleLeftClick(id: number) {
    if (matched.has(id) || wrongLeft !== null) return;
    setSelectedLeft((prev) => (prev === id ? null : id));
  }

  function handleRightClick(id: number) {
    if (matched.has(id) || selectedLeft === null || wrongLeft !== null) return;

    if (selectedLeft === id) {
      // Correct match
      const next = new Set(matched);
      next.add(id);
      setMatched(next);
      setSelectedLeft(null);

      if (next.size === total) {
        setTimeout(() => {
          onComplete();
          setFinished(true);
        }, 500);
      }
    } else {
      // Wrong match
      setMistakes((m) => m + 1);
      setWrongLeft(selectedLeft);
      setWrongRight(id);
      setTimeout(() => {
        setWrongLeft(null);
        setWrongRight(null);
        setSelectedLeft(null);
      }, 700);
    }
  }

  function handleRestart() {
    setSelectedLeft(null);
    setMatched(new Set());
    setWrongLeft(null);
    setWrongRight(null);
    setFinished(false);
    setMistakes(0);
  }

  // ── Result screen ────────────────────────────────────────────────────────────

  if (finished) {
    const animalName = locale === "vi" ? animal.nameVi : animal.nameEn;
    return (
      <motion.div
        initial={shouldReduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-md"
      >
        <PaperCard className="flex flex-col items-center p-8 text-center">
          <motion.span
            aria-hidden="true"
            initial={shouldReduce ? false : { rotate: -20, scale: 0.4 }}
            animate={{ rotate: -6, scale: 1 }}
            transition={{ type: "spring", stiffness: 240, damping: 12 }}
            className={cn(rubberStamp({ size: "lg" }), "text-4xl")}
          >
            {CELEBRATION_EMOJI}
          </motion.span>
          <JournalHeading level={2} size="card" className="mt-5">
            {t("allMatched")}
          </JournalHeading>
          <p className="font-cute mt-1 text-lg text-ink/70">
            {t("mistakesCount", { count: mistakes })}
          </p>

          {!alreadyHasStamp && (
            <motion.div
              initial={shouldReduce ? false : { scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className={cn(chip({ variant: "solid" }), "mt-4")}
            >
              {t("stampAdded", { name: animalName })}
            </motion.div>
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

  // ── Game board ───────────────────────────────────────────────────────────────

  const progressLabel = `${matched.size}/${total}`;

  return (
    <PaperCard className="mx-auto max-w-2xl p-5 sm:p-8">
      {/* Header row */}
      <div className="mb-4 flex items-start justify-between gap-4">
        <p className="font-cute text-lg text-ink/80">{t("instruction")}</p>
        <span className={cn(chip({ variant: "solid" }), "shrink-0")}>
          {progressLabel}
        </span>
      </div>

      <ProgressBar
        value={matched.size}
        max={total}
        label={t("instruction")}
        className="mb-6 w-full"
      />

      {/* Row-based grid: left/right cards share each row height */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        <Eyebrow tone="muted" className="mb-1 text-center text-xs">
          {t("leftLabel")}
        </Eyebrow>
        <Eyebrow tone="muted" className="mb-1 text-center text-xs">
          {t("rightLabel")}
        </Eyebrow>

        {pairs.map((pair, rowIndex) => {
          const rightId = rightOrder[rowIndex];
          if (rightId === undefined) return null;
          const rightPair = pairs[rightId];
          if (!rightPair) return null;

          return (
            <motion.div
              key={pair.id}
              layout
              className="col-span-2 grid grid-cols-2 gap-3 items-stretch"
            >
              <MatchCard
                label={locale === "vi" ? pair.leftVi : pair.leftEn}
                isMatched={matched.has(pair.id)}
                isSelected={selectedLeft === pair.id}
                isWrong={wrongLeft === pair.id}
                isActive={true}
                onClick={() => handleLeftClick(pair.id)}
              />
              <MatchCard
                label={locale === "vi" ? rightPair.rightVi : rightPair.rightEn}
                isMatched={matched.has(rightId)}
                isSelected={false}
                isWrong={wrongRight === rightId}
                isActive={selectedLeft !== null && !matched.has(rightId)}
                onClick={() => handleRightClick(rightId)}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Contextual hint */}
      <AnimatePresence>
        {selectedLeft !== null && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="font-cute mt-4 text-center text-base font-bold text-primary"
          >
            {t("hint")}
          </motion.p>
        )}
      </AnimatePresence>
    </PaperCard>
  );
}
