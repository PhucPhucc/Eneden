"use client";

import { AlertTriangle } from "lucide-react";
import { motion, MotionValue } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Locale } from "@/i18n/config";
import { Animal } from "@/types/animal";

import { useSceneOpacity } from "./scene-utils";

interface ThreatAlertSceneProps {
  animal: Animal;
  locale: Locale;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
}

export function ThreatAlertScene({
  animal,
  locale: _locale,
  index,
  total,
  scrollYProgress,
}: ThreatAlertSceneProps) {
  const t = useTranslations("details");
  const opacity = useSceneOpacity(index, total, scrollYProgress);

  const threats = animal.threats || [];

  return (
    <motion.div
      style={{ opacity }}
      className="absolute inset-0 w-full h-full overflow-hidden flex items-center justify-center bg-zinc-950"
    >
      <div className="absolute inset-0 z-0">
        <Image
          src={animal.heroImage}
          alt="Threats background"
          fill
          className="object-cover opacity-20 immersive-desaturate"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-red-950/40 mix-blend-multiply" />
        <div className="absolute inset-0 bg-linear-to-b from-zinc-950 via-transparent to-zinc-950" />
        <div className="absolute inset-0 immersive-fracture opacity-30" />
      </div>

      <div className="relative z-10 w-full max-w-4xl px-6 py-12 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="w-20 h-20 rounded-full bg-destructive/20 flex items-center justify-center text-destructive backdrop-blur-md shadow-[0_0_30px_rgba(220,38,38,0.3)]"
          >
            <AlertTriangle size={40} strokeWidth={1.5} />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block text-destructive font-medium text-sm tracking-widest uppercase mb-3">
            {t("spatial.threatEyebrow")}
          </span>
          <h2 className="font-display text-4xl md:text-5xl text-white font-bold">
            {t("spatial.threatTitle")}
          </h2>
        </motion.div>

        <div className="w-full flex flex-col gap-4">
          {threats.map((threat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.15 + 0.2 }}
              className="w-full bg-zinc-900/60 backdrop-blur-md border-l-4 border-l-destructive p-5 md:p-6 rounded-r-xl shadow-lg flex items-start gap-4"
            >
              <div className="w-2 h-2 rounded-full bg-destructive mt-2.5 shrink-0" />
              <p className="font-body text-lg md:text-xl text-zinc-200 leading-relaxed">
                {threat}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
