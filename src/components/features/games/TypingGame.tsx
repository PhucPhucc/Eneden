"use client";

import {
  ArrowUp,
  BookOpen,
  Check,
  Leaf,
  Pause,
  PawPrint,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Chip,
  Handwritten,
  IconBadge,
  JournalHeading,
  PaperCard,
  paperCard,
  ProgressBar,
  RubberStamp,
  StickerButton,
  StickerIconButton,
  Tape,
  tiltAt,
} from "@/components/ui/journal";
import { cloudinaryImageUrl } from "@/lib/cloudinary";
import {
  advanceTypingRun,
  createTypingRun,
  hasWonTypingRun,
  letterPosition,
  parseTypingGameConfig,
  submitTypingWord,
  type TypingConfig,
  type TypingRun,
  type TypingSound,
  typingSoundFor,
} from "@/lib/typing-game";
import { cn } from "@/lib/utils";
import type { GameModuleProps } from "@/types/game";

const laneX = (lane: number) => 17 + lane * 33;

/** Built-in chirps used when the CMS has no uploaded sound for that outcome. */
const fallbackTones: Record<TypingSound, [number, number][]> = {
  correct: [
    [660, 0],
    [990, 0.09],
  ],
  incorrect: [
    [220, 0],
    [165, 0.11],
  ],
};

let toneContext: AudioContext | null = null;

function playFallbackTone(sound: TypingSound) {
  if (typeof AudioContext === "undefined") return;
  toneContext ??= new AudioContext();
  const audio = toneContext;
  void audio.resume().catch(() => undefined);
  for (const [frequency, delay] of fallbackTones[sound]) {
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = sound === "correct" ? "triangle" : "square";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.16);
  }
}

/** Uploaded CMS clips win; outcomes without one fall back to a short tone. */
function useTypingSounds(config: TypingConfig, muted: boolean) {
  const clips = useRef<Partial<Record<TypingSound, HTMLAudioElement>>>({});

  useEffect(() => {
    const loaded: Partial<Record<TypingSound, HTMLAudioElement>> = {};
    for (const [sound, url] of [
      ["correct", config.correctSoundUrl],
      ["incorrect", config.incorrectSoundUrl],
    ] as const) {
      if (!url) continue;
      const audio = new Audio(url);
      audio.preload = "auto";
      loaded[sound] = audio;
    }
    clips.current = loaded;
    return () => {
      for (const audio of Object.values(loaded)) audio.pause();
    };
  }, [config.correctSoundUrl, config.incorrectSoundUrl]);

  return useCallback(
    (sound: TypingSound) => {
      if (muted) return;
      const clip = clips.current[sound];
      if (!clip) return playFallbackTone(sound);
      clip.currentTime = 0;
      void clip.play().catch(() => undefined);
    },
    [muted],
  );
}

