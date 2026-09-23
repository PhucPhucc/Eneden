"use client";

import {
  BookOpen,
  CheckCircle2,
  CircleDot,
  Keyboard,
  Leaf,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { buildAnimalStampId } from "@/lib/gamification";
import {
  type ActiveFallingWord,
  calculateTypingScore,
  isTypingGameWon,
  matchActiveWord,
  normalizeTypingInput,
  parseTypingGameConfig,
} from "@/lib/typing-game";
import { useUserStore } from "@/store/userStore";
import type { Animal } from "@/types/animal";
import type {
  GameModuleProps,
  TypingGameWord,
  TypingWordCategory,
} from "@/types/game";

// ─── Constants & Configurations ────────────────────────────────────────────────

const GAME_HEIGHT = 440;
const COLS = 5;
const DANGER_THRESHOLD_PCT = 74;
const BASE_SPEED = 28;
const MAX_SPEED = 68;
const FALL_TICK_MS = 16;
const SPAWN_INTERVAL_MS = 2000;

const CATEGORY_COLORS: Record<TypingWordCategory, string> = {
  habitat: "border-emerald-400/40 bg-emerald-500/20 text-emerald-200",
  food: "border-amber-400/40 bg-amber-500/20 text-amber-200",
  behavior: "border-sky-400/40 bg-sky-500/20 text-sky-200",
  threat: "border-rose-400/40 bg-rose-500/20 text-rose-200",
  misc: "border-teal-400/40 bg-teal-500/20 text-teal-200",
};

// ─── Sound Feedback ────────────────────────────────────────────────────────────

function playAudioBeep(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.12,
) {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
    osc.onended = () => ctx.close();
  } catch {
    // SSR or muted environment
  }
}

// ─── Sub-components for Unified UI ─────────────────────────────────────────────

function HudValue({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-emerald-950/10 px-2.5 py-1 text-center dark:bg-emerald-100/10 sm:min-w-16">
      <span className="font-mono text-xs font-bold sm:text-sm">{value}</span>
      <span className="text-[10px] uppercase tracking-wider opacity-75">
        {label}
      </span>
    </div>
  );
}

function IntroRule({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-950/10 bg-white/70 p-3 dark:border-white/10 dark:bg-white/5">
      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-amber-300 text-emerald-950">
        {icon}
      </span>
      <span className="text-xs font-medium sm:text-sm">{text}</span>
    </div>
  );
}

function ResultValue({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-emerald-950/10 bg-white/70 p-3 text-center dark:border-white/10 dark:bg-white/5">
      <p className="font-mono text-xl font-bold sm:text-2xl">{value}</p>
      <p className="mt-0.5 text-xs text-emerald-950/70 dark:text-emerald-50/70">
        {label}
      </p>
    </div>
  );
}

// ─── Main Game Component ───────────────────────────────────────────────────────

