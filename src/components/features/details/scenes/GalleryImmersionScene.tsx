"use client";

import { XIcon } from "lucide-react";
import {
  motion,
  MotionValue,
  useMotionValueEvent,
  useTransform,
} from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";

import { useSceneOpacity, useSubProgress } from "./scene-utils";

interface GalleryImmersionSceneProps {
  animal: Animal;
  locale: Locale;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
}

export function GalleryImmersionScene({
  animal,
  locale,
  index,
  total,
  scrollYProgress,
}: GalleryImmersionSceneProps) {
  const t = useTranslations("details");
  const opacity = useSceneOpacity(index, total, scrollYProgress);
  const subProgress = useSubProgress(index, total, scrollYProgress);
  const images = animal.galleryImages || [];
  const imageCount = images.length;

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeImage, setActiveImage] = useState(0);

  const currentIndexFloat = useTransform(subProgress, (p) => p * imageCount);
  const currentIndex = useTransform(currentIndexFloat, (v) =>
    Math.min(Math.floor(v), Math.max(0, imageCount - 1)),
  );

  useMotionValueEvent(currentIndex, "change", (latest) => {
    setActiveImage(latest);
  });

  const scale = useTransform(subProgress, [0, 1], [1.05, 1.15]);

  if (imageCount === 0) return null;

  return (
    <>
      <motion.div
        style={{ opacity }}
        className="absolute inset-0 pointer-events-none bg-black overflow-hidden"
      >
        {images.map((src, i) => (
          <motion.div
            key={src}
            style={{ scale }}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              activeImage === i ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={src}
              alt={`${animal.nameVi} gallery ${i + 1}`}
              fill
              className="object-cover"
              sizes="100vw"
              priority={i === 0}
            />
          </motion.div>
        ))}

        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

        <div className="absolute inset-0 p-6 md:p-12 flex flex-col justify-between pointer-events-auto">
          <div className="flex justify-end">
            <div className="bg-black/40 backdrop-blur-md text-white/90 px-4 py-1.5 rounded-full font-body text-sm font-medium border border-white/10 tracking-widest">
              <span>{String(activeImage + 1).padStart(2, "0")}</span>
              <span className="opacity-50 mx-1">/</span>
              <span>{String(imageCount).padStart(2, "0")}</span>
            </div>
          </div>

          <div className="flex items-end justify-between">
            <div className="max-w-lg">
              <span className="text-white/70 font-body text-sm font-medium tracking-widest uppercase mb-3 block">
                {t("spatial.galleryEyebrow")}
              </span>
              <h2 className="text-white font-display text-4xl md:text-5xl font-bold mb-4 drop-shadow-lg">
                {t("spatial.galleryTitle")}
              </h2>
              <button
                onClick={() => setLightboxIndex(activeImage)}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-6 py-3 rounded-full font-body text-sm font-medium transition-colors border border-white/20"
              >
                {t("spatial.galleryOpen", { index: activeImage + 1 })}
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {lightboxIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl pointer-events-auto">
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 text-white/70 hover:text-white p-2 rounded-full bg-white/10 transition-colors z-10"
            aria-label={t("spatial.close")}
          >
            <XIcon className="w-6 h-6" />
          </button>

          <div className="relative w-full h-full max-w-7xl max-h-[90vh] p-4 md:p-12">
            <Image
              src={images[lightboxIndex]}
              alt={t("spatial.lightboxLabel", {
                index: lightboxIndex + 1,
                name: locale === "en" ? animal.nameEn : animal.nameVi,
              })}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>

          {imageCount > 1 && (
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setLightboxIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === lightboxIndex
                      ? "bg-white w-6"
                      : "bg-white/30 hover:bg-white/50"
                  }`}
                  aria-label={`View image ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
