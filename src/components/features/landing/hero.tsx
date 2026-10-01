"use client";

import { useLenis } from "lenis/react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { useUIStore } from "@/store/uiStore";

const HERO_IMAGE_URL =
  "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=2400&q=80";

export function Hero() {
  const t = useTranslations("hero");
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const introPhase = useUIStore((state) => state.introPhase);
  const setIntroPhase = useUIStore((state) => state.setIntroPhase);
  const [progress, setProgress] = useState(0);
  const lenis = useLenis();

  useEffect(() => {
    if (prefersReducedMotion) {
      if (introPhase !== "revealed") setIntroPhase("revealed");
      return;
    }

    if (lenis) {
      if (introPhase === "loading") {
        lenis.scrollTo(0, { immediate: true });
        lenis.stop();
      } else {
        lenis.start();
      }
    }

    if (introPhase === "loading") {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [introPhase, prefersReducedMotion, lenis, setIntroPhase]);
  useEffect(() => {
    if (prefersReducedMotion) return;

    let isMounted = true;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 90) return p;
        return p + Math.random() * 15;
      });
    }, 100);

    const img = new window.Image();
    img.src = HERO_IMAGE_URL;
    img.onload = () => {
      if (!isMounted) return;
      clearInterval(interval);
      setProgress(100);

      setTimeout(() => {
        if (!isMounted) return;
        setIntroPhase("staggered");

        setTimeout(() => {
          if (!isMounted) return;
          setIntroPhase("merged");

          setTimeout(() => {
            if (!isMounted) return;
            setIntroPhase("revealed");
          }, 500);
        }, 1000);
      }, 400);
    };

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [prefersReducedMotion, setIntroPhase]);

  // Scroll animations
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.85]);
  const borderRadius = useTransform(scrollYProgress, [0, 1], ["0px", "40px"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.15]);
  const textY = useTransform(scrollYProgress, [0, 0.5], [0, -100]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);

  const brand = t("brand"); // e.g. "ENEDEN"

  return (
    <section
      ref={containerRef}
      id="hero"
      className={`relative w-full bg-background ${prefersReducedMotion ? "h-screen" : "h-[150vh]"}`}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center p-0">
        <motion.div
          style={prefersReducedMotion ? undefined : { scale, borderRadius }}
          className="relative w-full h-full overflow-hidden shadow-2xl bg-background"
        >
          {/* Expanding Image Layer - now always full screen, revealed by curtain */}
          <motion.div className="absolute inset-0 z-0">
            <motion.div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url('${HERO_IMAGE_URL}')`,
                scale: prefersReducedMotion ? 1 : imageScale,
              }}
            />
            {/* Premium vignette/overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/60 to-black/60" />
            <div className="absolute inset-0 bg-black/10" />
          </motion.div>

          {/* Curtain Overlay */}
          <motion.div
            className="absolute inset-0 bg-emerald-950 z-10"
            initial={prefersReducedMotion ? false : { y: "0%" }}
            animate={{
              y:
                introPhase === "revealed" || prefersReducedMotion
                  ? "-100%"
                  : "0%",
            }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          />

          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: textY, opacity: textOpacity }
            }
            className="absolute inset-0 flex flex-col items-center justify-center z-20 px-6 pointer-events-none"
          >
            {/* Removed eyebrow text as requested */}

            <div className="relative flex flex-col items-center justify-center w-full">
              <motion.h1
                className={`font-display flex text-[15vw] md:text-[18vw] leading-[0.85] tracking-tighter transition-colors duration-1000 z-30 ${
                  introPhase === "revealed" || prefersReducedMotion
                    ? "text-white"
                    : "text-white"
                }`}
              >
                {brand.split("").map((letter, i) => {
                  const isOdd = i % 2 !== 0;
                  return (
                    <motion.div
                      key={i}
                      className="overflow-hidden relative inline-block"
                      initial={
                        prefersReducedMotion
                          ? false
                          : { y: isOdd ? "50%" : "-50%" }
                      }
                      animate={
                        prefersReducedMotion
                          ? { y: "0%" }
                          : {
                              y:
                                introPhase === "loading" ||
                                introPhase === "staggered"
                                  ? isOdd
                                    ? "50%"
                                    : "-50%"
                                  : "0%",
                            }
                      }
                      transition={{
                        y: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
                      }}
                    >
                      <motion.span
                        className="inline-block"
                        initial={
                          prefersReducedMotion
                            ? false
                            : { y: "100%", opacity: 0 }
                        }
                        animate={
                          prefersReducedMotion
                            ? { y: "0%", opacity: 1 }
                            : {
                                y: introPhase === "loading" ? "100%" : "0%",
                                opacity: introPhase === "loading" ? 0 : 1,
                              }
                        }
                        transition={{
                          y: {
                            duration: 0.8,
                            ease: [0.16, 1, 0.3, 1],
                            delay: introPhase === "staggered" ? i * 0.1 : 0,
                          },
                          opacity: {
                            duration: 0.4,
                            delay: introPhase === "staggered" ? i * 0.1 : 0,
                          },
                        }}
                      >
                        {letter}
                      </motion.span>
                    </motion.div>
                  );
                })}
              </motion.h1>

              {/* Subtitle positioned at the bottom right of ENEDEN */}
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
                animate={{
                  opacity:
                    introPhase === "revealed" || prefersReducedMotion ? 1 : 0,
                  x: introPhase === "revealed" || prefersReducedMotion ? 0 : 20,
                }}
                transition={{ duration: 1, delay: 0.5 }}
                className="absolute -bottom-12 md:-bottom-16 left-1/2 -translate-x-1/2 w-max max-w-[90vw] text-center font-body text-xs md:text-sm font-normal text-white/70"
              >
                {t("subtitle")}
              </motion.p>
            </div>
          </motion.div>

          <div
            className={`absolute bottom-20 left-1/2 -translate-x-1/2 w-48 h-[2px] bg-foreground/10 overflow-hidden transition-opacity duration-500 rounded-full ${
              introPhase === "loading"
                ? "opacity-100"
                : "opacity-0 pointer-events-none"
            }`}
          >
            <motion.div
              className="h-full bg-foreground rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ ease: "linear", duration: 0.1 }}
            />
          </div>

          {/* Scroll indicator */}
          <motion.div
            style={prefersReducedMotion ? undefined : { opacity: textOpacity }}
            className={`absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 transition-opacity duration-1000 ${
              introPhase === "revealed"
                ? "opacity-100"
                : "opacity-0 pointer-events-none"
            }`}
          >
            <span className="font-body text-[10px] uppercase tracking-[0.3em] text-white/60">
              {t("scrollHint")}
            </span>
            <div className="w-[1px] h-12 bg-white/20 overflow-hidden relative">
              <motion.div
                className="w-full h-1/2 bg-white absolute top-0"
                animate={
                  prefersReducedMotion
                    ? { top: "0%" }
                    : { top: ["-50%", "100%"] }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 1.5, repeat: Infinity, ease: "linear" }
                }
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
