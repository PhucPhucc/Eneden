"use client";

import {
  ArrowDown,
  Compass,
  Eye,
  MapPinned,
  Share2,
  ShieldCheck,
} from "lucide-react";
import {
  motion,
  type MotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRef } from "react";

const SARUS_CRANE_IMAGE =
  "https://seudongthap.vn/storage/uploads/sếu%208-1_1699454886.jpg";
const WETLAND_IMAGE =
  "https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1800&q=85";

type Step = { number: string; title: string; body: string };
type Milestone = { year: string; title: string; body: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown, path: string): string {
  if (typeof value !== "string") {
    throw new Error(`${path} must be a string`);
  }
  return value;
}

function readItems<T>(
  value: unknown,
  path: string,
  mapItem: (item: Record<string, unknown>, index: number) => T,
): T[] {
  if (!Array.isArray(value)) {
    throw new Error(`${path} must be an array`);
  }

  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`${path}[${index}] must be an object`);
    }
    return mapItem(item, index);
  });
}

function StoryCopy({
  eyebrow,
  title,
  body,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  body: string;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`max-w-md ${align === "right" ? "md:ml-auto md:text-right" : ""}`}
    >
      <p className="mb-4 font-body text-[10px] font-semibold uppercase tracking-[0.24em] text-accent">
        {eyebrow}
      </p>
      <h2 className="font-display text-4xl leading-[0.98] tracking-tight text-foreground sm:text-5xl md:text-6xl">
        {title}
      </h2>
      <p className="mt-6 font-body text-base font-light leading-relaxed text-muted-foreground md:text-lg">
        {body}
      </p>
    </div>
  );
}

function MapScene() {
  const t = useTranslations("landingStory.intro");
  const sceneRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end end"],
  });
  const mapScale = useTransform(scrollYProgress, [0, 0.75, 1], [0.72, 1, 1.12]);
  const mapOpacity = useTransform(
    scrollYProgress,
    [0, 0.15, 0.9],
    [0.2, 1, 0.7],
  );
  const lineProgress = useTransform(scrollYProgress, [0.12, 0.7], [0, 1]);
  const copyY = useTransform(scrollYProgress, [0, 0.22, 0.8], [40, 0, -20]);

  return (
    <section
      ref={sceneRef}
      className="relative h-[230vh] bg-[#0b1c17]"
      id="story"
      data-story="ecosystem-story"
    >
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(78,126,75,.24),transparent_50%),linear-gradient(180deg,#0b1c17,#07110e)]" />
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(210,230,207,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(210,230,207,.08)_1px,transparent_1px)] [background-size:72px_72px]" />

        <motion.div
          className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-6 md:grid-cols-2 md:px-10"
          style={{ y: copyY }}
        >
          <StoryCopy
            eyebrow={t("eyebrow")}
            title={t("title")}
            body={t("body")}
          />

          <motion.div
            className="relative mx-auto flex aspect-square w-full max-w-[34rem] items-center justify-center"
            style={{ scale: mapScale, opacity: mapOpacity }}
          >
            <div className="absolute inset-[9%] rounded-full border border-primary/30 shadow-[0_0_120px_rgba(91,154,108,.18)]" />
            <div className="absolute inset-[18%] rounded-full border border-accent/20" />
            <svg
              viewBox="0 0 500 500"
              className="relative h-full w-full"
              aria-label={t("signal")}
              role="img"
            >
              <motion.path
                d="M105 106C164 144 172 205 221 241C267 276 309 251 362 302C395 334 391 382 425 415"
                fill="none"
                stroke="rgba(218,190,113,.8)"
                strokeWidth="2"
                pathLength={1}
                style={{ pathLength: lineProgress }}
              />
              <motion.path
                d="M62 318C120 298 137 337 198 350C253 362 283 319 335 337C381 352 407 372 450 361"
                fill="none"
                stroke="rgba(126,184,131,.85)"
                strokeWidth="3"
                pathLength={1}
                style={{ pathLength: lineProgress }}
              />
              <path
                d="M92 142L165 99L238 139L285 106L352 143L401 207L376 267L416 321L363 395L274 371L225 418L156 384L117 331L67 291L93 232L58 187Z"
                fill="rgba(98,145,107,.18)"
                stroke="rgba(190,218,186,.48)"
                strokeWidth="1.5"
              />
              {[
                { x: 145, y: 170 },
                { x: 264, y: 214 },
                { x: 348, y: 302 },
                { x: 208, y: 344 },
              ].map((point, index) => (
                <motion.g
                  key={`${point.x}-${point.y}`}
                  style={{ opacity: lineProgress }}
                >
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="13"
                    fill="rgba(226,188,106,.1)"
                  />
                  <circle cx={point.x} cy={point.y} r="4" fill="#e2bc6a" />
                  <text
                    x={point.x + 10}
                    y={point.y - 9}
                    fill="rgba(234,242,228,.7)"
                    fontSize="10"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </text>
                </motion.g>
              ))}
            </svg>
            <p className="absolute bottom-[12%] left-1/2 -translate-x-1/2 whitespace-nowrap font-body text-xs uppercase tracking-[0.2em] text-foreground/60">
              {t("signal")}
            </p>
          </motion.div>
        </motion.div>

        <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-accent/70">
          <ArrowDown className="animate-bounce" size={18} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

