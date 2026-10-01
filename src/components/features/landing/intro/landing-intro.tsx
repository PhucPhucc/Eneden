"use client";

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { useLandingIntroStore } from "@/store/landingIntroStore";

import { fitWordToLogo } from "./intro-morph";

const WORD = ["E", "N", "E", "D", "E", "N"] as const;
/** Split layout: odd letters on the top row, even letters below. */
const ROWS = [
  [0, 2, 4],
  [1, 3, 5],
] as const;

const CYCLE_MS = 1300;
const SETTLE_MS = 950;
const MIN_LOADING_MS = 2000;
const MAX_LOADING_MS = 15000;
const MORPH_S = 1.1;
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

function Letter({ index, merged }: { index: number; merged: boolean }) {
  return (
    <motion.span
      layoutId={`landing-intro-${index}`}
      className="inline-block"
      animate={{ opacity: merged ? 1 : 0.6 }}
      transition={{ duration: 0.9, ease: EASE_IN_OUT }}
    >
      {WORD[index]}
    </motion.span>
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
 * Full-screen loader for the landing page. The ENEDEN letters weave between
 * two rows and one line until fonts, the window and the 3D scene are ready,
 * then the word flies into the header logo.
 */
export function LandingIntro() {
  const t = useTranslations("landing.intro");
  const phase = useLandingIntroStore((state) => state.phase);
  const sceneReady = useLandingIntroStore((state) => state.sceneReady);
  const setPhase = useLandingIntroStore((state) => state.setPhase);
  const reduceMotion = useReducedMotion();
  const wordRef = useRef<HTMLDivElement>(null);
  const [merged, setMerged] = useState(false);
  const [pageLoaded, setPageLoaded] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [morph, setMorph] = useState<{
    x: number;
    y: number;
    scale: number;
  } | null>(null);

  const active = phase !== "done";
  const ready =
    phase === "loading" && pageLoaded && minElapsed && (sceneReady || timedOut);
  const showMerged = merged || ready || phase !== "loading" || !!reduceMotion;

  // Wait for fonts and the window load event; never block longer than
  // MAX_LOADING_MS in case the scene stalls.
  useEffect(() => {
    if (useLandingIntroStore.getState().phase !== "loading") return;

    let cancelled = false;
    const windowLoaded =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((resolve) =>
            window.addEventListener("load", () => resolve(), { once: true }),
          );
    void Promise.all([document.fonts.ready, windowLoaded]).then(() => {
      if (!cancelled) setPageLoaded(true);
    });
    const minTimer = window.setTimeout(
      () => setMinElapsed(true),
      MIN_LOADING_MS,
    );
    const maxTimer = window.setTimeout(() => setTimedOut(true), MAX_LOADING_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, []);

  // Weave the rows together and apart while loading.
  useEffect(() => {
    if (phase !== "loading" || ready || reduceMotion) return;
    const id = window.setInterval(() => setMerged((m) => !m), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [phase, ready, reduceMotion]);

  // Once ready, let the word settle on one line, then fly it into the logo.
  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => {
      const word = wordRef.current?.getBoundingClientRect();
      const logo = findVisibleLogo();
      const fit = word && logo ? fitWordToLogo(word, logo) : null;
      setPhase("morphing");
      if (fit && !reduceMotion) {
        setMorph(fit);
      } else {
        setPhase("done");
      }
    }, SETTLE_MS);
    return () => window.clearTimeout(id);
  }, [ready, reduceMotion, setPhase]);

  // Hold the page still until the intro finishes.
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    root.classList.add("overflow-hidden");
    return () => root.classList.remove("overflow-hidden");
  }, [active]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {active ? (
          <motion.div
            key="landing-intro"
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-[100] flex items-center justify-center"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-[#05070d]"
              initial={false}
              animate={{ opacity: phase === "loading" ? 1 : 0 }}
              transition={{ duration: MORPH_S, ease: EASE_IN_OUT }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(180,86,110,0.18),transparent_60%)]" />
            </motion.div>

            <span className="sr-only">{t("label")}</span>

            <motion.div
              ref={wordRef}
              aria-hidden
              className="relative font-heading text-6xl leading-none font-medium tracking-[0.08em] text-[#f3e6c4] drop-shadow-[0_0_24px_rgba(243,230,196,0.25)] sm:text-8xl"
              initial={false}
              animate={morph ?? { x: 0, y: 0, scale: 1 }}
              transition={{ duration: MORPH_S, ease: EASE_IN_OUT }}
              onAnimationComplete={() => {
                if (morph) setPhase("done");
              }}
            >
              <LayoutGroup>
                {showMerged ? (
                  <div className="flex">
                    {WORD.map((_, index) => (
                      <Letter key={index} index={index} merged />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-[0.1em]">
                    {ROWS.map((row, rowIndex) => (
                      <div key={rowIndex} className="flex gap-[0.35em]">
                        {row.map((index) => (
                          <Letter key={index} index={index} merged={false} />
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </LayoutGroup>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