/** All progress is recorded by GameRouter through onComplete, never by this view. */
export function TypingGame({
  animal,
  game,
  locale,
  onComplete,
}: GameModuleProps) {
  const t = useTranslations("game.typing");
  const reduceMotion = useReducedMotion();
  const config = useMemo(
    () => parseTypingGameConfig(game.config),
    [game.config],
  );
  const [run, setRun] = useState<TypingRun | null>(null);
  const runRef = useRef<TypingRun | null>(null);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const composing = useRef(false);
  const completionSent = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const [muted, setMuted] = useState(false);
  const playSound = useTypingSounds(config, muted);
  const lastSoundSerial = useRef(0);
  const name = locale === "vi" ? animal.nameVi : animal.nameEn;
  const title = locale === "vi" ? game.titleVi : game.titleEn;
  const example = config.typingWords.find((word) => word.isValidForAnimal)!;
  const exampleText = locale === "vi" ? example.word : example.wordEn;
  const publish = (next: TypingRun) => {
    runRef.current = next;
    setRun(next);
  };

  function start(practice: boolean) {
    completionSent.current = false;
    lastSoundSerial.current = 0;
    composing.current = false;
    setInput("");
    publish(createTypingRun(config, practice));
  }

  useEffect(() => {
    if (run?.status === "playing")
      inputRef.current?.focus({ preventScroll: true });
    if (run?.status === "finished")
      resultRef.current?.focus({ preventScroll: true });
  }, [run?.status, run?.practice]);

  const feedbackSerial = run?.feedback?.serial ?? 0;
  useEffect(() => {
    if (!feedbackSerial || feedbackSerial === lastSoundSerial.current) return;
    lastSoundSerial.current = feedbackSerial;
    const sound = typingSoundFor(runRef.current?.feedback ?? null);
    if (sound) playSound(sound);
  }, [feedbackSerial, playSound]);

  useEffect(() => {
    if (!run || !hasWonTypingRun(run, config) || completionSent.current) return;
    completionSent.current = true;
    onComplete();
  }, [run, config, onComplete]);

  useEffect(() => {
    let frame = 0;
    let previous = 0;
    const tick = (now: number) => {
      const current = runRef.current;
      if (current?.status === "playing" && previous) {
        const next = advanceTypingRun(current, config, now - previous);
        runRef.current = next;
        setRun(next);
      }
      previous = now;
      frame = requestAnimationFrame(tick);
    };
    const pauseWhenHidden = () => {
      previous = 0;
      const current = runRef.current;
      if (document.hidden && current?.status === "playing") {
        const next: TypingRun = { ...current, status: "paused" };
        runRef.current = next;
        setRun(next);
      }
    };
    frame = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, [config]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (composing.current || !runRef.current) return;
    const previous = runRef.current;
    const next = submitTypingWord(previous, input, locale);
    publish(next);
    if (next.flights.length > previous.flights.length) setInput("");
    inputRef.current?.focus({ preventScroll: true });
  }

  function togglePause() {
    if (!runRef.current || runRef.current.status === "finished") return;
    publish({
      ...runRef.current,
      status: runRef.current.status === "paused" ? "playing" : "paused",
    });
  }

  const companion = (
    <motion.div
      key={run?.feedback?.serial ?? 0}
      initial={
        reduceMotion || run?.feedback?.kind !== "correct"
          ? false
          : { scale: 0.9, y: 4 }
      }
      animate={{ scale: 1, y: 0 }}
      className="flex flex-col items-center gap-1"
    >
      {config.companionImageUrl ? (
        <img
          src={cloudinaryImageUrl(config.companionImageUrl, 256)}
          alt={name}
          className="size-20 object-contain sm:size-24"
        />
      ) : (
        <span className="grid size-16 place-items-center rounded-full border-2 border-ink bg-accent sm:size-20">
          <PawPrint className="size-9 text-ink" aria-hidden />
        </span>
      )}
      <Handwritten className="max-w-40 truncate text-sm font-bold">
        {name}
      </Handwritten>
    </motion.div>
  );

  if (!run)
    return (
      <PaperCard className="relative mx-auto max-w-3xl p-5 sm:p-8">
        <Tape className="-top-3 left-8 -rotate-3" />
        <div className="flex flex-col items-center gap-4 text-center">
          {companion}
          <Chip>{t("eyebrow")}</Chip>
          <JournalHeading level={2} size="chapter">
            {title}
          </JournalHeading>
          <p className="max-w-lg leading-relaxed text-ink/70">
            {t("intro", { name })}
          </p>
        </div>
        <ol className="mt-7 grid gap-3 sm:grid-cols-3">
          {(["read", "type", "send"] as const).map((step, index) => (
            <li
              key={step}
              className={cn(paperCard({ variant: "dashed" }), "p-4")}
            >
              <Handwritten className="font-bold text-primary">
                {t(`steps.${step}.title`, { number: index + 1 })}
              </Handwritten>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">
                {t(`steps.${step}.body`)}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-5 rounded-2xl border-2 border-dashed border-paper-edge p-4">
          <Handwritten className="font-bold">{t("rulesTitle")}</Handwritten>
          <ul className="mt-2 space-y-2 text-sm leading-relaxed text-ink/70">
            <li>
              {t("rules.goal", {
                seconds: config.durationSeconds,
                score: config.targetScore,
              })}
            </li>
            <li>{t("rules.points")}</li>
            <li>{t("rules.missed")}</li>
            <li>{t("rules.accents")}</li>
          </ul>
        </div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <StickerButton tone="primary" onClick={() => start(false)}>
            <Play className="size-4" aria-hidden />
            {t("start")}
          </StickerButton>
        </div>
      </PaperCard>
    );

  const won = hasWonTypingRun(run, config);
  const feedbackEntry = run.feedback?.entry;
  if (run.status === "finished")
    return (
      <PaperCard
        ref={resultRef}
        tabIndex={-1}
        className="mx-auto max-w-2xl p-6 text-center outline-none sm:p-8"
      >
        <div className="flex justify-center">
          <RubberStamp size="lg">
            <Sparkles className="size-9" aria-hidden />
          </RubberStamp>
        </div>
        <JournalHeading level={2} size="chapter" className="mt-5">
          {t(run.practice ? "practiceDone" : won ? "won" : "tryAgain")}
        </JournalHeading>
        <p className="mt-3 text-ink/70">
          {t(
            run.practice
              ? "practiceDoneBody"
              : won
                ? "passportSaved"
                : "tryAgainBody",
          )}
        </p>
        {!run.practice && (
          <dl className="my-6 grid grid-cols-3 gap-2">
            {(
              [
                ["score", run.score],
                ["correct", run.correct],
                ["missed", run.missed],
              ] as const
            ).map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border-2 border-dashed border-paper-edge p-3"
              >
                <dt className="text-xs text-ink/70">{t(label)}</dt>
                <dd className="font-cute text-2xl font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-6 space-y-3 text-left">
          <Handwritten className="flex items-center gap-2 font-bold">
            <BookOpen className="size-4" aria-hidden />
            {t("notebook")}
          </Handwritten>
          {run.learned.length === 0 && (
            <p className="text-sm text-ink/70">{t("emptyNotebook")}</p>
          )}
          {run.learned.map((entry, index) => (
            <PaperCard key={entry.id} variant="dashed" className="p-4">
              <Chip className={tiltAt(index)}>
                {locale === "vi" ? entry.word : entry.wordEn}
              </Chip>
              <p className="mt-2 text-sm font-semibold text-primary">
                {t(entry.isValidForAnimal ? "suitable" : "unsuitable")}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink/70">
                {locale === "vi" ? entry.factVi : entry.factEn}
              </p>
              {entry.sourceUrl && (
                <a
                  href={entry.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm text-primary underline"
                >
                  {t("source")}
                </a>
              )}
            </PaperCard>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <StickerButton tone="primary" onClick={() => start(false)}>
            <RotateCcw className="size-4" aria-hidden />
            {t(run.practice ? "start" : "again")}
          </StickerButton>
          {!run.practice && (
            <StickerButton asChild>
              <Link href={`/${locale}/passport`}>{t("passport")}</Link>
            </StickerButton>
          )}
          <StickerButton asChild>
            <Link href={`/${locale}/animal/${animal.slug}`}>{t("back")}</Link>
          </StickerButton>
        </div>
      </PaperCard>
    );

  return (
    <PaperCard className="mx-auto max-w-3xl overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b-2 border-dashed border-paper-edge p-3 sm:p-5">
        <IconBadge icon={Leaf} size="sm" />
        <div className="min-w-0 flex-1">
          <Handwritten className="font-bold">{title}</Handwritten>
          <p className="text-xs text-ink/70">
            {t(run.practice ? "practiceHint" : "goal", {
              word: exampleText,
              score: config.targetScore,
            })}
          </p>
        </div>
        <StickerIconButton
          aria-label={t(muted ? "soundOn" : "soundOff")}
          onClick={() => {
            setMuted((value) => !value);
            inputRef.current?.focus({ preventScroll: true });
          }}
        >
          {muted ? (
            <VolumeX className="size-4" />
          ) : (
            <Volume2 className="size-4" />
          )}
        </StickerIconButton>
        <StickerIconButton
          aria-label={t(run.status === "paused" ? "resume" : "pause")}
          onClick={togglePause}
        >
          {run.status === "paused" ? (
            <Play className="size-4" />
          ) : (
            <Pause className="size-4" />
          )}
        </StickerIconButton>
      </div>
      <dl className="grid grid-cols-3 gap-3 px-4 py-3 text-center">
        <div>
          <dt className="text-xs text-ink/70">{t("time")}</dt>
          <dd
            className={cn(
              "font-cute text-xl font-bold",
              run.remaining <= 10000 && "text-stamp",
            )}
          >
            {run.practice
              ? t("unlimited")
              : t("seconds", { count: Math.ceil(run.remaining / 1000) })}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-ink/70">{t("score")}</dt>
          <dd className="font-cute text-xl font-bold">
            {t("scoreValue", { score: run.score, target: config.targetScore })}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-ink/70">{t("combo")}</dt>
          <dd className="font-cute text-xl font-bold">{run.combo}</dd>
        </div>
      </dl>
      <div className="px-4">
        <ProgressBar
          value={run.score}
          max={Math.max(config.targetScore, run.score)}
          label={t("progress")}
          className="w-full"
        />
      </div>
      <div
        className="relative isolate h-[min(52svh,420px)] min-h-64 overflow-hidden bg-paper"
        role="group"
        aria-label={t("arena")}
      >
        <div className="pointer-events-none absolute inset-x-4 bottom-[24%] border-t-2 border-dashed border-paper-edge" />
        {run.words.map((word) => (
          <motion.div
            key={word.id}
            className="absolute w-[29%] -translate-x-1/2"
            style={{ left: `${laneX(word.lane)}%`, top: `${word.y}%` }}
            animate={
              reduceMotion ? undefined : { scale: word.locked ? 1.04 : 1 }
            }
          >
            <PaperCard
              shadow="sm"
              className={cn(
                "p-2 text-center sm:p-3",
                word.locked && "border-primary bg-tape",
              )}
            >
              <p className="text-[10px] text-ink/70 sm:text-xs">
                {t(`categories.${word.entry.category}`)}
              </p>
              <p className="font-cute mt-1 break-words whitespace-pre-wrap text-sm font-bold leading-snug sm:text-lg">
                {Array.from(
                  locale === "vi" ? word.entry.word : word.entry.wordEn,
                ).map((letter, index) => {
                  const flight = run.flights.find(
                    (item) => item.targetId === word.id,
                  );
                  const arrived = flight && flight.elapsed >= 550 + index * 35;
                  return (
                    <span
                      key={index}
                      className={
                        arrived
                          ? "text-primary underline decoration-accent decoration-2"
                          : undefined
                      }
                    >
                      {letter}
                    </span>
                  );
                })}
              </p>
              {word.locked && <span className="sr-only">{t("sending")}</span>}
            </PaperCard>
          </motion.div>
        ))}
        <div className="absolute inset-x-0 bottom-1 flex justify-center">
          {companion}
        </div>
        {!reduceMotion &&
          run.flights.flatMap((flight) => {
            const target = run.words.find(
              (word) => word.id === flight.targetId,
            );
            if (!target) return [];
            const letters = Array.from(flight.label);
            return letters.map((letter, index) => {
              const position = letterPosition(
                index,
                letters.length,
                flight.elapsed,
                laneX(target.lane),
                target.y,
              );
              return position.visible && letter.trim() ? (
                <span
                  key={`${flight.targetId}-${index}`}
                  aria-hidden
                  className="pointer-events-none absolute z-10 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-lg border-2 border-ink bg-accent font-cute text-base font-bold text-ink"
                  style={{
                    left: `calc(${position.x}% + ${position.offset}px)`,
                    top: `${position.y}%`,
                  }}
                >
                  {letter}
                </span>
              ) : null;
            });
          })}
        {run.status === "paused" && (
          <div className="absolute inset-0 z-20 grid place-items-center bg-paper/95 p-5 text-center">
            <div>
              <JournalHeading level={3} size="card">
                {t("paused")}
              </JournalHeading>
              <p className="mt-2 text-sm text-ink/70">{t("pausedHint")}</p>
              <StickerButton
                tone="primary"
                onClick={togglePause}
                className="mt-4"
              >
                <Play className="size-4" aria-hidden />
                {t("resume")}
              </StickerButton>
            </div>
          </div>
        )}
      </div>
      <form
        onSubmit={submit}
        className="border-t-2 border-dashed border-paper-edge p-3 sm:p-4"
      >
        <label htmlFor={inputId} className="font-cute text-base font-bold">
          {t("inputLabel")}
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id={inputId}
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={() => {
              composing.current = false;
            }}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                (event.nativeEvent.isComposing ||
                  event.nativeEvent.keyCode === 229 ||
                  composing.current)
              )
                event.preventDefault();
            }}
            disabled={run.status !== "playing" || run.remaining <= 0}
            maxLength={80}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            aria-describedby={`${inputId}-hint`}
            placeholder={t("placeholder")}
            className="min-w-0 flex-1 rounded-2xl border-2 border-ink bg-paper-card px-3 py-3 text-base text-ink outline-none placeholder:text-ink/70 focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
          />
          <StickerButton
            type="submit"
            tone="primary"
            disabled={
              run.status !== "playing" || run.remaining <= 0 || !input.trim()
            }
          >
            <ArrowUp className="size-4" aria-hidden />
            {t("send")}
          </StickerButton>
        </div>
        <p id={`${inputId}-hint`} className="mt-2 text-xs text-ink/70">
          {t("inputHint")}
        </p>
      </form>
      <div
        className="min-h-28 border-t-2 border-dashed border-paper-edge bg-paper-card p-4"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {run.feedback ? (
          <div key={run.feedback.serial}>
            <Handwritten className="flex items-center gap-2 font-bold">
              {run.feedback.kind === "correct" ? (
                <Check className="size-4 text-primary" aria-hidden />
              ) : (
                <X className="size-4 text-stamp" aria-hidden />
              )}
              {t(`feedback.${run.feedback.kind}`)}
            </Handwritten>
            {feedbackEntry && (
              <p className="mt-1 text-sm leading-relaxed text-ink/70">
                {locale === "vi" ? feedbackEntry.factVi : feedbackEntry.factEn}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-ink/70">
            {t("ready", { name })}
          </p>
        )}
      </div>
    </PaperCard>
  );
}
