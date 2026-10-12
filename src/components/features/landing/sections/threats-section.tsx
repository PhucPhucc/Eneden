"use client";

import {
  CloudRain,
  Factory,
  type LucideIcon,
  Trees,
  TriangleAlert,
} from "lucide-react";
import { motion, type MotionValue, useTransform } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { localize } from "@/lib/locale-text";
import { useAllAnimals } from "@/lib/queries";
import { facesAnyThreat } from "@/lib/threat-kinds";
import type { AnimalThreatKind } from "@/types/animal";

import { PinnedSection } from "./pinned-section";
import { Eyebrow, useSharpMotion } from "./shared";

interface Threat {
  title: string;
  body: string;
}

const ICONS: LucideIcon[] = [TriangleAlert, Trees, CloudRain, Factory];
const STEP = 0.17;

/** The species-page threat kinds each landing threat covers, in item order. */
const THREAT_KINDS: readonly (readonly AnimalThreatKind[])[] = [
  ["hunting", "trade"],
  ["habitat-loss"],
  ["climate"],
  ["pollution"],
];

/** A few names are enough to make a threat concrete; more would crowd it. */
const MAX_AFFECTED = 3;

interface AffectedSpecies {
  slug: string;
  name: string;
}

function ThreatCard({
  threat,
  index,
  isLast,
  progress,
  sharp,
  affected,
}: {
  threat: Threat;
  index: number;
  isLast: boolean;
  progress: MotionValue<number>;
  sharp: boolean;
  affected: AffectedSpecies[];
}) {
  const t = useTranslations("landing.threats");
  const locale = useLocale();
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
      className="flex gap-3 rounded-2xl border border-white/10 bg-black/35 p-3 backdrop-blur-md sm:gap-4 sm:p-5 pointer-coarse:bg-black/60 pointer-coarse:backdrop-blur-none"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white/80 sm:size-10">
        <Icon className="size-4 sm:size-5" aria-hidden />
      </span>
      <div>
        <h3 className="text-sm font-semibold text-balance text-white sm:text-base">
          {threat.title}
        </h3>
        <p className="mt-0.5 text-xs leading-snug sm:mt-1 sm:leading-relaxed text-pretty text-white/60 sm:text-sm">
          {threat.body}
        </p>
        {affected.length ? (
          // Pencilled tags, like notes in the margin, that open the species.
          <ul
            aria-label={t("affected")}
            className="mt-3 hidden flex-wrap gap-1.5 sm:flex"
          >
            {affected.map((species) => (
              <li key={species.slug}>
                <Link
                  href={`/${locale}/animal/${species.slug}`}
                  className="inline-flex rounded-full border border-dashed border-amber-200/40 px-2.5 py-0.5 font-cute text-xs text-amber-100/90 transition-colors hover:border-amber-200 hover:text-amber-50"
                >
                  {species.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </motion.li>
  );
}

function ThreatsContent({ progress }: { progress: MotionValue<number> }) {
  const t = useTranslations("landing.threats");
  const locale = useLocale();
  const threats = t.raw("items") as Threat[];
  const { data: animals } = useAllAnimals();
  const affectedBy = (index: number): AffectedSpecies[] => {
    const kinds = THREAT_KINDS[index] ?? [];
    return (animals ?? [])
      .filter((animal) => facesAnyThreat(animal, kinds))
      .slice(0, MAX_AFFECTED)
      .map((animal) => ({
        slug: animal.slug,
        name: localize(animal, "name", locale),
      }));
  };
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
      <div className="relative mx-auto grid h-full max-w-7xl content-center gap-5 px-4 sm:gap-8 sm:px-8 md:grid-cols-2 md:gap-16">
        <motion.div style={{ opacity: headOpacity }} className="self-center">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <h2 className="font-heading text-2xl leading-tight text-balance text-white sm:text-5xl">
            {t("title")}
          </h2>
          <motion.p
            style={{ opacity: signalOpacity }}
            className="mt-3 font-heading text-lg text-balance text-white/55 italic sm:mt-6 sm:text-2xl"
          >
            {t("signal")}
          </motion.p>
        </motion.div>

        <ol className="flex flex-col gap-2 self-center sm:gap-3">
          {threats.map((threat, index) => (
            <ThreatCard
              key={threat.title}
              threat={threat}
              index={index}
              isLast={index === threats.length - 1}
              progress={progress}
              sharp={sharp}
              affected={affectedBy(index)}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}

export function ThreatsSection() {
  return (
    <PinnedSection section="threats" className="h-[240vh] md:h-[320vh]">
      {(progress) => <ThreatsContent progress={progress} />}
    </PinnedSection>
  );
}
