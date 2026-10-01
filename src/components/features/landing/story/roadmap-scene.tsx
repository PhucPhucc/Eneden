"use client";

import { MapPinned } from "lucide-react";
import {
  motion,
  type MotionValue,
  useScroll,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRef } from "react";

import {
  type Milestone,
  readItems,
  readString,
  ROADMAP_MASCOT_ILLUSTRATIONS,
  StoryCopy,
} from "./story-helpers";

export function MilestoneCard({
  milestone,
  index,
  progress,
}: {
  milestone: Milestone;
  index: number;
  progress: MotionValue<number>;
}) {
  const start = 0.12 + index * 0.2;
  const opacity = useTransform(progress, [start, start + 0.13], [0, 1]);
  const x = useTransform(
    progress,
    [start, start + 0.13],
    [index % 2 === 0 ? -30 : 30, 0],
  );
  const mascot = ROADMAP_MASCOT_ILLUSTRATIONS[index];
  const isEven = index % 2 === 0;

  return (
    <motion.div
      className={`relative flex w-full items-center gap-5 md:w-1/2 ${isEven ? "md:self-start md:pr-16 md:text-right" : "md:ml-auto md:pl-16 md:text-left"}`}
      style={{ x, opacity }}
    >
      {/* Node Dot on central line */}
      <div
        className={`absolute hidden size-4 rounded-full border-4 border-background bg-accent shadow-[0_0_0_5px_rgba(232,184,74,.15)] md:block ${isEven ? "right-[-8px]" : "left-[-8px]"}`}
      />

      {/* Mascot Image - Positioned symmetrically on the opposite side of the timeline line */}
      {mascot && (
        <div
          className={`hidden md:flex absolute top-1/2 -translate-y-1/2 items-center justify-center ${
            isEven
              ? "left-[calc(100%+2.5rem)] text-left"
              : "right-[calc(100%+2.5rem)] text-right"
          }`}
        >
          <div className="relative h-32 w-32 drop-shadow-xl transition-transform duration-500 hover:scale-110 hover:-translate-y-1">
            <Image
              src={mascot}
              alt={milestone.title}
              fill
              className="object-contain"
              sizes="128px"
            />
          </div>
        </div>
      )}

      {/* Milestone Text Card */}
      <div className="group flex-1 rounded-3xl border border-border bg-card p-6 backdrop-blur-sm shadow-xl transition-all duration-300 hover:border-accent/30">
        <span className="font-body text-xs font-semibold tracking-[0.2em] text-accent-ink">
          {milestone.year}
        </span>
        <h3 className="mt-2 font-display text-3xl text-foreground">
          {milestone.title}
        </h3>
        <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">
          {milestone.body}
        </p>

        {/* Mascot inside card for small screens when desktop position is hidden */}
        {mascot && (
          <div className="relative mt-4 h-24 w-24 mx-auto md:hidden drop-shadow-md">
            <Image
              src={mascot}
              alt={milestone.title}
              fill
              className="object-contain"
              sizes="96px"
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function RoadmapScene({ isMobile }: { isMobile: boolean }) {
  const t = useTranslations("landingStory.roadmap");
  const milestones = readItems(
    t.raw("milestones"),
    "landingStory.roadmap.milestones",
    (item, index) => ({
      year: readString(item.year, `milestones[${index}].year`),
      title: readString(item.title, `milestones[${index}].title`),
      body: readString(item.body, `milestones[${index}].body`),
    }),
  );
  const locale = useLocale();
  const sceneRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end end"],
  });
  const lineScale = useTransform(scrollYProgress, [0.05, 0.9], [0, 1]);

  if (isMobile) {
    return (
      <section className="relative bg-background py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklch,var(--accent)_10%,transparent),transparent_48%)]" />
        <div className="relative z-10 flex flex-col gap-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <StoryCopy
              eyebrow={t("eyebrow")}
              title={t("title")}
              body={t("body")}
            />
          </motion.div>

          <div className="relative border-l border-accent/20 pl-6 ml-2 space-y-6 mt-2">
            <motion.div
              className="absolute left-0 top-0 bottom-0 w-px bg-accent origin-top"
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut" }}
            />

            {milestones.map((milestone, index) => {
              const mascot = ROADMAP_MASCOT_ILLUSTRATIONS[index];
              return (
                <motion.div
                  key={milestone.year}
                  className="relative flex items-center gap-4 rounded-2xl border border-border bg-card p-4 backdrop-blur-sm"
                  initial={{ opacity: 0, x: -25 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{
                    duration: 0.6,
                    ease: "easeOut",
                    delay: index * 0.15,
                  }}
                >
                  <div className="absolute -left-[30px] top-1/2 -translate-y-1/2 size-3 rounded-full bg-accent border-2 border-background shadow-[0_0_10px_rgba(232,184,74,.5)]" />
                  {mascot && (
                    <div className="relative size-20 shrink-0 drop-shadow-md">
                      <Image
                        src={mascot}
                        alt={milestone.title}
                        fill
                        className="object-contain"
                        sizes="80px"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <span className="font-body text-xs font-semibold tracking-wider text-accent-ink">
                      {milestone.year}
                    </span>
                    <h3 className="mt-1 font-display text-2xl text-foreground leading-tight">
                      {milestone.title}
                    </h3>
                    <p className="mt-1 font-body text-sm text-muted-foreground leading-relaxed">
                      {milestone.body}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Link
              href={`/${locale}/map`}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-4 font-body text-xs font-semibold uppercase tracking-wider text-accent-foreground shadow-lg shadow-accent/15 transition-transform active:scale-95"
            >
              <MapPinned size={16} />
              {milestones[milestones.length - 1]?.body}
            </Link>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sceneRef} className="relative h-[230vh] bg-background">
      <div className="sticky top-0 min-h-screen overflow-hidden py-20 md:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklch,var(--accent)_10%,transparent),transparent_48%)]" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-4 font-body text-[10px] font-semibold uppercase tracking-[0.24em] text-accent-ink">
              {t("eyebrow")}
            </p>
            <h2 className="font-display text-5xl leading-[0.98] tracking-tight text-foreground md:text-7xl">
              {t("title")}
            </h2>
            <p className="mx-auto mt-6 max-w-xl font-body text-base font-light leading-relaxed text-muted-foreground">
              {t("body")}
            </p>
          </div>
          <div className="relative mx-auto mt-14 max-w-4xl md:mt-20">
            <div className="absolute bottom-0 left-0 top-0 w-px bg-foreground/10 md:left-1/2 md:-translate-x-1/2" />
            <motion.div
              className="absolute left-0 top-0 w-px origin-top bg-accent md:left-1/2 md:-translate-x-1/2"
              style={{ height: "100%", scaleY: lineScale }}
            />
            <div className="flex flex-col gap-5 md:gap-8">
              {milestones.map((milestone, index) => (
                <MilestoneCard
                  key={milestone.year}
                  milestone={milestone}
                  index={index}
                  progress={scrollYProgress}
                />
              ))}
            </div>
          </div>
          <Link
            href={`/${locale}/map`}
            className="mx-auto mt-10 flex w-fit items-center gap-2 rounded-full bg-accent px-6 py-3 font-body text-xs font-semibold uppercase tracking-[0.16em] text-accent-foreground transition-transform hover:-translate-y-1 md:mt-14"
          >
            <MapPinned size={16} aria-hidden="true" />
            {milestones[milestones.length - 1]?.body}
          </Link>
        </div>
      </div>
    </section>
  );
}
