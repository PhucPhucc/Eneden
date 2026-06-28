"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useTranslations } from "next-intl";

const BACKGROUND_URL =
  "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1920&q=80";

const easeOut = [0.22, 1, 0.36, 1] as const;

function FloatingOrb({
  className,
  delay = 0,
  duration = 8,
}: {
  className: string;
  delay?: number;
  duration?: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className} aria-hidden="true" />;
  }

  return (
    <motion.div
      aria-hidden="true"
      className={className}
      animate={{
        y: [0, -24, 0],
        x: [0, 12, 0],
        scale: [1, 1.08, 1],
        opacity: [0.4, 0.7, 0.4],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    />
  );
}

export function Hero() {
  const t = useTranslations("hero");
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const bgScale = useTransform(scrollY, [0, 600], [1.08, 1]);
  const bgY = useTransform(scrollY, [0, 600], ["0%", "10%"]);
  const contentY = useTransform(scrollY, [0, 400], ["0%", "25%"]);
  const contentOpacity = useTransform(scrollY, [0, 400], [1, 0]);

  const headingLines = t("heading").split("\n");

  return (
    <section
      id="hero"
      className="relative w-full h-screen flex items-center justify-center overflow-hidden"
    >
      <motion.div
        className="absolute inset-0 bg-cover bg-center will-change-transform"
        style={{
          backgroundImage: `url('${BACKGROUND_URL}')`,
          scale: bgScale,
          y: bgY,
        }}
        initial={prefersReducedMotion ? false : { scale: 1.2 }}
        animate={{ scale: prefersReducedMotion ? 1 : 1.08 }}
        transition={{ duration: 2.4, ease: easeOut }}
      />

      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_80%,color-mix(in_oklch,var(--primary)_15%,transparent)_0%,transparent_55%)]" />

      <FloatingOrb
        className="absolute top-1/4 left-1/4 size-64 rounded-full bg-accent/10 blur-3xl"
        delay={0}
        duration={9}
      />
      <FloatingOrb
        className="absolute bottom-1/3 right-1/5 size-48 rounded-full bg-primary/10 blur-3xl"
        delay={1.5}
        duration={11}
      />
      <FloatingOrb
        className="absolute top-1/3 right-1/4 size-32 rounded-full bg-chart-3/10 blur-2xl"
        delay={0.8}
        duration={7}
      />

      <motion.div
        className="relative z-10 text-center px-6 md:px-8 max-w-5xl mx-auto mt-20 md:mt-0"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <motion.span
          className="inline-block px-4 py-1.5 rounded-full border border-accent/25 bg-accent/10 text-accent font-body text-xs font-medium tracking-widest uppercase mb-8"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: easeOut, delay: 0.2 }}
        >
          {t("eyebrow")}
        </motion.span>

        <h1 className="font-display tracking-tight leading-tight mb-6">
          {headingLines.map((line, index) => (
            <motion.span
              key={line}
              className="block text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-foreground"
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 40, filter: "blur(10px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{
                duration: 1,
                ease: easeOut,
                delay: 0.45 + index * 0.15,
              }}
            >
              {line}
            </motion.span>
          ))}
        </h1>

        <motion.p
          className="font-body text-base md:text-lg font-light text-muted-foreground leading-relaxed max-w-2xl mx-auto"
          initial={
            prefersReducedMotion ? false : { opacity: 0, y: 24, filter: "blur(6px)" }
          }
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, ease: easeOut, delay: 0.85 }}
        >
          {t("subtitle")}
        </motion.p>

        <motion.div
          className="mt-10 h-px max-w-xs mx-auto bg-gradient-to-r from-transparent via-accent/50 to-transparent"
          initial={prefersReducedMotion ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: easeOut, delay: 1.1 }}
        />
      </motion.div>

      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 z-10 text-accent"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.8 }}
      >
        <span className="font-body text-xs tracking-widest uppercase text-muted-foreground">
          {t("scrollHint")}
        </span>
        <motion.div
          animate={prefersReducedMotion ? {} : { y: [0, 8, 0] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-70"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </motion.div>
      </motion.div>
    </section>
  );
}
