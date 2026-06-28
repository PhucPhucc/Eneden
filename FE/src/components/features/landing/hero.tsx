"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useTranslations } from "next-intl";

import { ParallaxLayer } from "./parallax-layer";

const BACKGROUND_URL =
  "https://www.freud.org.uk/wp-content/uploads/2022/02/JuanCholo-CC-BY-SA-4.0.jpeg";

const textVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.2,
      ease: "easeOut" as const,
      delay: 0.3 + i * 0.25,
    },
  }),
};

export function Hero() {
  const t = useTranslations("hero");
  const { scrollY } = useScroll();

  const bgScale = useTransform(scrollY, [0, 500], [1, 1.05]);
  const bgY = useTransform(scrollY, [0, 500], ["0%", "8%"]);
  const textY = useTransform(scrollY, [0, 400], ["0%", "30%"]);
  const textOpacity = useTransform(scrollY, [0, 400], [1, 0]);

  return (
    <section
      id="hero"
      className="relative w-full h-screen flex items-center justify-center overflow-hidden"
    >
      <motion.div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url('${BACKGROUND_URL}')`,
          scale: bgScale,
          y: bgY,
        }}
      />

      <ParallaxLayer
        speed={0.15}
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_0%,color-mix(in_oklch,var(--accent)_6%,transparent)_0%,transparent_65%)]"
      />

      <ParallaxLayer
        speed={0.3}
        className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background/50 via-background/10 to-transparent"
      />

      <ParallaxLayer
        speed={0.15}
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_0%,color-mix(in_oklch,var(--accent)_6%,transparent)_0%,transparent_65%)]"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />

      <ParallaxLayer
        speed={0.3}
        className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background/60 via-background/15 to-transparent"
      />

      <motion.div
        className="relative z-10 text-center px-8 max-w-7xl mx-auto mt-20 md:mt-0"
        style={{ y: textY, opacity: textOpacity }}
      >
        <motion.h1
          className="font-display text-5xl md:text-7xl tracking-tight leading-tight text-foreground mb-4 drop-shadow-lg"
          custom={0}
          variants={textVariants}
          initial="hidden"
          animate="visible"
        >
          {t("heading")}
        </motion.h1>
        <motion.p
          className="font-body text-lg font-light text-muted-foreground leading-relaxed max-w-2xl mx-auto drop-shadow-md"
          custom={1}
          variants={textVariants}
          initial="hidden"
          animate="visible"
        >
          {t("subtitle")}
        </motion.p>
      </motion.div>

      <motion.div
        className="absolute bottom-12 left-1/2 -translate-x-1/2 hidden md:block z-10 text-accent"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{
          opacity: { delay: 2, duration: 1 },
          y: {
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-70"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </motion.div>
    </section>
  );
}
