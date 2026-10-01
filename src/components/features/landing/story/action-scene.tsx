"use client";

import { Eye, Share2, ShieldCheck } from "lucide-react";
import {
  motion,
  type MotionValue,
  useScroll,
  useTransform,
} from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import {
  ACTION_STEP_ILLUSTRATIONS,
  readItems,
  readString,
  type Step,
  StoryCopy,
} from "./story-helpers";

export function ActionCard({
  step,
  index,
  progress,
}: {
  step: Step;
  index: number;
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(
    progress,
    [0.14 + index * 0.12, 0.3 + index * 0.12, 0.9],
    [0, 1, 1],
  );
  const y = useTransform(
    progress,
    [0.14 + index * 0.12, 0.3 + index * 0.12],
    [35, 0],
  );
  const icons = [Eye, ShieldCheck, Share2] as const;
  const Icon = icons[index];
  const illustration = ACTION_STEP_ILLUSTRATIONS[index];

  return (
    <motion.article
      className="group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-foreground/10 bg-card p-6 shadow-2xl backdrop-blur-xl md:p-8"
      style={{ opacity, y }}
    >
      <div>
        <div className="mb-5 flex items-center justify-between">
          <span className="font-body text-xs font-semibold tracking-[0.2em] text-accent-ink">
            {step.number}
          </span>
          <span className="flex size-10 items-center justify-center rounded-2xl bg-accent/10 text-accent-ink">
            <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
          </span>
        </div>
        {illustration && (
          <div className="relative mb-6 h-48 w-full drop-shadow-md transition-transform duration-500 group-hover:scale-105">
            <Image
              src={illustration}
              alt={step.title}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        )}
        <h3 className="font-display text-2xl font-bold leading-tight text-foreground md:text-3xl">
          {step.title}
        </h3>
        <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
          {step.body}
        </p>
      </div>
    </motion.article>
  );
}

export function ActionScene({ isMobile }: { isMobile: boolean }) {
  const t = useTranslations("landingStory.action");
  const steps = readItems(
    t.raw("steps"),
    "landingStory.action.steps",
    (item, index) => ({
      number: readString(item.number, `steps[${index}].number`),
      title: readString(item.title, `steps[${index}].title`),
      body: readString(item.body, `steps[${index}].body`),
    }),
  );
  const sceneRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end end"],
  });

  if (isMobile) {
    return (
      <section className="relative bg-background py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,color-mix(in_oklch,var(--accent)_6%,transparent),transparent_58%)]" />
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

          <div className="flex flex-col gap-6">
            {steps.map((step, index) => {
              const icons = [Eye, ShieldCheck, Share2] as const;
              const Icon = icons[index];
              const illustration = ACTION_STEP_ILLUSTRATIONS[index];
              return (
                <motion.article
                  key={step.number}
                  className="group relative overflow-hidden rounded-2xl border border-foreground/10 bg-card p-6 shadow-lg backdrop-blur-md"
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{
                    duration: 0.6,
                    ease: "easeOut",
                    delay: index * 0.15,
                  }}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-body text-xs font-semibold tracking-wider text-accent-ink">
                      {step.number}
                    </span>
                    <span className="flex size-9 items-center justify-center rounded-xl bg-accent/10 text-accent-ink">
                      <Icon size={18} strokeWidth={1.5} />
                    </span>
                  </div>
                  {illustration && (
                    <div className="relative mb-5 h-44 w-full drop-shadow-md">
                      <Image
                        src={illustration}
                        alt={step.title}
                        fill
                        className="object-contain"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </div>
                  )}
                  <h3 className="font-display text-2xl text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 font-body text-sm text-muted-foreground leading-relaxed">
                    {step.body}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sceneRef} className="relative h-[190vh] bg-background">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,color-mix(in_oklch,var(--accent)_10%,transparent),transparent_58%)]" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 md:px-10">
          <StoryCopy
            eyebrow={t("eyebrow")}
            title={t("title")}
            body={t("body")}
          />
          <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-6">
            {steps.map((step, index) => (
              <ActionCard
                key={step.number}
                step={step}
                index={index}
                progress={scrollYProgress}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
