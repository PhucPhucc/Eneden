"use client";

import { ArrowUpRight, ChevronRight, NotebookPen } from "lucide-react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";

import {
  ANSWER_LETTER,
  answerLetter,
  answerOption,
  Eyebrow,
  Handwritten,
  INK_SHADOW,
  NotebookPage,
  StickerButton,
  STICKY_NOTE,
} from "@/components/ui/journal";
import { REDUCED_MOTION_QUERY, useMediaQuery } from "@/hooks/use-media-query";
import {
  advance,
  choose,
  type DialogueCursor,
  messageKey,
  viewOf,
} from "@/lib/so-tay-dialogue";
import { cn } from "@/lib/utils";
import type { Chapter, LineStep, StoryFlag } from "@/types/so-tay";

import { Portrait } from "./Portrait";

/** Default typewriter speed; the game passes the player's setting. */
const CHARS_PER_SECOND = 55;

/**
 * Draws a notebook line somewhere richer than a card (the game writes it
 * into the open notebook). `text` types out; `next` is the read-on button.
 */
export type RenderNotebookLine = (props: {
  line: string;
  text: ReactNode;
  next: ReactNode;
}) => ReactNode;

/**
 * Types a line out letter by letter. Remount it (by `key`) for each line,
 * so every line starts empty without a reset effect.
 */
function useTypewriter(text: string, instant: boolean, charsPerSecond: number) {
  const [shown, setShown] = useState(instant ? text.length : 0);
  useEffect(() => {
    if (shown >= text.length) return;
    const timer = setTimeout(
      () => setShown((count) => Math.min(text.length, count + 1)),
      1000 / charsPerSecond,
    );
    return () => clearTimeout(timer);
  }, [shown, text.length, charsPerSecond]);
  return {
    visible: text.slice(0, shown),
    done: shown >= text.length,
    finish: () => setShown(text.length),
  };
}