function SpeciesScene() {
  const t = useTranslations("landingStory.species");
  const sceneRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end end"],
  });
  const imageScale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [1.18, 1, 1.08],
  );
  const imageY = useTransform(scrollYProgress, [0, 1], [60, -50]);
  const copyOpacity = useTransform(
    scrollYProgress,
    [0.12, 0.3, 0.8, 1],
    [0, 1, 1, 0],
  );
  const copyX = useTransform(
    scrollYProgress,
    [0.1, 0.35, 0.85, 1],
    [-60, 0, 0, 60],
  );

  return (
    <section
      ref={sceneRef}
      className="relative h-[250vh] bg-[#dfe6d9] text-[#14251d]"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.img
          src={WETLAND_IMAGE}
          alt="Wetland landscape in the Mekong Delta"
          className="absolute inset-[-8%] h-[116%] w-[116%] object-cover"
          style={{ scale: imageScale, y: imageY }}
        />
        <motion.div
          aria-hidden="true"
          className="absolute right-[4%] top-[10%] h-[80%] w-[58%] rounded-[2rem] border border-white/15 bg-cover bg-center shadow-2xl md:right-[7%] md:w-[48%]"
          style={{
            backgroundImage: `url('${SARUS_CRANE_IMAGE}')`,
            scale: imageScale,
            y: imageY,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#10231b]/90 via-[#10231b]/35 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10231b]/80 via-transparent to-[#10231b]/15" />

        <motion.div
          className="absolute inset-x-6 top-1/2 z-10 -translate-y-1/2 md:left-[10%] md:right-auto"
          style={{ opacity: copyOpacity, x: copyX }}
        >
          <div className="max-w-xl">
            <p className="mb-4 font-body text-[10px] font-semibold uppercase tracking-[0.24em] text-accent">
              {t("eyebrow")}
            </p>
            <h2 className="font-display text-5xl leading-[0.95] tracking-tight text-white sm:text-6xl md:text-8xl">
              {t("title")}
            </h2>
            <p className="mt-6 max-w-lg font-body text-base font-light leading-relaxed text-white/75 md:text-lg">
              {t("body")}
            </p>
            <div className="mt-8 flex flex-wrap items-end gap-6">
              <div>
                <p className="font-display text-3xl text-accent md:text-4xl">
                  {t("speciesName")}
                </p>
                <p className="mt-1 font-body text-sm italic text-white/60">
                  {t("scientificName")}
                </p>
              </div>
              <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 font-body text-[10px] uppercase tracking-[0.16em] text-white/80 backdrop-blur-md">
                {t("status")}
              </span>
            </div>
          </div>
        </motion.div>

        <div className="absolute bottom-8 right-6 z-10 font-body text-[10px] uppercase tracking-[0.2em] text-white/60 md:right-10">
          <span>{t("speciesName")}</span>
          <span className="ml-2">{t("chapter")}</span>
        </div>
      </div>
    </section>
  );
}

function HabitatLossScene() {
  const t = useTranslations("landingStory.loss");
  const sceneRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end end"],
  });
  const habitatClip = useTransform(
    scrollYProgress,
    [0, 0.42, 0.76, 1],
    [
      "inset(0% 0% 0% 0%)",
      "inset(0% 12% 0% 0%)",
      "inset(8% 42% 0% 0%)",
      "inset(16% 68% 0% 0%)",
    ],
  );
  const imageDesaturate = useTransform(
    scrollYProgress,
    [0, 0.7, 1],
    ["saturate(1)", "saturate(.45)", "saturate(.15)"],
  );
  const copyOpacity = useTransform(
    scrollYProgress,
    [0.15, 0.35, 0.85],
    [0, 1, 1],
  );
  const fractureOpacity = useTransform(scrollYProgress, [0.25, 0.68], [0, 1]);

  return (
    <section ref={sceneRef} className="relative h-[230vh] bg-[#171411]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('${WETLAND_IMAGE}')`,
            clipPath: habitatClip,
            filter: imageDesaturate,
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_45%,rgba(214,116,75,.16),transparent_42%),linear-gradient(90deg,#171411,rgba(23,20,17,.2),#171411)]" />
        {[18, 35, 52, 69].map((left, index) => (
          <motion.div
            key={left}
            className="absolute top-[-10%] h-[120%] w-px origin-top bg-destructive/70 shadow-[0_0_34px_rgba(212,114,84,.7)]"
            style={{
              left: `${left}%`,
              rotate: index % 2 === 0 ? 8 : -10,
              opacity: fractureOpacity,
            }}
          />
        ))}
        <motion.div
          className="absolute inset-x-6 top-1/2 z-10 -translate-y-1/2 md:left-auto md:right-[10%]"
          style={{ opacity: copyOpacity }}
        >
          <StoryCopy
            eyebrow={t("eyebrow")}
            title={t("title")}
            body={t("body")}
            align="right"
          />
          <p className="mt-8 max-w-sm font-body text-xs font-semibold uppercase tracking-[0.18em] text-destructive/80 md:ml-auto md:text-right">
            {t("signal")}
          </p>
        </motion.div>
        <div className="absolute bottom-8 left-6 z-10 font-body text-[10px] uppercase tracking-[0.2em] text-white/45 md:left-10">
          {t("chapter")}
        </div>
      </div>
    </section>
  );
}

