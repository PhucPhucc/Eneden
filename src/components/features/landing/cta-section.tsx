"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { hasLocale } from "@/i18n/config";

export function CTASection() {
  const t = useTranslations("cta");
  const prefersReducedMotion = useReducedMotion();
  const pathname = usePathname();
  const pathnameLocale = pathname.split("/")[1] ?? "";
  const locale = hasLocale(pathnameLocale) ? pathnameLocale : "vi";

  return (
    <section
      id="action"
      className="relative flex min-h-[58vh] flex-col items-center justify-center overflow-hidden bg-background px-8 py-28 text-center md:py-32"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,color-mix(in_oklch,var(--primary)_14%,transparent)_0%,transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-[12%] bottom-[-60%] aspect-square rounded-full border border-accent/15 md:inset-x-[32%]"
      />
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-72 rounded-full pointer-events-none bg-[radial-gradient(circle,color-mix(in_oklch,var(--accent)_10%,transparent)_0%,transparent_70%)]"
        animate={
          prefersReducedMotion
            ? { scale: 1, opacity: 0.5 }
            : { scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }
        }
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        className="relative z-10"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2 className="font-display text-3xl md:text-4xl leading-tight text-foreground mb-4">
          {t("heading")}
        </h2>

        <p className="font-body text-base font-light text-muted-foreground leading-relaxed max-w-lg mx-auto mb-8">
          {t("body")}
        </p>

        <motion.div
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.98 }}
          className="inline-block"
        >
          <Link
            href={`/${locale}/map`}
            className="inline-flex items-center rounded-full bg-accent text-accent-foreground font-body text-xs font-medium tracking-widest uppercase px-8 py-4 transition-colors duration-300 hover:bg-accent/80"
          >
            {t("button")}
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