function LineCard({
  chapter,
  step,
  onNext,
  last,
  renderNotebook,
  charsPerSecond,
}: {
  chapter: Chapter;
  step: LineStep;
  onNext: () => void;
  last: boolean;
  renderNotebook?: RenderNotebookLine;
  charsPerSecond: number;
}) {
  const t = useTranslations("soTay");
  const locale = useLocale();
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const text = t(messageKey(chapter, step.line));
  const typing = useTypewriter(
    text,
    reducedMotion || !Number.isFinite(charsPerSecond),
    charsPerSecond,
  );
  // A card fading out still exists for a moment: it must not take keys.
  const present = useIsPresent();
  const proceed = () => {
    if (!present) return;
    if (typing.done) onNext();
    else typing.finish();
  };

  // Space and Enter read on; buttons keep their own Enter.
  const proceedRef = useRef(proceed);
  useEffect(() => {
    proceedRef.current = proceed;
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      // A focused button or field handles its own keys (no double advance).
      if (target?.closest("button, a, input, textarea, select")) return;
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        proceedRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const body = (
    <p className="min-h-[3.5em] text-lg leading-relaxed text-ink" aria-hidden>
      {typing.visible}
      {!typing.done ? (
        <span className="opacity-0">{text.slice(typing.visible.length)}</span>
      ) : null}
    </p>
  );
  const nextButton = (
    <StickerButton
      tone="primary"
      size="sm"
      onClick={proceed}
      className="justify-self-end"
      aria-label={last ? t("ui.finish") : t("ui.next")}
    >
      {last ? t("ui.finish") : t("ui.next")}
      <ChevronRight className="size-4" aria-hidden />
    </StickerButton>
  );
  // Screen readers get the whole line at once.
  const spoken = <span className="sr-only">{text}</span>;

  if (step.by === "notebook" && renderNotebook) {
    return (
      <div onClick={proceed} className="contents">
        {renderNotebook({
          line: step.line,
          text: (
            <>
              <span aria-hidden>{typing.visible}</span>
              {spoken}
            </>
          ),
          next: nextButton,
        })}
      </div>
    );
  }

  if (step.by === "notebook") {
    return (
      <NotebookPage className="grid gap-3" onClick={proceed}>
        <Eyebrow className="flex items-center gap-1.5">
          <NotebookPen className="size-4" aria-hidden />
          {t("ui.notebook")}
        </Eyebrow>
        <div className="font-cute">{body}</div>
        {spoken}
        {nextButton}
      </NotebookPage>
    );
  }

  if (step.by === "fact") {
    return (
      <div className={cn(STICKY_NOTE, "grid gap-3 rounded-lg -rotate-1")}>
        <Eyebrow tone="danger">{t("ui.fact")}</Eyebrow>
        <div onClick={proceed}>{body}</div>
        {spoken}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {step.species ? (
            <Link
              href={`/${locale}/animal/${step.species}`}
              className="inline-flex items-center gap-1 font-cute font-bold text-primary hover:underline"
            >
              {t("ui.readMore")}
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <span />
          )}
          {nextButton}
        </div>
      </div>
    );
  }

  if (step.by === "narration") {
    return (
      <div
        className="grid gap-3 rounded-2xl border-2 border-dashed border-paper-edge bg-paper-card/90 p-5 text-center italic"
        onClick={proceed}
      >
        {body}
        {spoken}
        {nextButton}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-[auto_1fr] gap-4 rounded-3xl border-2 border-ink bg-paper-card p-4 sm:p-5",
        INK_SHADOW.md,
      )}
      onClick={proceed}
    >
      <Portrait speaker={step.by} face={step.face} />
      <div className="grid min-w-0 gap-1">
        <Handwritten size="md" tone="primary" className="font-bold">
          {t(`speakers.${step.by}`)}
        </Handwritten>
        {body}
        {spoken}
      </div>
      <div className="col-span-2 flex items-center justify-between gap-3">
        <span className="hidden text-xs text-ink/70 sm:block">
          {t("ui.hint")}
        </span>
        {nextButton}
      </div>
    </div>
  );
}

/**
 * One scene of dialogue over the game: lines type out, choices wait for a
 * pick, and `onDone` receives the story flags when the scene runs out.
 */
export function DialogueBox({
  chapter,
  cursor,
  onChange,
  onDone,
  onSkip,
  renderNotebook,
  fill = false,
  charsPerSecond = CHARS_PER_SECOND,
}: {
  chapter: Chapter;
  cursor: DialogueCursor;
  onChange: (cursor: DialogueCursor) => void;
  onDone: (flags: readonly StoryFlag[]) => void;
  onSkip?: () => void;
  renderNotebook?: RenderNotebookLine;
  /** Fill the parent's height (a notebook line shows the whole book). */
  fill?: boolean;
  /** Typewriter speed; `Infinity` shows each line at once. */
  charsPerSecond?: number;
}) {
  const t = useTranslations("soTay");
  const view = viewOf(chapter, cursor);
  const sectionRef = useRef<HTMLElement>(null);

  // A key held down in the world (Space to talk or search) auto-repeats
  // once the dialogue is open. Those repeats must not read on or pick a
  // choice: only a fresh press counts. Capturing at the window runs before
  // every other listener, and preventDefault stops a focused button too.
  useEffect(() => {
    const swallowRepeats = (event: KeyboardEvent) => {
      if (!event.repeat) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    window.addEventListener("keydown", swallowRepeats, true);
    return () => window.removeEventListener("keydown", swallowRepeats, true);
  }, []);

  // Take keyboard focus for each scene, so Space reads on instead of
  // pressing whatever button opened the scene.
  useEffect(() => {
    sectionRef.current?.focus({ preventScroll: true });
  }, [cursor.scene]);

  // Once per cursor: `view` is a new object on every render.
  useEffect(() => {
    const current = viewOf(chapter, cursor);
    if (current.kind === "done") onDone(current.flags);
  }, [chapter, cursor, onDone]);

  useEffect(() => {
    if (view.kind !== "choice") return;
    const onKey = (event: KeyboardEvent) => {
      const index = Number(event.key) - 1;
      const option = view.options[index];
      if (option) onChange(choose(chapter, cursor, option.option));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chapter, cursor, onChange, view]);

  if (view.kind === "done") return null;
  const next = view.kind === "line" ? advance(chapter, cursor) : cursor;
  const last = view.kind === "line" && viewOf(chapter, next).kind === "done";

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-label={t("ui.dialogue")}
      className={cn(
        "outline-none",
        // Filling: a column whose card (the book) is capped at its height.
        fill ? "flex h-full min-h-0 flex-col gap-2" : "grid gap-2",
      )}
    >
      {onSkip ? (
        <button
          type="button"
          onClick={onSkip}
          className="justify-self-end font-cute text-sm text-ink/70 underline-offset-2 hover:underline"
        >
          {t("ui.skip")}
        </button>
      ) : null}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${cursor.scene}:${cursor.index}`}
          className={cn(
            fill && "flex min-h-0 flex-1 items-center justify-center",
          )}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          {view.kind === "line" ? (
            <LineCard
              chapter={chapter}
              step={view.step}
              last={last}
              onNext={() => onChange(next)}
              renderNotebook={renderNotebook}
              charsPerSecond={charsPerSecond}
            />
          ) : (
            <div
              className={cn(
                "grid gap-3 rounded-3xl border-2 border-ink bg-paper-card p-5",
                INK_SHADOW.md,
              )}
            >
              <Handwritten size="md" tone="primary" className="font-bold">
                {t("ui.choose")}
              </Handwritten>
              <ul className="grid gap-2">
                {view.options.map((option, index) => (
                  <li key={option.option}>
                    <button
                      type="button"
                      autoFocus={index === 0}
                      onClick={() =>
                        onChange(choose(chapter, cursor, option.option))
                      }
                      className={cn(answerOption(), "w-full")}
                    >
                      <span className={ANSWER_LETTER}>
                        {answerLetter(index)}
                      </span>
                      {t(messageKey(chapter, option.option))}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
