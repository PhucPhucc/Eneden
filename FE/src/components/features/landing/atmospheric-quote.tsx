"use client";

import { motion } from "motion/react";
import { useTranslations } from "next-intl";

export function AtmosphericQuote() {
  const t = useTranslations();
  const quote = t("quote");

  return (
    <section className="py-28 md:py-32 px-8 bg-background relative z-10">
      <div className="max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: "easeOut" }}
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
            <path d="M10 10l.2-.2M14 10l.2-.2M12 14l.2-.2" />
            <path d="M3 12c0 1.5.5 3 1.5 4" />
            <path d="M3 12c0-1.5.5-3 1.5-4" />
            <path d="M21 12c0-1.5-.5-3-1.5-4" />
            <path d="M21 12c0 1.5-.5 3-1.5 4" />
            <path d="M12 21c1.5 0 3-.5 4-1.5" />
            <path d="M12 21c-1.5 0-3-.5-4-1.5" />
            <path d="M12 3c1.5 0 3 .5 4 1.5" />
            <path d="M12 3c-1.5 0-3 .5-4 1.5" />
            <circle cx="12" cy="12" r="1" fill="currentColor" />
          </svg>
        </motion.div>

        <motion.p
          className="font-display text-3xl md:text-4xl leading-tight text-foreground"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
        >
          {quote}
        </motion.p>

        <motion.div
          className="w-16 h-px bg-muted-foreground/30 mx-auto mt-8"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
          style={{ transformOrigin: "center" }}
        />
      </div>
    </section>
  );
}
