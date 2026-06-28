"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";

export function CTASection() {
  const t = useTranslations("cta");

  return (
    <section
      id="action"
      className="py-28 md:py-32 bg-background text-center px-8 flex flex-col items-center justify-center min-h-[60vh] relative overflow-hidden"
    >
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-72 rounded-full pointer-events-none bg-[radial-gradient(circle,color-mix(in_oklch,var(--accent)_10%,transparent)_0%,transparent_70%)]"
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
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
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        <h2 className="font-display text-3xl md:text-4xl leading-tight text-foreground mb-4">
          {t("heading")}
        </h2>

        <p className="font-body text-base font-light text-muted-foreground leading-relaxed max-w-lg mx-auto mb-8">
          {t("body")}
        </p>

        <motion.div
          className="inline-block rounded-sm bg-accent text-accent-foreground font-body text-xs font-medium tracking-widest uppercase px-8 py-4 transition-colors duration-300 cursor-pointer hover:bg-accent/80"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          animate={{
            boxShadow: [
              "0 0 20px color-mix(in oklch, var(--accent) 20%, transparent)",
              "0 0 40px color-mix(in oklch, var(--accent) 60%, transparent)",
              "0 0 20px color-mix(in oklch, var(--accent) 20%, transparent)",
            ],
          }}
          transition={{
            boxShadow: {
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
        >
          <Link href="/map">{t("button")}</Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
