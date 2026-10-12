"use client";

import { ArrowDown, MapIcon } from "lucide-react";
import { motion, useTransform } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRef } from "react";

import { useLandingIntroStore } from "@/store/landingIntroStore";

import { useTrackSection } from "../landing-progress";
import {
  EASE_OUT_EXPO,
  Eyebrow,
  Magnetic,
  splitWords,
  useSharpMotion,
} from "./shared";

export function HeroSection() {
  const t = useTranslations("landing.hero");
  const locale = useLocale();
  const ref = useRef<HTMLElement>(null);
  const progress = useTrackSection("hero", ref, ["start start", "end start"]);
  const opacity = useTransform(progress, [0, 0.55], [1, 0]);
  const y = useTransform(progress, [0, 1], [0, -140]);
  const words = splitWords(t("title"));
  // Hold the entrance until the intro starts handing over to the page.
  const revealed = useLandingIntroStore((state) => state.phase !== "loading");
  const sharp = useSharpMotion();

  return (
    <section
      id="hero"
      ref={ref}
      className="relative flex h-svh min-h-[560px] items-end overflow-hidden px-4 pb-20 sm:min-h-[620px] sm:px-8 sm:pb-24 md:pb-28"
    >
      {/* Fades with the copy so its edge never scrolls up as a dark band. */}
      <motion.div
        style={{ opacity }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/60 via-black/20 to-transparent"
      />

      <motion.div
        style={{ opacity, y }}
        className="relative mx-auto w-full max-w-7xl"
      >
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={revealed ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.8, delay: 0.1, ease: EASE_OUT_EXPO }}
          >
            <Eyebrow>{t("eyebrow")}</Eyebrow>
          </motion.div>

          <h1 className="font-heading text-[2.1rem] leading-[1.05] font-medium text-balance text-white sm:text-6xl lg:text-7xl">
            {words.map((word, index) => (
              <motion.span
                key={`${word}-${index}`}
                className="mr-[0.22em] inline-block"
                initial={{ opacity: 0, y: 48, filter: "blur(14px)" }}
                animate={
                  revealed
                    ? { opacity: 1, y: 0, filter: "blur(0px)" }
                    : undefined
                }
                transition={{
                  duration: 1.1,
                  delay: 0.35 + index * 0.07,
                  ease: EASE_OUT_EXPO,
                  // Touch devices drop the blur at once rather than animate
                  // it while the 3D scene fades in.
                  ...(sharp && { filter: { duration: 0 } }),
                }}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={revealed ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, delay: 1.1, ease: EASE_OUT_EXPO }}
            className="mt-4 max-w-xl text-sm leading-relaxed text-pretty text-white/75 sm:mt-6 sm:text-lg"
          >
            {t("subtitle")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={revealed ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, delay: 1.3, ease: EASE_OUT_EXPO }}
            className="mt-6 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4"
          >
            <Magnetic>
              <Link
                href={`/${locale}/map`}
                className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-5 py-3 text-sm sm:px-6 sm:py-3.5 font-semibold text-amber-950 shadow-[0_0_40px_-8px_#fcd34d] transition-colors hover:bg-amber-200"
              >
                <MapIcon className="size-4" aria-hidden />
                {t("ctaMap")}
              </Link>
            </Magnetic>
            <Magnetic>
              <a
                href="#story"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-3 text-sm sm:px-6 sm:py-3.5 font-semibold text-white backdrop-blur transition-colors hover:bg-white/15 pointer-coarse:bg-black/30 pointer-coarse:backdrop-blur-none"
              >
                {t("ctaStory")}
              </a>
            </Magnetic>
          </motion.div>
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={revealed ? { opacity: 1 } : undefined}
        transition={{ duration: 1.2, delay: 1.8 }}
        className="absolute right-28 bottom-8 hidden text-xs tracking-[0.18em] text-white/55 uppercase md:block"
      >
        {t("modelCaption")}
      </motion.p>

      <motion.div
        style={{ opacity }}
        className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[11px] tracking-[0.2em] text-white/60 uppercase"
      >
        <span>{t("scrollHint")}</span>
        <motion.span
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="size-4" aria-hidden />
        </motion.span>
      </motion.div>
    </section>
  );
}
