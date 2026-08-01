"use client";

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { AnimalMorphVisual } from "./animal-morph-visual";
import { ParallaxLayer } from "./parallax-layer";
import { ParticleSystem } from "./particle-system";

type PanelSide = "left" | "right";

interface Panel {
  id: string;
  label: string;
  title: string;
  body: string;
  animalName: string;
  scientificName: string;
  side: PanelSide;
  position: string;
  panelClasses: string;
  accent: string;
  halo: string;
  stageClass: string;
  signal?: string;
}

type PanelContent = Pick<
  Panel,
  "id" | "label" | "title" | "body" | "animalName" | "scientificName" | "signal"
>;

const panelVisuals: Record<
  string,
  Pick<
    Panel,
    "side" | "position" | "panelClasses" | "accent" | "halo" | "stageClass"
  >
> = {
  wetland: {
    side: "left",
    position: "bottom-[10%] left-0 right-0 md:top-[15%]",
    panelClasses:
      "mx-auto w-[calc(100%-3rem)] max-w-lg md:mx-0 md:w-[min(34vw,32rem)]",
    accent: "color-mix(in oklch, var(--primary) 78%, transparent)",
    halo: "radial-gradient(circle at 28% 30%, color-mix(in oklch, var(--primary) 18%, transparent), transparent 42%)",
    stageClass:
      "bg-[radial-gradient(circle_at_50%_32%,rgba(105,170,123,.2),transparent_48%)]",
  },
  rare: {
    side: "right",
    position: "bottom-[10%] left-0 right-0 md:top-[22%]",
    panelClasses:
      "mx-auto w-[calc(100%-3rem)] max-w-md md:mx-0 md:w-[min(32vw,28rem)]",
    accent: "color-mix(in oklch, var(--accent) 90%, transparent)",
    halo: "radial-gradient(circle at 68% 28%, color-mix(in oklch, var(--accent) 18%, transparent), transparent 44%)",
    stageClass:
      "bg-[radial-gradient(circle_at_62%_30%,rgba(226,188,106,.18),transparent_48%)]",
  },
  protected: {
    side: "left",
    position: "bottom-[10%] left-0 right-0 md:bottom-[18%]",
    panelClasses:
      "mx-auto w-[calc(100%-3rem)] max-w-md md:mx-0 md:w-[min(32vw,28rem)]",
    accent: "color-mix(in oklch, var(--destructive) 82%, transparent)",
    halo: "radial-gradient(circle at 34% 70%, color-mix(in oklch, var(--destructive) 20%, transparent), transparent 46%)",
    stageClass:
      "bg-[radial-gradient(circle_at_38%_64%,rgba(210,100,77,.2),transparent_48%)]",
  },
  awareness: {
    side: "right",
    position: "bottom-[10%] left-0 right-0 md:top-[18%]",
    panelClasses:
      "mx-auto w-[calc(100%-3rem)] max-w-lg md:mx-0 md:w-[min(34vw,32rem)]",
    accent: "color-mix(in oklch, var(--chart-3) 88%, transparent)",
    halo: "radial-gradient(circle at 72% 38%, color-mix(in oklch, var(--chart-3) 20%, transparent), transparent 48%)",
    stageClass:
      "bg-[radial-gradient(circle_at_68%_42%,rgba(123,180,160,.2),transparent_48%)]",
  },
};

const panelSideClasses: Record<PanelSide, string> = {
  left: "md:left-[8%] md:right-auto md:text-left",
  right: "md:left-auto md:right-[8%] md:text-right",
};

const dividerSideClasses: Record<PanelSide, string> = {
  left: "origin-left",
  right: "origin-right",
};

