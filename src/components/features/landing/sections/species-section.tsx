"use client";

import {
  motion,
  type MotionValue,
  useMotionValue,
  useTransform,
} from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import { useAllAnimals } from "@/lib/queries";
import { pickGallerySpecies } from "@/lib/species-gallery";
import type { Animal } from "@/types/animal";

import { useHoldSceneWhilePinned, useTrackSection } from "../landing-progress";
import { Eyebrow } from "./shared";
import { SpeciesCard } from "./species-card";

function Intro({ count }: { count?: number }) {
  const t = useTranslations("landing.species");

  return (
    <div className="w-[80vw] shrink-0 sm:w-[420px]">
      <Eyebrow>{t("eyebrow")}</Eyebrow>
      <h2 className="font-heading text-4xl leading-tight text-balance text-white sm:text-5xl">
        {t("title")}
      </h2>
      <p className="mt-5 text-base leading-relaxed text-pretty text-white/70">
        {t("body")}
      </p>
      {count ? (
        <p className="mt-6 text-sm tracking-[0.16em] text-amber-200/80 uppercase">
          {t("count", { count })}
        </p>
      ) : null}
    </div>
  );
}

function Gallery({
  species,
  progress,
  onMeasure,
}: {
  species: Animal[];
  progress: MotionValue<number>;
  onMeasure: (distance: number) => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const distance = useMotionValue(0);
  const x = useTransform(() => -progress.get() * distance.get());

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const measure = () => {
      const next = Math.max(0, element.scrollWidth - window.innerWidth);
      distance.set(next);
      onMeasure(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [distance, onMeasure, species.length]);

  return (
    <motion.div
      ref={track}
      style={{ x }}
      className="flex h-full w-max items-center gap-6 px-4 sm:gap-8 sm:px-8 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]"
    >
      <Intro count={species.length} />
      {species.map((animal, index) => (
        <SpeciesCard key={animal.slug} animal={animal} index={index} />
      ))}
    </motion.div>
  );
}

export function SpeciesSection() {
  const ref = useRef<HTMLElement>(null);
  const progress = useTrackSection("species", ref);
  const { data: animals, error, isLoading, refetch } = useAllAnimals();
  const [distance, setDistance] = useState(0);
  const species = animals ? pickGallerySpecies(animals) : [];

  const ready = !isLoading && !error && species.length > 0;
  // The scene behind the gallery is already grey and still; rendering it
  // under the sliding cards only costs frames.
  useHoldSceneWhilePinned(progress, ready);

  return (
    <section
      id="species-library"
      ref={ref}
      className="relative"
      // Pinned range = horizontal travel, so one px of scroll moves one px.
      style={ready ? { height: `calc(100svh + ${distance}px)` } : undefined}
    >
      {ready ? (
        <div className="sticky top-0 h-svh overflow-hidden">
          <Gallery
            species={species}
            progress={progress}
            onMeasure={setDistance}
          />
        </div>
      ) : (
        <div className="mx-auto flex min-h-svh max-w-7xl flex-col justify-center gap-8 px-4 sm:px-8">
          <Intro />
          <CatalogFeedback
            loading={isLoading}
            error={error}
            onRetry={() => void refetch()}
          />
        </div>
      )}
    </section>
  );
}
