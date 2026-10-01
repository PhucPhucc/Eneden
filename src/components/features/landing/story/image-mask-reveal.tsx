"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

const MAP_BACKGROUND =
  "https://images.unsplash.com/photo-1542224566-6e85f2e6772f?q=80&w=2400";

export function ImageMaskReveal() {
  const t = useTranslations("landingStory.mask");
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Scale the mask up from a small circle to cover the screen
  const clipPathSize = useTransform(
    scrollYProgress,
    [0.3, 0.6],
    ["circle(10% at 50% 50%)", "circle(100% at 50% 50%)"],
  );
  // Zoom out the image inside the mask as it expands
  const scale = useTransform(scrollYProgress, [0.3, 0.6], [1.5, 1]);
  // Fade in content once mask is mostly expanded
  const contentOpacity = useTransform(scrollYProgress, [0.5, 0.7], [0, 1]);
  const contentY = useTransform(scrollYProgress, [0.5, 0.7], [40, 0]);

  return (
    <section ref={containerRef} className="relative h-[200vh] bg-background">
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        {/* Background that shows before the mask expands */}
        <div className="absolute inset-0 bg-background flex flex-col items-center justify-center z-0">
          <p className="font-body text-xs uppercase tracking-[0.4em] text-muted-foreground">
            {t("eyebrow")}
          </p>
        </div>

        {/* The masking layer */}
        <motion.div
          style={{ clipPath: clipPathSize }}
          className="absolute inset-0 z-10 overflow-hidden"
        >
          <motion.div
            style={{ scale, backgroundImage: `url('${MAP_BACKGROUND}')` }}
            className="absolute inset-0 bg-cover bg-center"
          />
          <div className="absolute inset-0 bg-black/60" />

          {/* Map floating elements/UI to appear after reveal */}
          <motion.div
            style={{ opacity: contentOpacity, y: contentY }}
            className="absolute inset-0 flex flex-col items-center justify-center text-white"
          >
            <h2 className="font-display text-5xl md:text-8xl tracking-tight mb-6">
              {t("title")}
            </h2>
            <div className="relative w-64 h-64 md:w-96 md:h-96 rounded-full border border-white/20 flex items-center justify-center">
              <div className="absolute w-2 h-2 bg-accent rounded-full shadow-[0_0_20px_var(--accent)]" />
              <div className="absolute w-full h-full border border-accent/20 rounded-full animate-ping opacity-20" />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
