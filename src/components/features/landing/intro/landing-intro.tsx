"use client";

import {
  AnimatePresence,
  motion,
  MotionConfig,
  type MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTime,
  useTransform,
  type Variants,
} from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import { useLandingIntroStore } from "@/store/landingIntroStore";

import {
  computeSplitOffsets,
  introProgress,
  type LetterOffset,
  wavePolygon,
} from "./intro-layout";
import { fitWordToLogo } from "./intro-morph";

const WORD = ["E", "N", "E", "D", "E", "N"] as const;
/** Split layout: odd letters on one row, even letters on the other. */
const ROWS = [
  [0, 2, 4],
  [1, 3, 5],
] as const;
/** The rows swap sides every split, so the letters weave through each other. */
const SEQUENCE = ["splitA", "merged", "splitB", "merged"] as const;

const CYCLE_MS = 1500;
const SETTLE_MS = 900;
const MIN_LOADING_MS = 2400;
const MAX_LOADING_MS = 15000;
const MORPH_S = 1.2;
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

interface LetterCustom extends LetterOffset {
  index: number;
}

function letterTransition(index: number) {
  return {
    type: "spring",
    stiffness: 80,
    damping: 13,
    delay: index * 0.06,
    opacity: { duration: 0.9, delay: index * 0.08 },
  } as const;
}

const letterVariants: Variants = {
  hidden: { opacity: 0, x: 0, y: 70, rotate: 0, scale: 0.85 },
  splitA: ({ index, dx, dy }: LetterCustom) => ({
    opacity: 1,
    x: dx,
    y: dy,
    rotate: index % 2 ? 6 : -6,
    scale: 1,
    transition: letterTransition(index),
  }),
  splitB: ({ index, dx, dy }: LetterCustom) => ({
    opacity: 1,
    x: dx,
    y: -dy,
    rotate: index % 2 ? -6 : 6,
    scale: 1,
    transition: letterTransition(index),
  }),
  merged: ({ index }: LetterCustom) => ({
    opacity: 1,
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    transition: letterTransition(index),
  }),
};

/** Deterministic pseudo-random in [0, 1) so SSR and client agree. */
function seeded(index: number, salt: number) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return Math.round((value - Math.floor(value)) * 1000) / 1000;
}

const FIREFLIES = Array.from({ length: 28 }, (_, index) => ({
  left: `${(seeded(index, 1) * 100).toFixed(1)}%`,
  top: `${(18 + seeded(index, 2) * 74).toFixed(1)}%`,
  large: seeded(index, 3) > 0.72,
  duration: 4 + seeded(index, 4) * 5,
  delay: seeded(index, 5) * 5,
  drift: (seeded(index, 6) - 0.5) * 48,
}));

const RIPPLES = [
  "w-[min(64vw,560px)]",
  "w-[min(46vw,400px)]",
  "w-[min(28vw,240px)]",
] as const;

function Letter({
  index,
  offset,
  state,
  fill,
  time,
  calm,
  letterRef,
}: {
  index: number;
  offset: LetterOffset;
  state: string;
  fill: MotionValue<number>;
  time: MotionValue<number>;
  calm: boolean;
  letterRef: (element: HTMLSpanElement | null) => void;
}) {
  const clipPath = useTransform([time, fill], ([t, level]: number[]) =>
    wavePolygon(level, t / 1000, index * 0.9, calm ? 0 : 6),
  );

  return (
    <motion.span
      ref={letterRef}
      custom={{ index, ...offset }}
      variants={letterVariants}
      initial="hidden"
      animate={state}
      className="relative inline-block"
    >
      <span className="text-transparent [-webkit-text-stroke:1.5px_rgba(243,230,196,0.5)]">
        {WORD[index]}
      </span>
      <motion.span
        aria-hidden
        style={{ clipPath }}
        className="absolute inset-0 bg-gradient-to-t from-amber-400 via-[#f3e6c4] to-[#fffaf0] bg-clip-text text-transparent"
      >
        {WORD[index]}
      </motion.span>
    </motion.span>
  );
}

