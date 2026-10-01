"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import {
  SARUS_CRANE_IMAGES,
  SPECIES_BACKGROUND_IMAGE,
  StoryCopy,
} from "./story-helpers";

function SpeciesCoverflowCarousel({
  className = "",
  autoPlayInterval = 5000,
}: {
  className?: string;
  autoPlayInterval?: number;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SARUS_CRANE_IMAGES.length);
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [isPaused, autoPlayInterval]);

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % SARUS_CRANE_IMAGES.length);
  };

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex(
      (prev) =>
        (prev - 1 + SARUS_CRANE_IMAGES.length) % SARUS_CRANE_IMAGES.length,
    );
  };

  const handleCardClick = (index: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex(index);
  };

  return (
    <div
      className={`relative select-none overflow-hidden ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="relative h-full w-full flex items-center justify-center py-4">
        {SARUS_CRANE_IMAGES.map((imgUrl, i) => {
          const total = SARUS_CRANE_IMAGES.length;
          const offset = (i - activeIndex + total) % total;

          const isCenter = offset === 0;
          const isRight = offset === 1;
          const isLeft = offset === 2;

          let targetX = "-50%";
          let targetScale = 1;
          let targetOpacity = 1;
          const zIndex = isCenter ? 30 : 10;
          let targetRotate = 0;
          let targetBrightness = 1;
          let targetBlur = 0;
          let targetOverlayOpacity = 0;

          if (isRight) {
            targetX = "10%";
            targetScale = 0.78;
            targetOpacity = 0.6;
            targetRotate = 6;
            targetBrightness = 0.65;
            targetBlur = 1;
            targetOverlayOpacity = 0.35;
          } else if (isLeft) {
            targetX = "-110%";
            targetScale = 0.78;
            targetOpacity = 0.6;
            targetRotate = -6;
            targetBrightness = 0.65;
            targetBlur = 1;
            targetOverlayOpacity = 0.35;
          }

          return (
            <motion.div
              key={imgUrl}
              onClick={(e) => handleCardClick(i, e)}
              initial={false}
              animate={{
                x: targetX,
                y: "-50%",
                scale: targetScale,
                opacity: targetOpacity,
                rotate: targetRotate,
                filter: `brightness(${targetBrightness}) blur(${targetBlur}px)`,
              }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 28,
                mass: 1,
              }}
              style={{ zIndex }}
              className="absolute left-1/2 top-1/2 h-[82%] w-[62%] cursor-none rounded-2xl border border-white/20 shadow-2xl overflow-hidden"
              data-cursor={isCenter ? "Drag" : "View"}
            >
              <img
                src={imgUrl}
                alt={`Sarus Crane photo ${i + 1}`}
                className="h-full w-full object-cover pointer-events-none"
              />
              <motion.div
                initial={false}
                animate={{ opacity: targetOverlayOpacity }}
                transition={{ duration: 0.45, ease: "easeInOut" }}
                className="absolute inset-0 bg-black"
              />
              <motion.div
                initial={false}
                animate={{ opacity: isCenter ? 1 : 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="absolute inset-0 rounded-2xl ring-2 ring-accent/70 pointer-events-none"
              />
            </motion.div>
          );
        })}
      </div>

      {/* Slide Badge */}
      <div className="absolute top-3 right-3 z-40 rounded-full border border-white/20 bg-black/50 px-2.5 py-1 font-body text-[10px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-md">
        <span>
          {activeIndex < 9 ? 0 : null}
          {activeIndex + 1}
        </span>
        <span className="mx-1 text-white/40">/</span>
        <span className="text-white/60">
          {SARUS_CRANE_IMAGES.length < 10 ? 0 : null}
          {SARUS_CRANE_IMAGES.length}
        </span>
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={handlePrev}
        aria-label="Previous photo"
        className="absolute left-2.5 top-1/2 z-40 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition-all hover:bg-black/80 hover:scale-110 active:scale-95 sm:h-9 sm:w-9 focus:outline-none"
      >
        <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>
      <button
        onClick={handleNext}
        aria-label="Next photo"
        className="absolute right-2.5 top-1/2 z-40 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition-all hover:bg-black/80 hover:scale-110 active:scale-95 sm:h-9 sm:w-9 focus:outline-none"
      >
        <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>

      {/* Indicator Dots */}
      <div className="absolute bottom-3 inset-x-0 z-40 flex items-center justify-center gap-1.5">
        {SARUS_CRANE_IMAGES.map((_, idx) => (
          <button
            key={idx}
            onClick={(e) => handleCardClick(idx, e)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-1.5 transition-all duration-300 focus:outline-none ${
              idx === activeIndex
                ? "w-6 rounded-full bg-accent shadow-sm"
                : "w-1.5 rounded-full bg-white/40 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function SpeciesScene({ isMobile }: { isMobile: boolean }) {
  const t = useTranslations("landingStory.species");
  const sceneRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end end"],
  });
  const imageScale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [1.14, 1, 1.06],
  );
  const imageY = useTransform(scrollYProgress, [0, 1], [40, -40]);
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

  if (isMobile) {
    return (
      <section className="relative bg-[#10231b] py-20 px-6 text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{ backgroundImage: `url('${SPECIES_BACKGROUND_IMAGE}')` }}
        />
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
            />
          </motion.div>

          <motion.div
            className="shadow-xl"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          >
            <SpeciesCoverflowCarousel
              className="h-72 sm:h-80 w-full rounded-2xl"
              autoPlayInterval={5000}
            />
          </motion.div>

          <motion.div
            className="flex flex-wrap items-center justify-between gap-4 mt-1"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div>
              <p className="font-display text-3xl text-accent">
                {t("speciesName")}
              </p>
              <p className="font-body text-xs italic text-white/60 mt-1">
                {t("scientificName")}
              </p>
            </div>
            <span className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-body text-[10px] uppercase tracking-wider text-white/80 backdrop-blur-md">
              {t("status")}
            </span>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sceneRef}
      className="relative h-[250vh] bg-[#10231b] text-[#14251d]"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.img
          src={SPECIES_BACKGROUND_IMAGE}
          alt="Lush wetland landscape in the Mekong Delta"
          className="absolute inset-[-12%] h-[124%] w-[124%] object-cover opacity-35"
          style={{ scale: imageScale, y: imageY }}
        />
        <motion.div
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 z-10 flex items-center justify-end pr-[4%] lg:pr-[6%] xl:pr-[8%] pointer-events-none"
          style={{
            scale: imageScale,
            y: imageY,
          }}
        >
          <div className="pointer-events-auto w-[90%] max-w-[500px] md:w-[48%] md:max-w-[560px] lg:max-w-[620px] aspect-[16/11] overflow-hidden rounded-[2rem]">
            <SpeciesCoverflowCarousel
              className="h-full w-full rounded-[1.5rem]"
              autoPlayInterval={5000}
            />
          </div>
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#10231b]/95 via-[#10231b]/50 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10231b]/90 via-transparent to-[#10231b]/30 pointer-events-none" />

        <motion.div
          className="absolute inset-x-6 top-1/2 z-10 -translate-y-1/2 md:left-[10%] md:right-auto"
          style={{ opacity: copyOpacity, x: copyX }}
        >
          <div className="max-w-xl">
            <div className="overflow-hidden mb-4">
              <motion.p
                initial={{ y: "100%" }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1] }}
                className="font-body text-[10px] font-semibold uppercase tracking-[0.24em] text-accent"
              >
                {t("eyebrow")}
              </motion.p>
            </div>
            <div className="overflow-hidden">
              <motion.h2
                initial={{ y: "100%", rotate: 2 }}
                whileInView={{ y: 0, rotate: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.9,
                  ease: [0.33, 1, 0.68, 1],
                  delay: 0.1,
                }}
                className="font-display text-5xl leading-[0.95] tracking-tight text-white sm:text-6xl md:text-8xl"
              >
                {t("title")}
              </motion.h2>
            </div>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-6 max-w-lg font-body text-base font-light leading-relaxed text-white/75 md:text-lg"
            >
              {t("body")}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="mt-8 flex flex-wrap items-end gap-6"
            >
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
            </motion.div>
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
