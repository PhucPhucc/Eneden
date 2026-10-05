"use client";

import {
  CloudRain,
  Factory,
  type LucideIcon,
  Trees,
  TriangleAlert,
} from "lucide-react";
import { motion, type MotionValue, useTransform } from "motion/react";
import { useTranslations } from "next-intl";

import { PinnedSection } from "./pinned-section";
import { Eyebrow, useSharpMotion } from "./shared";

interface Threat {
  title: string;
  body: string;
}

const ICONS: LucideIcon[] = [TriangleAlert, Trees, CloudRain, Factory];
const STEP = 0.17;

function ThreatCard({
  threat,
  index,
  isLast,
  progress,
  sharp,
}: {
  threat: Threat;
  index: number;
  isLast: boolean;
  progress: MotionValue<number>;
  sharp: boolean;
}) {
  const enter = 0.1 + index * STEP;
  const fade = enter + 0.22;
  const x = useTransform(progress, [enter, enter + 0.1], [90, 0]);
  const opacity = useTransform(
    progress,
    [enter, enter + 0.08, fade, fade + 0.1],
    [0, 1, 1, isLast ? 1 : 0.35],
  );
  const blur = useTransform(progress, [fade, fade + 0.1], [0, isLast ? 0 : 5]);
  const filter = useTransform(blur, (value) => `blur(${value}px)`);
  const Icon = ICONS[index % ICONS.length];

  return (
    <motion.li
      // A new element once the pointer is known, so no blur lingers.
      key={sharp ? "sharp" : "blurred"}
      style={sharp ? { x, opacity } : { x, opacity, filter }}
      className="flex gap-4 rounded-2xl border border-white/10 bg-black/35 p-4 backdrop-blur-md sm:p-5 pointer-coarse:bg-black/60 pointer-coarse:backdrop-blur-none"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white/80">
        <Icon className="size-5" aria-hidden />
      </span>
      <div>
        <h3 className="text-sm font-semibold text-balance text-white sm:text-base">
          {threat.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-pretty text-white/60 sm:text-sm">
          {threat.body}
        </p>
      </div>
    </motion.li>
  );
}

function ThreatsContent({ progress }: { progress: MotionValue<number> }) {
  const t = useTranslations("landing.threats");
  const threats = t.raw("items") as Threat[];
  const headOpacity = useTransform(progress, [0, 0.08, 0.92, 1], [0, 1, 1, 0]);
  const signalOpacity = useTransform(progress, [0.72, 0.82], [0, 1]);
  // Fade the dimming in and out with the chapter: a static overlay slides in
  // with the sticky panel and reads as a hard black band between chapters.
  const dimOpacity = useTransform(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
  const sharp = useSharpMotion();

  return (
    <div className="relative h-full">
      <motion.div
        style={{ opacity: dimOpacity }}
        className="pointer-events-none absolute inset-0 bg-black/45"
      />
      <div className="relative mx-auto grid h-full max-w-7xl content-center gap-8 px-4 sm:px-8 md:grid-cols-2 md:gap-16">
        <motion.div style={{ opacity: headOpacity }} className="self-center">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <h2 className="font-heading text-3xl leading-tight text-balance text-white sm:text-5xl">
            {t("title")}
          </h2>
          <motion.p
            style={{ opacity: signalOpacity }}
            className="mt-6 font-heading text-xl text-balance text-white/55 italic sm:text-2xl"
          >
            {t("signal")}
          </motion.p>
        </motion.div>

        <ol className="flex flex-col gap-3 self-center">
          {threats.map((threat, index) => (
            <ThreatCard
              key={threat.title}
              threat={threat}
              index={index}
              isLast={index === threats.length - 1}
              progress={progress}
              sharp={sharp}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}

export function ThreatsSection() {
  return (
    <PinnedSection section="threats" className="h-[320vh]">
      {(progress) => <ThreatsContent progress={progress} />}
    </PinnedSection>
  );
}