export function TypingGame({
  animal,
  game,
  locale,
  onComplete,
}: Partial<GameModuleProps> & {
  animal: Animal;
  locale: Locale;
  config?: Record<string, unknown>;
}) {
  const t = useTranslations("game.typing");
  const completeAnimalGame = useUserStore((s) => s.completeAnimalGame);
  const hasStamp = useUserStore((s) => s.hasStamp);

  const effectiveConfig = useMemo(() => {
    const raw = game?.config ?? animal.miniGame.config;
    try {
      return parseTypingGameConfig(raw);
    } catch {
      return null;
    }
  }, [game?.config, animal.miniGame.config]);

  const words = useMemo(
    () => effectiveConfig?.typingWords ?? [],
    [effectiveConfig],
  );

  const durationSeconds = effectiveConfig?.durationSeconds ?? 60;
  const targetScore = effectiveConfig?.targetScore ?? 30;

  const stampId = useMemo(
    () => buildAnimalStampId("matching", animal.slug),
    [animal.slug],
  );
  const alreadyHasStamp = hasStamp(stampId);

  const [phase, setPhase] = useState<"intro" | "playing" | "result">("intro");
  const [fallingWords, setFallingWords] = useState<ActiveFallingWord[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [score, setScore] = useState(0);
  const [remaining, setRemaining] = useState(durationSeconds);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [discoveredWords, setDiscoveredWords] = useState<TypingGameWord[]>([]);
  const [activeFact, setActiveFact] = useState<TypingGameWord | null>(null);
  const [scoreDelta, setScoreDelta] = useState<{
    id: string;
    val: number;
  } | null>(null);
  const [shakeField, setShakeField] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const fallingWordsRef = useRef<ActiveFallingWord[]>([]);
  const phaseRef = useRef<"intro" | "playing" | "result">("intro");
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const remainingRef = useRef(durationSeconds);
  const colHistoryRef = useRef<number[]>([]);
  const tickTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const spawnTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sync refs
  useEffect(() => {
    fallingWordsRef.current = fallingWords;
  }, [fallingWords]);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    comboRef.current = combo;
  }, [combo]);
  useEffect(() => {
    remainingRef.current = remaining;
  }, [remaining]);

  const clearTimers = useCallback(() => {
    if (tickTimerRef.current) clearInterval(tickTimerRef.current);
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    tickTimerRef.current = null;
    spawnTimerRef.current = null;
    countdownTimerRef.current = null;
  }, []);

  const finishGame = useCallback(() => {
    clearTimers();
    setFallingWords([]);
    setPhase("result");
    phaseRef.current = "result";

    const won = isTypingGameWon(scoreRef.current, targetScore);
    if (won) {
      playAudioBeep(880, 0.35, "sine", 0.15);
      if (onComplete) {
        onComplete();
      } else {
        completeAnimalGame({ animalSlug: animal.slug, gameType: "typing" });
      }
    } else {
      playAudioBeep(260, 0.4, "triangle", 0.12);
    }
  }, [clearTimers, targetScore, onComplete, completeAnimalGame, animal.slug]);

  // Spawn word loop
  const spawnWord = useCallback(() => {
    if (words.length === 0 || phaseRef.current !== "playing") return;

    const availableCols = Array.from({ length: COLS }, (_, i) => i).filter(
      (c) => !colHistoryRef.current.includes(c),
    );
    const col =
      availableCols.length > 0
        ? availableCols[Math.floor(Math.random() * availableCols.length)]!
        : Math.floor(Math.random() * COLS);

    colHistoryRef.current = [...colHistoryRef.current, col];
    setTimeout(() => {
      colHistoryRef.current = colHistoryRef.current.filter((c) => c !== col);
    }, 2200);

    const xPct = (col / COLS) * 78 + 4;
    const rawWord = words[Math.floor(Math.random() * words.length)]!;
    const progress = Math.min(
      (durationSeconds - remainingRef.current) / durationSeconds,
      1,
    );
    const speed = BASE_SPEED + (MAX_SPEED - BASE_SPEED) * progress;

    const newFallingWord: ActiveFallingWord = {
      id: Math.random().toString(36).slice(2, 9),
      word: rawWord.word,
      wordEn: rawWord.wordEn,
      category: rawWord.category,
      factVi: rawWord.factVi,
      factEn: rawWord.factEn,
      isValidForAnimal: rawWord.isValidForAnimal,
      sourceUrl: rawWord.sourceUrl,
      xPct,
      yPct: -10,
      speed,
      matched: false,
    };

    setFallingWords((prev) => [...prev, newFallingWord]);
  }, [words, durationSeconds]);

  // Game tick loop: physics
  const tickFalling = useCallback(() => {
    if (phaseRef.current !== "playing") return;
    const delta = FALL_TICK_MS / 1000;
    setFallingWords((prev) => {
      const updated: ActiveFallingWord[] = [];
      for (const w of prev) {
        if (w.matched) continue;
        const newY = w.yPct + (w.speed / GAME_HEIGHT) * 100 * delta;
        if (newY < 100) {
          updated.push({ ...w, yPct: newY });
        }
      }
      return updated;
    });
  }, []);

  const startGame = useCallback(() => {
    clearTimers();
    setFallingWords([]);
    setInputValue("");
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    comboRef.current = 0;
    setCorrectCount(0);
    setAttemptCount(0);
    setDiscoveredWords([]);
    setActiveFact(null);
    setRemaining(durationSeconds);
    remainingRef.current = durationSeconds;
    setPhase("playing");
    phaseRef.current = "playing";

    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    // Spawn first word
    spawnWord();

    // Setup timers
    tickTimerRef.current = setInterval(tickFalling, FALL_TICK_MS);
    spawnTimerRef.current = setInterval(spawnWord, SPAWN_INTERVAL_MS);
    countdownTimerRef.current = setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          setTimeout(finishGame, 50);
          return 0;
        }
        return next;
      });
    }, 1000);
  }, [clearTimers, durationSeconds, spawnWord, tickFalling, finishGame]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Input typing evaluation
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    const normalized = normalizeTypingInput(val);
    if (!normalized) return;

    const matched = matchActiveWord(val, fallingWordsRef.current, locale);
    if (!matched) return;

    setAttemptCount((c) => c + 1);
    const result = calculateTypingScore(
      scoreRef.current,
      comboRef.current,
      matched.isValidForAnimal,
    );

    setScore(result.newScore);
    scoreRef.current = result.newScore;
    setCombo(result.newCombo);
    comboRef.current = result.newCombo;

    const deltaId = Math.random().toString(36).slice(2, 7);
    setScoreDelta({ id: deltaId, val: result.scoreDelta });
    setTimeout(() => {
      setScoreDelta((curr) => (curr?.id === deltaId ? null : curr));
    }, 850);

    if (result.isCorrect) {
      setCorrectCount((c) => c + 1);
      playAudioBeep(640, 0.14, "sine", 0.14);
      setActiveFact({
        word: matched.word,
        wordEn: matched.wordEn,
        category: matched.category,
        factVi: matched.factVi,
        factEn: matched.factEn,
        isValidForAnimal: true,
        sourceUrl: matched.sourceUrl,
      });

      setDiscoveredWords((prev) => {
        if (prev.some((p) => p.word === matched.word)) return prev;
        return [
          ...prev,
          {
            word: matched.word,
            wordEn: matched.wordEn,
            category: matched.category,
            factVi: matched.factVi,
            factEn: matched.factEn,
            isValidForAnimal: true,
            sourceUrl: matched.sourceUrl,
          },
        ];
      });
    } else {
      setShakeField(true);
      setTimeout(() => setShakeField(false), 380);
      playAudioBeep(180, 0.22, "square", 0.1);
      setActiveFact({
        word: matched.word,
        wordEn: matched.wordEn,
        category: matched.category,
        factVi: matched.factVi || t("wrongWord"),
        factEn: matched.factEn || t("wrongWord"),
        isValidForAnimal: false,
      });
    }

    // Dismiss fact notice after 3.2s
    setTimeout(() => {
      setActiveFact((curr: TypingGameWord | null) =>
        curr?.word === matched.word ? null : curr,
      );
    }, 3200);

    // Remove matched word from field
    setFallingWords((prev) =>
      prev.map((w) => (w.id === matched.id ? { ...w, matched: true } : w)),
    );
    setTimeout(() => {
      setFallingWords((prev) => prev.filter((w) => w.id !== matched.id));
    }, 180);

    setInputValue("");
  };

  const subjectName = locale === "vi" ? animal.nameVi : animal.nameEn;
  const gameTitle =
    locale === "vi"
      ? (game?.titleVi ?? t("title"))
      : (game?.titleEn ?? t("title"));
  const won = isTypingGameWon(score, targetScore);
  const accuracy =
    attemptCount > 0 ? Math.round((correctCount / attemptCount) * 100) : 0;

  // Empty state guard
  if (!effectiveConfig || words.length === 0) {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-3xl border border-emerald-950/15 bg-[#dff6e5] p-8 text-center text-emerald-950 shadow-xl dark:border-emerald-100/15 dark:bg-[#102d2a] dark:text-emerald-50">
        <p className="text-sm font-medium opacity-80">{t("noWords")}</p>
        <Button
          asChild
          className="mt-4 bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-amber-300 dark:text-emerald-950"
        >
          <Link href={`/${locale}/animal/${animal.slug}`}>
            {t("backToAnimal")}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <section
      aria-label={gameTitle}
      className="overflow-hidden rounded-3xl border border-emerald-950/15 bg-[#dff6e5] text-emerald-950 shadow-[0_24px_70px_rgba(21,78,66,0.18)] dark:border-emerald-100/15 dark:bg-[#102d2a] dark:text-emerald-50"
    >
      {/* Top HUD Header */}
      <div className="grid gap-3 border-b border-emerald-950/10 px-4 py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5 dark:border-emerald-100/10">
        <div>
          <p className="mb-0.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-amber-300">
            <Leaf className="size-3.5" />
            {t("eyebrow")}
          </p>
          <h2 className="font-display text-lg font-bold sm:text-xl">
            {gameTitle}
          </h2>
        </div>
        <div className="grid grid-cols-4 gap-1 text-center text-xs sm:flex sm:gap-3">
          <HudValue
            label={t("time")}
            value={`${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`}
          />
          <HudValue label={t("score")} value={score} />
          <HudValue label={t("combo")} value={`x${combo}`} />
          <HudValue label={t("correctCount")} value={correctCount} />
        </div>
      </div>

      {/* Arena Viewport */}
      <div
        className={`relative h-[430px] w-full overflow-hidden bg-gradient-to-b from-[#13332b] via-[#102a24] to-[#0a1e19] text-white transition-transform sm:h-[460px] ${
          shakeField ? "animate-shake" : ""
        }`}
      >
        {/* Playfield falling words */}
        {phase === "playing" && (
          <div className="absolute inset-x-0 top-0 bottom-16 overflow-hidden">
            {fallingWords.map((fw) => {
              const displayWord = locale === "vi" ? fw.word : fw.wordEn;
              const nearBottom = fw.yPct > DANGER_THRESHOLD_PCT;
              const categoryLabel =
                t(`categories.${fw.category}`) || fw.category;

              return (
                <div
                  key={fw.id}
                  style={{
                    position: "absolute",
                    left: `${fw.xPct}%`,
                    top: `${fw.yPct}%`,
                    transform: "translate(-50%, 0)",
                    pointerEvents: "none",
                  }}
                  className={`flex flex-col items-center gap-0.5 rounded-2xl border px-3 py-1.5 backdrop-blur-md transition-all shadow-md ${
                    fw.isValidForAnimal
                      ? "border-emerald-400/40 bg-emerald-950/80 text-emerald-100"
                      : "border-rose-400/40 bg-rose-950/80 text-rose-100"
                  } ${nearBottom ? "ring-2 ring-amber-400 animate-pulse" : ""}`}
                >
                  <span
                    className={`rounded-full border px-2 py-0.2 text-[10px] font-semibold uppercase ${CATEGORY_COLORS[fw.category]}`}
                  >
                    {categoryLabel}
                  </span>
                  <span className="font-mono text-sm font-bold tracking-wide sm:text-base">
                    {displayWord}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Floating Fact Notice */}
        <AnimatePresence>
          {phase === "playing" && activeFact && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-3 right-3 left-3 z-30 mx-auto max-w-xl rounded-2xl border border-white/25 bg-emerald-950/90 p-3.5 text-white shadow-xl backdrop-blur-md"
            >
              <div className="flex items-start gap-3">
                <BookOpen className="mt-0.5 size-5 shrink-0 text-amber-300" />
                <div className="text-xs sm:text-sm">
                  <div className="flex items-center gap-2 font-bold text-amber-200">
                    <span>
                      {locale === "vi" ? activeFact.word : activeFact.wordEn}
                    </span>
                    <span className="text-[10px] font-normal uppercase text-white/70">
                      {activeFact.isValidForAnimal
                        ? t("correctWord", { pts: 10 })
                        : t("wrongWord")}
                    </span>
                  </div>
                  <p className="mt-0.5 leading-snug text-white/90">
                    {locale === "vi" ? activeFact.factVi : activeFact.factEn}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Score delta floater */}
        <AnimatePresence>
          {scoreDelta && (
            <motion.div
              key={scoreDelta.id}
              initial={{ opacity: 1, y: 0, scale: 0.9 }}
              animate={{ opacity: 0, y: -45, scale: 1.2 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className={`pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 z-40 text-xl font-black drop-shadow-md ${
                scoreDelta.val > 0 ? "text-emerald-300" : "text-rose-400"
              }`}
            >
              {scoreDelta.val > 0 ? `+${scoreDelta.val}` : `${scoreDelta.val}`}
            </motion.div>
          )}
        </AnimatePresence>

        {/* INTRO OVERLAY */}
        {phase === "intro" && (
          <div className="absolute inset-0 z-40 grid place-items-center overflow-y-auto bg-emerald-950/75 p-4 backdrop-blur-sm">
            <div className="my-auto w-full max-w-xl rounded-3xl border border-white/20 bg-[#f4fff4] p-5 text-emerald-950 shadow-2xl sm:p-7 dark:bg-[#173b35] dark:text-emerald-50">
              <div className="mb-4 flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-amber-300 text-emerald-950">
                  <Keyboard className="size-6" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold sm:text-2xl">
                    {t("introTitle")}
                  </h3>
                  <p className="text-xs text-emerald-950/70 sm:text-sm dark:text-emerald-50/70">
                    {t("introContext")}
                  </p>
                </div>
              </div>
              <p className="text-xs leading-relaxed sm:text-sm">
                {t("introDescription", { name: subjectName })}
              </p>
              <div className="mt-4 grid gap-2 text-xs sm:grid-cols-3">
                <IntroRule
                  icon={<CircleDot className="size-4" />}
                  text={t("ruleCorrect")}
                />
                <IntroRule
                  icon={<Sparkles className="size-4" />}
                  text={t("ruleCombo")}
                />
                <IntroRule
                  icon={<BookOpen className="size-4" />}
                  text={t("ruleKnowledge")}
                />
              </div>
              <Button
                type="button"
                onClick={startGame}
                className="mt-6 min-h-12 w-full bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-amber-300 dark:text-emerald-950 dark:hover:bg-amber-200"
              >
                {t("start")}
              </Button>
            </div>
          </div>
        )}

        {/* RESULT OVERLAY */}
        {phase === "result" && (
          <div className="absolute inset-0 z-40 grid place-items-center overflow-y-auto bg-emerald-950/78 p-4 backdrop-blur-sm">
            <div className="my-auto w-full max-w-xl rounded-3xl border border-white/20 bg-[#f4fff4] p-5 text-emerald-950 shadow-2xl sm:p-7 dark:bg-[#173b35] dark:text-emerald-50">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-emerald-700 sm:text-sm dark:text-amber-300">
                    {won ? t("resultSuccess") : t("resultTryAgain")}
                  </p>
                  <h3 className="font-display text-xl font-bold sm:text-2xl">
                    {won
                      ? t("successTitle", { name: subjectName })
                      : t("retryTitle", { name: subjectName })}
                  </h3>
                </div>
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amber-300 text-emerald-950">
                  {won ? (
                    <ShieldCheck className="size-6" />
                  ) : (
                    <RotateCcw className="size-6" />
                  )}
                </span>
              </div>

              {/* Stats */}
              <div className="mt-5 grid grid-cols-3 gap-2">
                <ResultValue label={t("finalScore")} value={score} />
                <ResultValue label={t("correctCount")} value={correctCount} />
                <ResultValue label={t("accuracy")} value={`${accuracy}%`} />
              </div>

              {/* Passport Stamp Notification */}
              {won && !alreadyHasStamp && (
                <div className="mt-4 rounded-xl border border-amber-300/40 bg-amber-500/15 p-2.5 text-center text-xs font-semibold text-amber-800 dark:text-amber-200">
                  {t("stamped", { name: subjectName })}
                </div>
              )}
              {won && alreadyHasStamp && (
                <p className="mt-3 text-center text-xs text-muted-foreground">
                  {t("alreadyStamped")}
                </p>
              )}

              {/* Field Guide Discovered Words */}
              {discoveredWords.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    {t("fieldGuide")}
                  </p>
                  <div className="mt-2 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                    {discoveredWords.map((dw) => (
                      <span
                        key={dw.word}
                        className="inline-flex items-center gap-1 rounded-full border border-emerald-900/15 bg-white/70 px-2.5 py-1 text-[11px] font-semibold dark:border-white/15 dark:bg-white/5"
                      >
                        <CheckCircle2 className="size-3 text-emerald-600 dark:text-emerald-400" />
                        {locale === "vi" ? dw.word : dw.wordEn}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  onClick={startGame}
                  className="min-h-11 flex-1 border-emerald-900/20 text-emerald-950 hover:bg-emerald-950/5 dark:border-white/20 dark:text-white"
                >
                  <RotateCcw className="mr-2 size-4" />
                  {t("playAgain")}
                </Button>
                <Button
                  asChild
                  className="min-h-11 flex-1 bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-amber-300 dark:text-emerald-950 dark:hover:bg-amber-200"
                >
                  <Link href={`/${locale}/animal/${animal.slug}`}>
                    {t("backToAnimal")}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Typing Input Bar (Bottom Bar) */}
      <div className="border-t border-emerald-950/10 bg-[#c9eed3] p-3 sm:px-6 dark:border-emerald-100/10 dark:bg-[#0c2421]">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="relative flex-1">
            <Keyboard className="absolute top-1/2 left-3 size-4 -translate-y-1/2 opacity-60" />
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              disabled={phase !== "playing"}
              placeholder={t("typePlaceholder")}
              className="h-11 w-full rounded-2xl border border-emerald-900/20 bg-white/90 pl-9 pr-4 text-sm font-medium text-emerald-950 shadow-inner placeholder:text-emerald-950/50 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/15 dark:bg-white/10 dark:text-white dark:placeholder:text-white/40"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