function Fireflies() {
  return (
    <>
      {FIREFLIES.map((firefly, index) => (
        <motion.span
          key={index}
          aria-hidden
          style={{ left: firefly.left, top: firefly.top }}
          className={`absolute rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(252,211,77,0.55)] ${
            firefly.large ? "size-1.5" : "size-1"
          }`}
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 0.9, 0],
            x: [0, firefly.drift],
            y: [0, -36],
          }}
          transition={{
            duration: firefly.duration,
            delay: firefly.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </>
  );
}

function findVisibleLogo() {
  const logos = document.querySelectorAll<HTMLElement>("[data-intro-logo]");
  for (const logo of logos) {
    const rect = logo.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return rect;
  }
  return null;
}

/**
 * Full-screen loader for the landing page. The outlined ENEDEN letters weave
 * between two rows and one line while flood water rises inside them with the
 * real loading progress. Once the page is ready the backdrop parts like a
 * horizon and the word flies into the header logo.
 */
export function LandingIntro() {
  const t = useTranslations("landing.intro");
  const phase = useLandingIntroStore((state) => state.phase);
  const sceneStarted = useLandingIntroStore((state) => state.sceneStarted);
  const sceneProgress = useLandingIntroStore((state) => state.sceneProgress);
  const sceneReady = useLandingIntroStore((state) => state.sceneReady);
  const setPhase = useLandingIntroStore((state) => state.setPhase);
  const reduceMotion = !!useReducedMotion();
  const time = useTime();
  const fill = useSpring(0, { stiffness: 40, damping: 18 });
  const percent = useTransform(fill, (value) => `${Math.round(value * 100)}%`);

  const wordRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [offsets, setOffsets] = useState<LetterOffset[] | null>(null);
  const [step, setStep] = useState(0);
  const [fontsReady, setFontsReady] = useState(false);
  const [windowLoaded, setWindowLoaded] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [creep, setCreep] = useState(0);
  const [filled, setFilled] = useState(false);
  const [settled, setSettled] = useState(false);
  const [morph, setMorph] = useState<{
    x: number;
    y: number;
    scale: number;
  } | null>(null);

  const active = phase !== "done";
  const opening = phase !== "loading";
  const ready =
    phase === "loading" &&
    fontsReady &&
    windowLoaded &&
    minElapsed &&
    (sceneReady || timedOut);
  const target = introProgress({
    fontsReady,
    windowLoaded,
    sceneStarted,
    sceneProgress,
    sceneReady,
  });
  // Creep forward between real signals so the water never looks frozen.
  const shownProgress = ready
    ? 1
    : Math.max(target, Math.min(creep, target + 0.15, 0.95));
  const letterState = !offsets
    ? "hidden"
    : ready || opening || reduceMotion
      ? "merged"
      : SEQUENCE[step % SEQUENCE.length];

  const measure = useCallback(() => {
    const word = wordRef.current;
    if (!word) return;
    const fontSize = parseFloat(getComputedStyle(word).fontSize);
    const boxes = letterRefs.current.map((letter) => ({
      left: letter?.offsetLeft ?? 0,
      width: letter?.offsetWidth ?? 0,
    }));
    setOffsets(
      computeSplitOffsets(boxes, ROWS, {
        gap: fontSize * 0.34,
        rowOffset: fontSize * 0.62,
      }),
    );
  }, []);

  useEffect(() => {
    fill.set(shownProgress);
  }, [fill, shownProgress]);

  useMotionValueEvent(fill, "change", (value) => {
    if (value > 0.985) setFilled(true);
  });

  // Track fonts and the window load event; never block longer than
  // MAX_LOADING_MS in case the scene stalls.
  useEffect(() => {
    if (useLandingIntroStore.getState().phase !== "loading") return;

    let cancelled = false;
    // Measure with fallback metrics now; refine once the display font lands.
    measure();
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      setFontsReady(true);
      measure();
    });
    const onLoad = () => setWindowLoaded(true);
    if (document.readyState === "complete") {
      queueMicrotask(onLoad);
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }
    window.addEventListener("resize", measure);
    const minTimer = window.setTimeout(
      () => setMinElapsed(true),
      MIN_LOADING_MS,
    );
    const maxTimer = window.setTimeout(() => setTimedOut(true), MAX_LOADING_MS);
    const creepTimer = window.setInterval(
      () => setCreep((value) => Math.min(value + 0.008, 0.95)),
      250,
    );

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      window.removeEventListener("resize", measure);
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
      window.clearInterval(creepTimer);
    };
  }, [measure]);

  // Weave the rows through each other while loading.
  useEffect(() => {
    if (!offsets || ready || opening || reduceMotion) return;
    const id = window.setInterval(() => setStep((s) => s + 1), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [offsets, ready, opening, reduceMotion]);

  // Give the letters time to land on one line once everything is ready.
  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => setSettled(true), SETTLE_MS);
    return () => window.clearTimeout(id);
  }, [ready]);

  // Letters on one line and full of water: part the horizon, fly to the logo.
  useEffect(() => {
    if (!settled || !filled || phase !== "loading") return;
    const id = window.setTimeout(() => {
      const word = wordRef.current?.getBoundingClientRect();
      const logo = findVisibleLogo();
      const fit = word && logo ? fitWordToLogo(word, logo) : null;
      setPhase("morphing");
      if (fit && !reduceMotion) {
        setMorph(fit);
      } else {
        window.setTimeout(() => setPhase("done"), MORPH_S * 1000);
      }
    }, 250);
    return () => window.clearTimeout(id);
  }, [settled, filled, phase, reduceMotion, setPhase]);

  // Hold the page still until the intro finishes.
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    root.classList.add("overflow-hidden");
    return () => root.classList.remove("overflow-hidden");
  }, [active]);

  const curtain = { duration: MORPH_S, ease: EASE_IN_OUT };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {active ? (
          <motion.div
            key="landing-intro"
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-[100] overflow-hidden"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <span className="sr-only">{t("label")}</span>

            {/* Sky and water halves that part like a horizon opening. */}
            <motion.div
              aria-hidden
              className="absolute inset-x-0 top-0 h-1/2 bg-[#05070d]"
              initial={false}
              animate={{ y: opening ? "-100%" : "0%" }}
              transition={curtain}
            >
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_100%_at_50%_100%,rgba(180,86,110,0.34),transparent_72%)]" />
            </motion.div>
            <motion.div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-1/2 bg-[#05070d]"
              initial={false}
              animate={{ y: opening ? "100%" : "0%" }}
              transition={curtain}
            >
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_0%,rgba(180,86,110,0.24),rgba(243,164,92,0.06)_45%,transparent_75%)]" />
            </motion.div>

            {/* Ambient life: breathing glow, fireflies, water ripples. */}
            <motion.div
              aria-hidden
              className="absolute inset-0"
              initial={false}
              animate={{ opacity: opening ? 0 : 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <motion.div
                className="absolute top-1/2 left-1/2 h-[42vh] w-[80vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(243,164,92,0.16),transparent)]"
                animate={{
                  opacity: [0.45, 1, 0.45],
                  scale: [0.94, 1.04, 0.94],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-amber-200/35 to-transparent" />
              <Fireflies />
              <div className="absolute top-[calc(50%+5rem)] left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 sm:top-[calc(50%+7.5rem)]">
                {RIPPLES.map((width, index) => (
                  <motion.div
                    key={width}
                    className={`h-px ${width} bg-gradient-to-r from-transparent via-amber-200/70 to-transparent`}
                    animate={{
                      scaleX: [0.65, 1, 0.65],
                      opacity: [0.2, 0.65, 0.2],
                    }}
                    transition={{
                      duration: 3.4,
                      delay: index * 0.45,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </div>

              <div className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-3 px-4 text-center">
                <p className="text-[10px] tracking-[0.2em] text-[#f3e6c4]/60 uppercase sm:text-[11px] sm:tracking-[0.32em]">
                  {t("tagline")}
                </p>
                <div className="relative h-px w-44 overflow-hidden bg-white/10">
                  <motion.div
                    style={{ scaleX: fill }}
                    className="absolute inset-0 origin-left bg-gradient-to-r from-amber-500 via-amber-300 to-[#fffaf0]"
                  />
                </div>
                <motion.span className="font-mono text-xs text-[#f3e6c4]/70 tabular-nums">
                  {percent}
                </motion.span>
              </div>
            </motion.div>

            {/* Horizon flash as the halves part. */}
            <motion.div
              aria-hidden
              className="absolute inset-x-0 top-1/2 h-px origin-center bg-gradient-to-r from-transparent via-amber-100 to-transparent shadow-[0_0_24px_6px_rgba(252,211,77,0.45)]"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={
                opening
                  ? { scaleX: [0, 1, 1], opacity: [0, 1, 0] }
                  : { scaleX: 0, opacity: 0 }
              }
              transition={{ duration: MORPH_S, ease: "easeOut" }}
            />

            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                ref={wordRef}
                aria-hidden
                className="relative flex font-heading text-6xl leading-none font-medium tracking-[0.06em] drop-shadow-[0_0_28px_rgba(243,200,120,0.3)] sm:text-8xl"
                initial={false}
                animate={morph ?? { x: 0, y: 0, scale: 1 }}
                transition={{ duration: MORPH_S, ease: EASE_IN_OUT }}
                onAnimationComplete={() => {
                  if (morph) setPhase("done");
                }}
              >
                {WORD.map((_, index) => (
                  <Letter
                    key={index}
                    index={index}
                    offset={offsets?.[index] ?? { dx: 0, dy: 0 }}
                    state={letterState}
                    fill={fill}
                    time={time}
                    calm={reduceMotion}
                    letterRef={(element) => {
                      letterRefs.current[index] = element;
                    }}
                  />
                ))}
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