const storyMarks = [
  "left-[18%] top-[28%]",
  "left-[30%] top-[56%]",
  "left-[48%] top-[34%]",
  "left-[63%] top-[62%]",
  "left-[75%] top-[42%]",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readPanelString(
  entry: Record<string, unknown>,
  index: number,
  field: string,
): string {
  const value = entry[field];

  if (typeof value !== "string") {
    throw new Error(`story.panels[${index}].${field} must be a string`);
  }

  return value;
}

function parsePanels(value: unknown): PanelContent[] {
  if (!Array.isArray(value)) {
    throw new Error("story.panels must be an array");
  }

  if (value.length === 0) {
    throw new Error("story.panels must contain at least one panel");
  }

  return value.map((entry, index) => {
    if (!isRecord(entry)) {
      throw new Error(`story.panels[${index}] must be an object`);
    }

    const requiredFields = [
      "id",
      "label",
      "title",
      "body",
      "animalName",
      "scientificName",
    ] as const;

    for (const field of requiredFields) {
      readPanelString(entry, index, field);
    }

    const id = readPanelString(entry, index, "id");

    if (!Object.hasOwn(panelVisuals, id)) {
      throw new Error(`story.panels[${index}].id "${id}" is not recognized`);
    }

    return {
      id,
      label: readPanelString(entry, index, "label"),
      title: readPanelString(entry, index, "title"),
      body: readPanelString(entry, index, "body"),
      animalName: readPanelString(entry, index, "animalName"),
      scientificName: readPanelString(entry, index, "scientificName"),
      signal: typeof entry.signal === "string" ? entry.signal : undefined,
    };
  });
}

function getPanels(panelsArray: PanelContent[]): Panel[] {
  return panelsArray.map((panel) => ({
    ...panel,
    ...panelVisuals[panel.id],
  }));
}

export function ScrollStory() {
  const t = useTranslations("story");
  const panels = getPanels(parsePanels(t.raw("panels")));
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const [activeIndex, setActiveIndex] = useState(0);

  const layerScrollY = useTransform(scrollYProgress, [0, 1], [0, 1000]);
  const canopyClip = useTransform(
    scrollYProgress,
    [0, 0.34, 0.68, 1],
    [
      "inset(0% 0% 0% 0%)",
      "inset(0% 26% 0% 0%)",
      "inset(0% 58% 0% 0%)",
      "inset(0% 16% 0% 0%)",
    ],
  );
  const fractureScale = useTransform(
    scrollYProgress,
    [0, 0.45, 0.72, 1],
    [0.08, 0.45, 1, 0.32],
  );
  const renewalOpacity = useTransform(scrollYProgress, [0.68, 1], [0, 0.9]);
  const renewalScale = useTransform(scrollYProgress, [0.68, 1], [0.78, 1.08]);
  const storyDriftY = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [-44, 34, -18],
  );

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = Math.min(Math.floor(v * panels.length), panels.length - 1);
    setActiveIndex(idx);
  });

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative bg-background"
      style={{ height: `${panels.length * 250}vh` }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden will-change-transform">
        <div className="absolute inset-0 bg-background">
          {panels.map((panel, idx) => (
            <ParallaxLayer
              key={panel.id}
              speed={0}
              scrollY={layerScrollY}
              className="absolute inset-0"
              style={{ background: panel.halo } as React.CSSProperties}
              animate={{ opacity: activeIndex === idx ? 0.35 : 0 }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
            />
          ))}

          <ParallaxLayer
            speed={0.15}
            scrollY={layerScrollY}
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_30%,color-mix(in_oklch,var(--accent)_6%,transparent)_0%,transparent_60%)]"
          />

          <ParallaxLayer
            speed={0.3}
            scrollY={layerScrollY}
            className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background/70 via-background/15 to-transparent"
          />

          {panels.map((panel, idx) => (
            <motion.div
              key={`${panel.id}-stage`}
              className={`absolute inset-0 ${panel.stageClass}`}
              animate={{ opacity: activeIndex === idx ? 1 : 0 }}
              transition={{ duration: 1.1, ease: "easeInOut" }}
            />
          ))}

          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/50 to-background/90" />
          <div
            className="absolute inset-0 opacity-[0.12]"
            style={
              {
                background:
                  "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
                backgroundSize: "76px 76px",
              } as React.CSSProperties
            }
          />
        </div>

        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute top-1/4 -left-24 w-[22rem] h-[22rem] rounded-full blur-2xl"
            style={{
              background:
                panels[activeIndex]?.accent ??
                "color-mix(in oklch, var(--accent) 6%, transparent)",
            }}
            animate={{ opacity: activeIndex >= 2 ? 0.18 : 0.08 }}
            transition={{ duration: 1 }}
          />
          <motion.div
            className="absolute bottom-1/4 -right-24 w-[22rem] h-[22rem] rounded-full blur-2xl"
            style={{
              background: "color-mix(in oklch, var(--primary) 4%, transparent)",
            }}
            animate={{
              opacity: activeIndex === panels.length - 1 ? 0.42 : 0.15,
            }}
            transition={{ duration: 1 }}
          />
        </div>

        {activeIndex >= 2 && <ParticleSystem />}

        <div className="absolute inset-0 flex items-start pt-[10vh] justify-center pointer-events-none z-[5] md:items-center md:pt-0">
          <motion.div
            className="relative h-[min(62vw,320px)] w-[min(62vw,320px)] rounded-full border border-border md:h-[min(72vw,540px)] md:w-[min(72vw,540px)]"
            style={{ y: storyDriftY }}
            animate={{
              opacity: activeIndex === panels.length - 1 ? 0.78 : 0.52,
            }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute inset-12 rounded-full border border-accent/20"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(190, 201, 192, 0.18), transparent 62%)",
                clipPath: canopyClip,
              }}
            />
            <motion.div
              className="absolute left-1/2 top-[12%] h-[76%] w-px origin-top bg-destructive/70 shadow-[0_0_40px_rgba(212,114,84,0.45)]"
              style={{ scaleY: fractureScale }}
            />
            <motion.div
              className="absolute inset-20 rounded-full border border-primary/35 shadow-[0_0_80px_rgba(126,184,131,0.18)]"
              style={{ opacity: renewalOpacity, scale: renewalScale }}
            />
            <div className="absolute inset-3 z-10 md:inset-10">
              <AnimalMorphVisual
                progress={scrollYProgress}
                activeIndex={activeIndex}
                animalName={panels[activeIndex].animalName}
                scientificName={panels[activeIndex].scientificName}
              />
            </div>
            {storyMarks.map((mark, idx) => (
              <motion.div
                key={mark}
                className={`absolute z-20 h-2.5 w-2.5 rounded-full ${mark}`}
                style={{
                  background:
                    idx <= activeIndex
                      ? (panels[activeIndex]?.accent ?? "var(--accent)")
                      : "color-mix(in oklch, var(--foreground) 22%, transparent)",
                }}
                animate={{
                  opacity:
                    activeIndex === panels.length - 1 || idx <= activeIndex + 1
                      ? 0.9
                      : 0.24,
                  scale: idx === activeIndex ? 1.8 : 1,
                }}
                transition={{ duration: 0.45, ease: "easeInOut" }}
              />
            ))}
          </motion.div>
        </div>

        <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden flex-col gap-3 z-10 md:flex">
          {panels.map((_, idx) => (
            <motion.div
              key={idx}
              className="rounded-full origin-center"
              animate={{
                height: activeIndex === idx ? 32 : 12,
                width: activeIndex === idx ? 8 : 8,
                backgroundColor:
                  activeIndex === idx
                    ? "var(--accent)"
                    : "color-mix(in oklch, var(--foreground) 20%, transparent)",
              }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            />
          ))}
        </div>

        <div className="absolute right-6 bottom-8 hidden z-10 md:block">
          <motion.p
            className="font-body text-xs tracking-widest text-muted-foreground font-medium"
            key={activeIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(panels.length).padStart(2, "0")}
          </motion.p>
        </div>

        <motion.div
          className="absolute bottom-8 left-6 z-10 hidden max-w-[12rem] md:block"
          animate={{ opacity: panels[activeIndex]?.signal ? 1 : 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-body text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
            {panels[activeIndex]?.label}
          </p>
          <p className="mt-1 font-display text-lg leading-tight text-foreground/80">
            {panels[activeIndex]?.signal}
          </p>
        </motion.div>

        {panels.map((panel, idx) => {
          const isActive = activeIndex === idx;
          const isPast = activeIndex > idx;

          return (
            <motion.div
              key={panel.id}
              className={`absolute z-10 ${panel.position} ${panelSideClasses[panel.side]} ${panel.panelClasses}`}
              animate={{
                opacity: isActive ? 1 : 0,
                scale: isActive ? 1 : isPast ? 0.95 : 0.95,
                y: isActive ? 0 : isPast ? 20 : -20,
                pointerEvents: isActive ? ("auto" as const) : ("none" as const),
              }}
              transition={{
                duration: 0.6,
                ease: [0.25, 0.1, 0.25, 1],
              }}
            >
              <div className="px-6 md:px-0">
                <motion.span
                  className="inline-block px-3 py-0.5 rounded-full bg-accent/15 font-body text-xs font-medium tracking-wide uppercase mb-5"
                  style={{ color: panel.accent }}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    y: isActive ? 0 : 8,
                  }}
                  transition={{ duration: 0.4, delay: isActive ? 0.1 : 0 }}
                >
                  {panel.label}
                </motion.span>

                <motion.h2
                  className="font-display text-4xl md:text-5xl leading-tight tracking-tight text-foreground mb-4"
                  animate={{
                    opacity: isActive ? 1 : 0,
                    y: isActive ? 0 : 12,
                  }}
                  transition={{ duration: 0.5, delay: isActive ? 0.15 : 0 }}
                >
                  {panel.title}
                </motion.h2>

                <motion.p
                  className="font-body text-base md:text-lg font-light text-muted-foreground leading-relaxed"
                  animate={{
                    opacity: isActive ? 1 : 0,
                    y: isActive ? 0 : 16,
                  }}
                  transition={{ duration: 0.5, delay: isActive ? 0.25 : 0 }}
                >
                  {panel.body}
                </motion.p>

                {panel.signal && (
                  <motion.p
                    className="mt-5 font-body text-xs font-medium uppercase tracking-[0.18em] text-accent/80"
                    animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 8 }}
                    transition={{ duration: 0.5, delay: isActive ? 0.3 : 0 }}
                  >
                    {panel.signal}
                  </motion.p>
                )}

                <motion.div
                  className={`mt-6 h-px ${dividerSideClasses[panel.side]}`}
                  style={{ background: panel.accent }}
                  animate={{
                    scaleX: isActive ? 1 : 0,
                    opacity: isActive ? 1 : 0,
                  }}
                  transition={{
                    duration: 0.8,
                    delay: isActive ? 0.35 : 0,
                  }}
                  initial={{ scaleX: 0 }}
                />
              </div>
            </motion.div>
          );
        })}

        <motion.div
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 z-10 md:block"
          animate={{ opacity: activeIndex < panels.length - 1 ? 0.4 : 0 }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            className="text-muted-foreground/40"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </motion.div>
      </div>
    </section>
  );
}
