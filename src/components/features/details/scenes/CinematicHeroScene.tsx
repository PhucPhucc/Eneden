"use client";

import { motion, MotionValue, useTransform } from "motion/react";
import Image from "next/image";

import { RedListBadge } from "@/components/ui/RedListBadge";
import { Locale } from "@/i18n/config";
import { Animal } from "@/types/animal";

import { useSceneOpacity, useSubProgress } from "./scene-utils";

const PARTICLE_POSITIONS = [
  { left: "15%", top: "25%" },
  { left: "75%", top: "18%" },
  { left: "30%", top: "65%" },
  { left: "85%", top: "45%" },
  { left: "20%", top: "80%" },
  { left: "60%", top: "35%" },
  { left: "45%", top: "75%" },
  { left: "70%", top: "85%" },
];

interface CinematicHeroSceneProps {
  animal: Animal;
  locale: Locale;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
}

export function CinematicHeroScene({
  animal,
  locale,
  index,
  total,
  scrollYProgress,
}: CinematicHeroSceneProps) {
  const opacity = useSceneOpacity(index, total, scrollYProgress);
  const subProgress = useSubProgress(index, total, scrollYProgress);

  const scale = useTransform(subProgress, [0, 1], [1, 1.15]);

  const title = locale === "vi" ? animal.nameVi : animal.nameEn;
  const titleChars = title.split("");

  return (
    <motion.div
      style={{ opacity }}
      className="absolute inset-0 w-full h-full overflow-hidden flex items-end justify-center pb-24"
    >
      <motion.div style={{ scale }} className="absolute inset-0 w-full h-full">
        <Image
          src={animal.heroImage}
          alt={title}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
      </motion.div>

      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

      {/* Floating particles */}
      {PARTICLE_POSITIONS.map((pos, i) => (
        <div
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full bg-white/40 immersive-particle"
          style={{
            left: pos.left,
            top: pos.top,
            animationDelay: `${i * 0.7}s`,
          }}
        />
      ))}

      <div className="relative z-10 w-full max-w-4xl px-6 flex flex-col items-center text-center">
        <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
          <RedListBadge status={animal.redListStatus} className="shadow-lg" />
          {animal.population && (
            <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-black/40 backdrop-blur-md border border-white/10 rounded-full text-white/90">
              {animal.population}
            </span>
          )}
          {animal.conservationTrend && (
            <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-black/40 backdrop-blur-md border border-white/10 rounded-full text-white/90">
              {animal.conservationTrend}
            </span>
          )}
        </div>

        <h1 className="font-display text-5xl md:text-7xl font-bold text-white mb-2 flex flex-wrap justify-center">
          {titleChars.map((char, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04, duration: 0.5, ease: "easeOut" }}
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: titleChars.length * 0.04 + 0.2, duration: 0.8 }}
          className="font-body text-xl text-white/80 italic tracking-wide mt-2"
        >
          {animal.scientificName}
        </motion.p>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center text-white/50">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-[immersive-scroll-hint_2s_ease-in-out_infinite]"
        >
          <path d="M12 5v14M19 12l-7 7-7-7" />
        </svg>
      </div>
    </motion.div>
  );
}
