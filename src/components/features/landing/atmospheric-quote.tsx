"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

export function AtmosphericQuote() {
  const t = useTranslations();
  const quote = t("quote");
  const prefersReducedMotion = useReducedMotion();

  const words = quote.split(" ");

  return (
    <section className="relative z-10 overflow-hidden bg-background px-8 py-32 md:py-44">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,color-mix(in_oklch,var(--accent)_4%,transparent)_0%,transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 size-[min(90vw,48rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/10"
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 size-[min(62vw,32rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/10"
      />

      <div className="max-w-3xl mx-auto text-center relative">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 text-accent"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mx-auto opacity-80"
            aria-hidden="true"
          >
            <path d="M12 2a10 10 0 1 0 10 10" />
            <path d="M12 6v6l4 2" />
          </svg>
        </motion.div>

        <p className="font-display text-2xl md:text-3xl lg:text-4xl leading-snug text-foreground">
          {prefersReducedMotion
            ? quote
            : words.map((word, index) => (
                <motion.span
                  key={`${word}-${index}`}
                  className="inline-block mr-[0.3em]"
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {word}
                </motion.span>
              ))}
        </p>

        <motion.div
          className="w-16 h-px bg-accent/40 mx-auto mt-10"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
          style={{ transformOrigin: "center" }}
        />
      </div>
    </section>
  );
}
