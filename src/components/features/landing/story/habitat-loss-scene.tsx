"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { StoryCopy, WETLAND_IMAGE } from "./story-helpers";

export function HabitatLossScene({ isMobile }: { isMobile: boolean }) {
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

  if (isMobile) {
    return (
      <section className="relative bg-[#171411] py-20 px-6 text-white overflow-hidden">
        <div className="relative z-10 flex flex-col gap-8">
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
              align="left"
            />
          </motion.div>

          <motion.div
            className="overflow-hidden rounded-2xl border border-white/10 shadow-xl relative"
            initial={{ opacity: 0, y: 40, filter: "saturate(1)" }}
            whileInView={{ opacity: 1, y: 0, filter: "saturate(0.35)" }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          >
            <img
              src={WETLAND_IMAGE}
              alt="Habitat Loss"
              className="w-full h-64 object-cover"
            />
            <div className="absolute inset-0 bg-red-950/20 pointer-events-none" />
          </motion.div>

          <motion.p
            className="font-body text-xs font-semibold uppercase tracking-wider text-destructive/90"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {t("signal")}
          </motion.p>
        </div>
      </section>
    );
  }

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
