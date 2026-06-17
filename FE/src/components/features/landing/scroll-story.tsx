"use client";

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef, useState } from "react";

import type { Dictionary } from "@/i18n/dictionaries";

import { ParallaxLayer } from "./parallax-layer";
import { ParticleSystem } from "./particle-system";

interface Panel {
  id: string;
  label: string;
  title: string;
  body: string;
  position: string;
  panelClasses: string;
  accent: string;
  halo: string;
}

const panelVisuals: Record<
  string,
  Pick<Panel, "position" | "panelClasses" | "accent" | "halo">
> = {
  canopy: {
    position: "top-[15%] left-[8%] md:left-[15%]",
    panelClasses: "max-w-lg",
    accent: "rgba(190, 201, 192, 0.78)",
    halo: "radial-gradient(circle at 28% 30%, rgba(190, 201, 192, 0.18), transparent 42%)",
  },
  decline: {
    position: "top-[22%] right-[8%] md:right-[10%]",
    panelClasses: "max-w-md",
    accent: "rgba(233, 193, 118, 0.9)",
    halo: "radial-gradient(circle at 68% 28%, rgba(233, 193, 118, 0.18), transparent 44%)",
  },
  silence: {
    position: "bottom-[18%] left-[8%] md:left-[10%]",
    panelClasses: "max-w-md",
    accent: "rgba(212, 114, 84, 0.82)",
    halo: "radial-gradient(circle at 34% 70%, rgba(212, 114, 84, 0.2), transparent 46%)",
  },
  action: {
    position: "top-[18%] right-[8%] md:right-[10%]",
    panelClasses: "max-w-lg",
    accent: "rgba(126, 184, 131, 0.88)",
    halo: "radial-gradient(circle at 72% 38%, rgba(126, 184, 131, 0.2), transparent 48%)",
  },
};

const storyMarks = [
  "left-[18%] top-[28%]",
  "left-[30%] top-[56%]",
  "left-[48%] top-[34%]",
  "left-[63%] top-[62%]",
  "left-[75%] top-[42%]",
] as const;

function getPanels(dictionary: Dictionary["story"]): Panel[] {
  return dictionary.panels.map((panel) => ({
    ...panel,
    ...panelVisuals[panel.id],
  }));
}

interface ScrollStoryProps {
  dictionary: Dictionary["story"];
}

