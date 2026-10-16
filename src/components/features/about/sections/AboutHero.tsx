"use client";

import { ArrowDown } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

import Image from "@/components/ui/image";
import {
  Eyebrow,
  journalHeading,
  stickerButton,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";

import { containerWide } from "./shared";

const jumpSections = ["story", "mvv", "team", "contact"] as const;

/** The mascot standing inside a pencilled compass ring. */
function MascotHero({ alt }: { alt: string }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[16rem] items-center justify-center sm:max-w-sm md:max-w-md">
      <div
        aria-hidden="true"
        className="absolute inset-[8%] rounded-full bg-tape"
      />
      <div
        aria-hidden="true"
        className="absolute inset-[2%] rounded-full border-2 border-dashed border-paper-edge"
      />
      <motion.div
        className="relative w-[64%]"
        animate={prefersReducedMotion ? undefined : { y: [0, -10, 0] }}
        transition={{ duration: 5, ease: "easeInOut", repeat: Infinity }}
      >
        <Image
          src="/mascot-removebg-preview.png"
          alt={alt}
          width={456}
          height={547}
          priority
          sizes="(min-width: 768px) 288px, 64vw"
          className="h-auto w-full drop-shadow-xl"
        />
      </motion.div>
    </div>
  );
}

export function AboutHero() {
  const t = useTranslations("about");
  return (
    <section className="relative px-4 pt-32 pb-16 sm:px-6 md:pt-40 md:pb-24">
      {/* Above the fold: render without a fade so LCP can be reported. */}
      <div
        className={cn(
          containerWide,
          "grid items-center gap-12 md:grid-cols-[1.15fr_0.85fr] md:gap-8",
        )}
      >
        <div className="order-2 text-center md:order-1 md:text-left">
          <Eyebrow tone="primary">{t("hero.eyebrow")}</Eyebrow>
          <h1 className={cn(journalHeading({ size: "hero" }), "mt-4")}>
            <span className="block">{t("hero.titleLead")}</span>
            <span className="block text-primary italic">
              {t("hero.titleAccent")}
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink/70 md:mx-0">
            {t("hero.subtitle")}
          </p>

          <nav
            aria-label={t("hero.jumpLabel")}
            className="mt-8 flex flex-wrap justify-center gap-2.5 md:justify-start"
          >
            {jumpSections.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                className={stickerButton({ size: "sm", raised: false })}
              >
                {t(`hero.jump.${id}`)}
                <ArrowDown size={14} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>

        <div className="order-1 md:order-2">
          <MascotHero alt={t("mascot.alt")} />
        </div>
      </div>
    </section>
  );
}