function ActionCard({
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

  return (
    <motion.article
      className="relative rounded-[2rem] border border-foreground/10 bg-background/70 p-7 shadow-2xl backdrop-blur-xl md:p-9"
      style={{ opacity, y }}
    >
      <div className="mb-7 flex items-center justify-between">
        <span className="font-body text-xs font-semibold tracking-[0.2em] text-accent">
          {step.number}
        </span>
        <span className="flex size-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
          <Icon size={21} strokeWidth={1.5} aria-hidden="true" />
        </span>
      </div>
      <h3 className="font-display text-3xl leading-tight text-foreground">
        {step.title}
      </h3>
      <p className="mt-4 font-body text-sm leading-relaxed text-muted-foreground">
        {step.body}
      </p>
    </motion.article>
  );
}

function ActionScene() {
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

function MilestoneCard({
  milestone,
  index,
  progress,
}: {
  milestone: Milestone;
  index: number;
  progress: MotionValue<number>;
}) {
  const start = 0.12 + index * 0.2;
  const opacity = useTransform(progress, [start, start + 0.13], [0.25, 1]);
  const x = useTransform(
    progress,
    [start, start + 0.13],
    [index % 2 === 0 ? -30 : 30, 0],
  );

  return (
    <motion.div
      className={`relative flex w-full items-center gap-5 md:w-1/2 ${index % 2 === 0 ? "md:self-start md:pr-16 md:text-right" : "md:ml-auto md:pl-16"}`}
      style={{ opacity, x }}
    >
      <div
        className={`absolute hidden size-4 rounded-full border-4 border-background bg-accent shadow-[0_0_0_5px_rgba(232,184,74,.15)] md:block ${index % 2 === 0 ? "right-[-8px]" : "left-[-8px]"}`}
      />
      <div className="flex-1 rounded-3xl border border-border bg-card/70 p-6 backdrop-blur-sm">
        <span className="font-body text-xs font-semibold tracking-[0.2em] text-accent">
          {milestone.year}
        </span>
        <h3 className="mt-3 font-display text-3xl text-foreground">
          {milestone.title}
        </h3>
        <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">
          {milestone.body}
        </p>
      </div>
    </motion.div>
  );
}

function RoadmapScene() {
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

  return (
    <section ref={sceneRef} className="relative h-[230vh] bg-[#0d1d17]">
      <div className="sticky top-0 min-h-screen overflow-hidden py-20 md:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(78,126,75,.18),transparent_48%)]" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-4 font-body text-[10px] font-semibold uppercase tracking-[0.24em] text-accent">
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

export function LandingStoryOrchestrator() {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <ReducedMotionStory />;
  }

  return (
    <div className="relative overflow-clip">
      <MapScene />
      <SpeciesScene />
      <HabitatLossScene />
      <ActionScene />
      <RoadmapScene />
    </div>
  );
}

function ReducedMotionStory() {
  const t = useTranslations("landingStory");
  const locale = useLocale();

  return (
    <section
      id="story"
      data-story="ecosystem-story"
      className="bg-background px-6 py-24 md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-4xl">
        <p className="font-body text-xs uppercase tracking-[0.2em] text-accent">
          {t("intro.eyebrow")}
        </p>
        <h2 className="mt-4 font-display text-5xl leading-tight text-foreground">
          {t("intro.title")}
        </h2>
        <p className="mt-6 max-w-2xl font-body text-base leading-relaxed text-muted-foreground">
          {t("intro.body")}
        </p>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <div className="overflow-hidden rounded-3xl">
            <img
              src={WETLAND_IMAGE}
              alt=""
              className="h-64 w-full object-cover"
            />
          </div>
          <div className="overflow-hidden rounded-3xl">
            <img
              src={SARUS_CRANE_IMAGE}
              alt={t("species.speciesName")}
              className="h-64 w-full object-cover"
            />
          </div>
        </div>
        <Link
          href={`/${locale}/map`}
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-body text-xs font-semibold uppercase tracking-[0.16em] text-accent-foreground"
        >
          <Compass size={16} aria-hidden="true" />
          {t("roadmap.milestones.3.body")}
        </Link>
      </div>
    </section>
  );
}
