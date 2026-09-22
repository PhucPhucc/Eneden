"use client";

import { CheckIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import type { Locale } from "@/i18n/config";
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
  let cls =
    "border-border bg-card text-muted-foreground opacity-50 cursor-default";

  if (isMatched) {
    cls =
      "border-green-400 bg-green-50 text-green-800 opacity-60 cursor-default";
  } else if (isWrong) {
    cls = "border-red-400 bg-red-50 text-red-800 cursor-pointer";
  } else if (isSelected) {
    cls =
      "border-primary bg-primary/10 text-foreground shadow-sm ring-1 ring-primary/30 cursor-pointer";
  } else if (isActive) {
    cls =
      "border-border bg-card text-foreground hover:border-primary/50 hover:bg-primary/5 cursor-pointer";
  }

  return (
    <motion.button
      type="button"
      disabled={isMatched}
      onClick={onClick}
      animate={isWrong ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      className={`flex h-full min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border p-3 text-center text-sm leading-snug transition-colors duration-200 ${cls}`}
    >
      {isMatched && <CheckIcon className="size-3.5 shrink-0 text-green-600" />}
      <span>{label}</span>
    </motion.button>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

interface MatchingGameProps {
  animal: Animal;
  locale: Locale;
  onComplete?: () => void;
}

export function MatchingGame({
  animal,
  locale,
  onComplete,
}: MatchingGameProps) {
  const t = useTranslations("matching");
  const shouldReduce = useReducedMotion();
  const completeAnimalGame = useUserStore((s) => s.completeAnimalGame);
  const hasStamp = useUserStore((s) => s.hasStamp);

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

  const stampId = `matching_${animal.slug.replace(/-/g, "_")}`;
  const alreadyHasStamp = hasStamp(stampId);
  const total = pairs.length;

  if (total === 0) {
    return <p className="text-sm text-muted-foreground">{t("noPairs")}</p>;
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
          if (onComplete) onComplete();
          else {
            completeAnimalGame({
              animalSlug: animal.slug,
              gameType: "matching",
            });
          }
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
        <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <div className="mb-3 text-5xl" aria-hidden="true">
            {CELEBRATION_EMOJI}
          </div>
          <p className="font-display text-2xl font-bold text-foreground">
            {t("allMatched")}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("mistakesCount", { count: mistakes })}
          </p>

          {!alreadyHasStamp && (
            <motion.div
              initial={shouldReduce ? false : { scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 }}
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

  // ── Game board ───────────────────────────────────────────────────────────────

  const progressLabel = `${matched.size}/${total}`;

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header row */}
      <div className="mb-4 flex items-start justify-between gap-4">
        <p className="text-sm text-muted-foreground">{t("instruction")}</p>
        <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          {progressLabel}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full bg-primary"
          animate={{ width: `${(matched.size / total) * 100}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>

      {/* Row-based grid: left/right cards share each row height */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        <p className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {t("leftLabel")}
        </p>
        <p className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {t("rightLabel")}
        </p>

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
            className="mt-4 text-center text-xs font-medium text-primary"
          >
            {t("hint")}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
