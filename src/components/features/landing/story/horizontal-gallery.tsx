"use client";

import { motion, useScroll, useTransform } from "motion/react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import React, { useRef } from "react";

const ModelViewer = dynamic(
  () =>
    import("@google/model-viewer").then(() => {
      return function Viewer({ src, alt }: { src: string; alt: string }) {
        return React.createElement("model-viewer", {
          src,
          alt,
          className:
            "absolute inset-0 h-full w-full object-cover cursor-grab active:cursor-grabbing",
          cameraControls: true,
          disableZoom: true,
          disablePan: true,
          autoRotate: true,
          autoRotateDelay: 0,
          rotationPerSecond: "10deg",
          interactionPrompt: "none",
          shadowIntensity: 1,
          exposure: 1,
          loading: "lazy",
        });
      };
    }),
  { ssr: false },
);

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import { useAllAnimals } from "@/lib/queries";
import type { Animal } from "@/types/animal";

export function HorizontalGallery() {
  const { data: animals, isPending, isError, error, refetch } = useAllAnimals();

  if (isPending || isError || !animals?.length) {
    return (
      <section className="bg-background py-24">
        <CatalogFeedback
          loading={isPending}
          error={isError ? error : undefined}
          onRetry={isPending ? undefined : () => void refetch()}
        />
      </section>
    );
  }

  const galleryAnimals = animals.filter((a) => a.model3dUrl);
  const items =
    galleryAnimals.length > 0
      ? galleryAnimals.slice(0, 3)
      : animals.slice(0, 3);

  return <SpeciesGallery animals={items} />;
}

// Mount the scroll target only once the catalog has loaded.
function SpeciesGallery({ animals }: { animals: Animal[] }) {
  const t = useTranslations("landingStory");
  const locale = useLocale();
  const targetRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    ["0vw", `-${(animals.length - 1) * 100}vw`],
  );
  const height =
    animals.length === 1
      ? "h-screen"
      : animals.length === 2
        ? "h-[200vh]"
        : "h-[300vh]";

  return (
    <section ref={targetRef} className={`relative bg-background ${height}`}>
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.div style={{ x }} className="flex">
          {animals.map((animal, index) => (
            <div
              key={animal.slug}
              className="relative h-screen w-screen shrink-0 overflow-hidden"
            >
              {animal.model3dUrl ? (
                <div className="absolute inset-0 z-0 flex items-center justify-center bg-background">
                  <ModelViewer src={animal.model3dUrl} alt={animal.nameEn} />
                </div>
              ) : (
                <img
                  src={animal.heroImage}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent z-0 pointer-events-none" />

              <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 md:p-20 pointer-events-none">
                <h2 className="font-display text-white text-5xl font-bold uppercase leading-[0.9] break-words sm:text-8xl md:text-[10rem]">
                  {locale === "vi" ? animal.nameVi : animal.nameEn}
                </h2>
                <div className="mt-8 flex items-end justify-between gap-6">
                  <p className="line-clamp-3 max-w-2xl font-body text-xs font-semibold tracking-wide text-white md:text-sm">
                    {locale === "vi"
                      ? animal.descriptionVi
                      : animal.descriptionEn}
                  </p>
                  <p className="shrink-0 font-body text-xs tracking-widest text-white">
                    {t("galleryCounter", {
                      current: String(index + 1).padStart(2, "0"),
                      total: String(animals.length).padStart(2, "0"),
                    })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
