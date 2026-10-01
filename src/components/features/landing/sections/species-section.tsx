"use client";

import { ArrowUpRight } from "lucide-react";
import {
  motion,
  type MotionValue,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { type PointerEvent, useEffect, useRef, useState } from "react";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import { useAllAnimals } from "@/lib/queries";
import type { Animal } from "@/types/animal";
import type { RedListStatus } from "@/types/region";

import { useTrackSection } from "../landing-progress";
import { Eyebrow, STATUS_STYLES, useFinePointer } from "./shared";

const SEVERITY: RedListStatus[] = ["EX", "EW", "CR", "EN", "VU", "NT", "LC"];
const RED_LIST: RedListStatus[] = ["CR", "EN", "VU", "NT"];
const MAX_CARDS = 12;

export function pickGallerySpecies(animals: Animal[]) {
  const redListed = animals.filter((animal) =>
    RED_LIST.includes(animal.redListStatus),
  );
  return [...(redListed.length ? redListed : animals)]
    .sort(
      (a, b) =>
        SEVERITY.indexOf(a.redListStatus) - SEVERITY.indexOf(b.redListStatus),
    )
    .slice(0, MAX_CARDS);
}

// Rotating a W×H×W box by 90° can only show square-edged side faces of the
// same footprint horizontally, so the cube turns on Y only. Faces sit
// ±50cqw from the centre (the link is an inline-size container), so the depth
// tracks the card width without measuring it in JS.
const CUBE_SPRING = { stiffness: 140, damping: 20, mass: 0.9 };

function CubeSide({
  animal,
  name,
  side,
}: {
  animal: Animal;
  name: string;
  side: "left" | "right";
}) {
  const t = useTranslations("landing.species");
  const locale = useLocale();
  const style = STATUS_STYLES[animal.redListStatus];
  const description =
    locale === "en" ? animal.descriptionEn : animal.descriptionVi;

  return (
    <div
      aria-hidden
      className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl p-6 backface-hidden ${style.badge}`}
      style={{
        transform: `rotateY(${side === "left" ? -90 : 90}deg) translateZ(50cqw)`,
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-heading text-6xl leading-none">
          {animal.redListStatus}
        </span>
        <span className="text-right text-xs font-semibold tracking-[0.16em] uppercase opacity-80">
          {t(`status.${animal.redListStatus}`)}
        </span>
      </div>
      <div>
        <h3 className="font-heading text-3xl leading-tight">{name}</h3>
        <p className="mt-1 text-sm italic opacity-70">
          {animal.scientificName}
        </p>
        {description ? (
          <p className="mt-4 line-clamp-5 text-sm leading-relaxed opacity-90">
            {description}
          </p>
        ) : null}
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">
          {t("viewDetail")}
          <ArrowUpRight className="size-4" aria-hidden />
        </span>
      </div>
    </div>
  );
}

function SpeciesCard({ animal, index }: { animal: Animal; index: number }) {
  const t = useTranslations("landing.species");
  const locale = useLocale();
  const finePointer = useFinePointer();
  const reduceMotion = useReducedMotion();
  const card = useRef<HTMLAnchorElement>(null);
  const frame = useRef(0);
  const name = locale === "en" ? animal.nameEn : animal.nameVi;
  const style = STATUS_STYLES[animal.redListStatus];
  const cube = finePointer && !reduceMotion;

  const rotate = useSpring(0, CUBE_SPRING);
  // Shrink mid-turn so the leading edge stays inside the card footprint.
  const scale = useTransform(
    rotate,
    (value) => 1 - 0.12 * Math.sin((Math.abs(value) * Math.PI) / 90),
  );
  const transform = useMotionTemplate`translateZ(-50cqw) scale(${scale}) rotateY(${rotate}deg)`;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // Glare follows the cursor through CSS variables written once per frame, so
  // hovering never re-renders React or touches layout.
  const handlePointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!finePointer) return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const element = card.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      element.style.setProperty("--glare-x", `${clientX - rect.left}px`);
      element.style.setProperty("--glare-y", `${clientY - rect.top}px`);
    });
  };

  // The cube rolls away from the edge the cursor came in through.
  const handlePointerEnter = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!cube || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const fromLeft = event.clientX < rect.left + rect.width / 2;
    rotate.set(fromLeft ? 90 : -90);
  };

  return (
    <Link
      ref={card}
      href={`/${locale}/animal/${animal.slug}`}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={() => rotate.set(0)}
      onFocus={() => cube && rotate.set(-90)}
      onBlur={() => rotate.set(0)}
      className={`group relative block aspect-[3/4] w-[72vw] shrink-0 rounded-3xl @container perspective-[1200px] sm:w-[300px] lg:w-[340px] ${index % 2 ? "md:translate-y-10" : ""}`}
    >
      <motion.div
        style={cube ? { transform } : undefined}
        className="absolute inset-0 transform-3d"
      >
        <div
          className={`absolute inset-0 overflow-hidden rounded-3xl border-2 bg-zinc-900 shadow-2xl backface-hidden ${style.ring}`}
          style={cube ? { transform: "translateZ(50cqw)" } : undefined}
        >
          <img
            src={animal.heroImage}
            alt={name}
            loading="lazy"
            className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.06]"
          />
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent to-60% opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${style.glow}`}
          />
          {finePointer ? (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(260px circle at var(--glare-x, 50%) var(--glare-y, 30%), rgb(255 255 255 / 0.16), transparent 70%)",
              }}
            />
          ) : null}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

          <span
            className={`absolute top-4 left-4 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${style.badge}`}
          >
            {animal.redListStatus}
            {" · "}
            {t(`status.${animal.redListStatus}`)}
          </span>

          <div className="absolute inset-x-0 bottom-0 p-5">
            <h3 className="font-heading text-2xl leading-tight text-white">
              {name}
            </h3>
            <p className="mt-1 text-sm text-white/60 italic">
              {animal.scientificName}
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-amber-200 opacity-80 transition-opacity group-hover:opacity-100">
              {t("viewDetail")}
              <ArrowUpRight
                className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </span>
          </div>
        </div>
        {cube ? (
          <>
            <CubeSide animal={animal} name={name} side="left" />
            <CubeSide animal={animal} name={name} side="right" />
          </>
        ) : null}
      </motion.div>
    </Link>
  );
}

function Intro({ count }: { count?: number }) {
  const t = useTranslations("landing.species");

  return (
    <div className="w-[80vw] shrink-0 sm:w-[420px]">
      <Eyebrow>{t("eyebrow")}</Eyebrow>
      <h2 className="font-heading text-4xl leading-tight text-white sm:text-5xl">
        {t("title")}
      </h2>
      <p className="mt-5 text-base leading-relaxed text-white/70">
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