export function ScrollStory({ dictionary }: ScrollStoryProps) {
  const panels = getPanels(dictionary);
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
      id="species"
      ref={sectionRef}
      className="relative bg-[#0e0e0e]"
      style={{ height: `${panels.length * 100}vh` }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden will-change-transform">
        <div className="absolute inset-0 bg-[#0e0e0e]">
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
            className="absolute inset-0 pointer-events-none"
            style={
              {
                background:
                  "radial-gradient(ellipse at 50% 30%, rgba(233, 193, 118, 0.06) 0%, transparent 60%)",
              } as React.CSSProperties
            }
          />

          <ParallaxLayer
            speed={0.3}
            scrollY={layerScrollY}
            className="absolute inset-0 pointer-events-none"
            style={
              {
                background:
                  "linear-gradient(to top, rgba(14,14,14,0.7) 0%, rgba(14,14,14,0.15) 20%, transparent 45%)",
              } as React.CSSProperties
            }
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#0e0e0e]/70 via-[#0e0e0e]/50 to-[#0e0e0e]/90" />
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
                panels[activeIndex]?.accent ?? "rgba(233, 193, 118, 0.06)",
            }}
            animate={{ opacity: activeIndex >= 2 ? 0.18 : 0.08 }}
            transition={{ duration: 1 }}
          />
          <motion.div
            className="absolute bottom-1/4 -right-24 w-[22rem] h-[22rem] rounded-full blur-2xl"
            style={{ background: "rgba(190, 201, 192, 0.04)" }}
            animate={{
              opacity: activeIndex === panels.length - 1 ? 0.42 : 0.15,
            }}
            transition={{ duration: 1 }}
          />
        </div>

        {activeIndex >= 2 && <ParticleSystem />}

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[5]">
          <motion.div
            className="relative h-[min(72vw,540px)] w-[min(72vw,540px)] rounded-full border border-white/10"
            style={{ y: storyDriftY }}
            animate={{
              opacity: activeIndex === panels.length - 1 ? 0.78 : 0.52,
            }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute inset-12 rounded-full border border-[#e9c176]/20"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(190, 201, 192, 0.18), transparent 62%)",
                clipPath: canopyClip,
              }}
            />
            <motion.div
              className="absolute left-1/2 top-[12%] h-[76%] w-px origin-top bg-[#d47254]/70 shadow-[0_0_40px_rgba(212,114,84,0.45)]"
              style={{ scaleY: fractureScale }}
            />
            <motion.div
              className="absolute inset-20 rounded-full border border-[#7eb883]/35 shadow-[0_0_80px_rgba(126,184,131,0.18)]"
              style={{ opacity: renewalOpacity, scale: renewalScale }}
            />
            {storyMarks.map((mark, idx) => (
              <motion.div
                key={mark}
                className={`absolute h-2.5 w-2.5 rounded-full ${mark}`}
                style={{
                  background:
                    idx <= activeIndex
                      ? (panels[activeIndex]?.accent ??
                        "rgba(233, 193, 118, 0.9)")
                      : "rgba(255, 255, 255, 0.22)",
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

        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-10">
          {panels.map((_, idx) => (
            <motion.div
              key={idx}
              className="rounded-full origin-center"
              animate={{
                height: activeIndex === idx ? 32 : 12,
                width: activeIndex === idx ? 8 : 8,
                backgroundColor:
                  activeIndex === idx
                    ? "rgba(233, 193, 118, 1)"
                    : "rgba(255, 255, 255, 0.2)",
              }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            />
          ))}
        </div>

        <div className="absolute right-6 bottom-8 z-10">
          <motion.p
            className="font-body text-[11px] tracking-[0.15em] text-white/30 font-[500]"
            key={activeIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(panels.length).padStart(2, "0")}
          </motion.p>
        </div>

        {panels.map((panel, idx) => {
          const isActive = activeIndex === idx;
          const isPast = activeIndex > idx;

          return (
            <motion.div
              key={panel.id}
              className={`absolute z-10 ${panel.position} ${panel.panelClasses}`}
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
                  className="inline-block px-3 py-0.5 rounded-full bg-[#e9c176]/15 font-body text-[11px] leading-[2] font-[500] tracking-wider uppercase mb-5"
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
                  className="font-display text-[36px] leading-[1.1] md:text-[52px] md:leading-[1.1] tracking-[-0.02em] text-[#e5e2e1] mb-4"
                  animate={{
                    opacity: isActive ? 1 : 0,
                    y: isActive ? 0 : 12,
                  }}
                  transition={{ duration: 0.5, delay: isActive ? 0.15 : 0 }}
                >
                  {panel.title}
                </motion.h2>

                <motion.p
                  className="font-body text-[15px] md:text-[17px] leading-[1.7] font-[300] text-[#c3c8c2]"
                  animate={{
                    opacity: isActive ? 1 : 0,
                    y: isActive ? 0 : 16,
                  }}
                  transition={{ duration: 0.5, delay: isActive ? 0.25 : 0 }}
                >
                  {panel.body}
                </motion.p>

                <motion.div
                  className="h-px mt-6"
                  style={{ background: panel.accent }}
                  animate={{
                    scaleX: isActive ? 1 : 0,
                    opacity: isActive ? 1 : 0,
                  }}
                  transition={{
                    duration: 0.8,
                    delay: isActive ? 0.35 : 0,
                  }}
                  initial={{ scaleX: 0, transformOrigin: "left" }}
                />
              </div>
            </motion.div>
          );
        })}

        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10"
          animate={{ opacity: activeIndex < panels.length - 1 ? 0.4 : 0 }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="rgba(255,255,255,0.4)"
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
