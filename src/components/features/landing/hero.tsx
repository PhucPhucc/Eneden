"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useLocale } from "next-intl";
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
  const locale = useLocale();
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const bgScale = useTransform(scrollY, [0, 600], [1.08, 1]);
  const bgY = useTransform(scrollY, [0, 600], ["0%", "10%"]);
  const contentY = useTransform(scrollY, [0, 400], ["0%", "25%"]);
  const contentOpacity = useTransform(scrollY, [0, 400], [1, 0]);

  return (
    <section
      id="hero"
      className="relative flex h-[100svh] min-h-[680px] w-full items-center justify-center overflow-hidden bg-[#091812]"
    >
      <motion.div
        className="absolute inset-[-6%] bg-cover bg-[center_58%] will-change-transform"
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
      <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(4,20,14,.8),transparent_48%,rgba(4,20,14,.2))]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_80%,color-mix(in_oklch,var(--primary)_15%,transparent)_0%,transparent_55%)]" />
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-[8%] bottom-[-28%] aspect-square rounded-full border border-accent/20 md:inset-x-[28%] md:bottom-[-42%]"
        style={{ rotate: useTransform(scrollY, [0, 700], [0, 16]) }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#07130f]/80 to-transparent"
      />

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
        className="relative z-10 mx-auto mt-16 max-w-5xl px-6 text-center md:mt-0 md:px-8"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <motion.span
          className="mb-7 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-background/20 px-4 py-1.5 font-body text-xs font-medium uppercase tracking-[0.24em] text-accent backdrop-blur-md"
          initial={
            prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.9 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: easeOut, delay: 0.2 }}
        >
          {t("eyebrow")}
        </motion.span>

        <h1 className="font-display tracking-tight leading-tight mb-6">
          <motion.span
            className="block text-5xl leading-[0.95] text-foreground sm:text-6xl md:text-7xl lg:text-8xl"
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 40, filter: "blur(10px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 1,
              ease: easeOut,
              delay: 0.45,
            }}
          >
            {t("heading")}
          </motion.span>
        </h1>

        <motion.p
          className="mx-auto max-w-2xl font-body text-base font-light leading-relaxed text-muted-foreground md:text-lg"
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, y: 24, filter: "blur(6px)" }
          }
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, ease: easeOut, delay: 0.85 }}
        >
          {t("subtitle")}
        </motion.p>

        <motion.div
          className="mx-auto mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: easeOut, delay: 1.1 }}
        >
          <Link
            href={`/${locale}/map`}
            className="inline-flex items-center justify-center rounded-full bg-accent px-7 py-3.5 font-body text-xs font-semibold uppercase tracking-[0.18em] text-accent-foreground shadow-[0_0_30px_color-mix(in_oklch,var(--accent)_24%,transparent)] transition-transform duration-300 hover:-translate-y-1"
          >
            {t("cta")}
          </Link>
          <a
            href="#story"
            className="inline-flex items-center justify-center rounded-full border border-foreground/20 bg-background/10 px-7 py-3.5 font-body text-xs font-medium uppercase tracking-[0.18em] text-foreground backdrop-blur-md transition-colors duration-300 hover:border-accent/50 hover:text-accent"
          >
            {t("storyCta")}
          </a>
        </motion.div>

        <motion.div
          className="mx-auto mt-9 h-px max-w-xs bg-gradient-to-r from-transparent via-accent/50 to-transparent"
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
