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

type CubeSide = "left" | "right" | "top" | "bottom";
type CubeBox = {
  width: MotionValue<number>;
  height: MotionValue<number>;
  depth: MotionValue<number>;
  /** Corner radius (px): rounded at rest, square once the box turns. */
  radius: MotionValue<number>;
  /**
   * Hides every face but the photo while the box is at rest: before the first
   * hover it has no depth yet, so the side faces would collapse to their
   * padding and show as strips across the card.
   */
  visibility: MotionValue<"visible" | "hidden">;
};

const SIDES: CubeSide[] = ["left", "right", "top", "bottom"];
const isHorizontal = (side: CubeSide) => side === "left" || side === "right";

// Each side face is rotated onto its edge of the box; flipping the box by the
// matching angle rolls that face to the front.
const SIDE_PLACEMENT: Record<CubeSide, string> = {
  left: "rotateY(-90deg)",
  right: "rotateY(90deg)",
  top: "rotateX(90deg)",
  bottom: "rotateX(-90deg)",
};
const SIDE_FLIP: Record<CubeSide, { x: number; y: number }> = {
  left: { x: 0, y: 90 },
  right: { x: 0, y: -90 },
  top: { x: -90, y: 0 },
  bottom: { x: 90, y: 0 },
};
/** Matches `rounded-3xl`. */
const CORNER = 24;
/** Flip angle (deg) by which the corners have squared off. */
const SQUARE_BY = 12;
const FLIP_SPRING = { stiffness: 140, damping: 20, mass: 0.9 };
const FOLLOW_SPRING = { stiffness: 180, damping: 22, mass: 0.6 };
/** Max tilt (deg) and drift (fraction of card size) at the card's edge. */
const TILT = 14;
const DRIFT = 0.06;

/**
 * One side of the W×H×D box. Left/right faces are D wide and top/bottom faces
 * are D tall, centred on the card and pushed out to its edge. Only the faces on
 * the axis being flipped (sized like the card) carry the full detail; the other
 * pair shows just the status.
 */
function CubeFace({
  animal,
  name,
  side,
  box,
  compact,
}: {
  animal: Animal;
  name: string;
  side: CubeSide;
  box: CubeBox;
  compact: boolean;
}) {
  const t = useTranslations("landing.species");
  const locale = useLocale();
  const style = STATUS_STYLES[animal.redListStatus];
  const description =
    locale === "en" ? animal.descriptionEn : animal.descriptionVi;
  const horizontal = isHorizontal(side);
  const span = horizontal ? box.width : box.height;
  const offset = useTransform(() => (span.get() - box.depth.get()) / 2);
  const transform = useTransform(
    () => `${SIDE_PLACEMENT[side]} translateZ(${span.get() / 2}px)`,
  );

  return (
    <motion.div
      aria-hidden
      style={
        horizontal
          ? {
              width: box.depth,
              left: offset,
              transform,
              borderRadius: box.radius,
              visibility: box.visibility,
            }
          : {
              height: box.depth,
              top: offset,
              transform,
              borderRadius: box.radius,
              visibility: box.visibility,
            }
      }
      className={`absolute flex flex-col justify-between overflow-hidden backface-hidden ${horizontal ? "inset-y-0" : "inset-x-0"} ${compact ? "items-center p-4" : "p-6"} ${style.badge}`}
    >
      {compact ? (
        <span className="m-auto font-heading text-5xl leading-none">
          {animal.redListStatus}
        </span>
      ) : (
        <>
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
              <p className="mt-4 line-clamp-5 text-sm leading-relaxed text-pretty opacity-90">
                {description}
              </p>
            ) : null}
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">
              {t("viewDetail")}
              <ArrowUpRight className="size-4" aria-hidden />
            </span>
          </div>
        </>
      )}
    </motion.div>
  );
}

/** Closes the box behind the photo face. */
function CubeBack({ animal, box }: { animal: Animal; box: CubeBox }) {
  const style = STATUS_STYLES[animal.redListStatus];
  const transform = useTransform(
    box.depth,
    (value) => `rotateY(180deg) translateZ(${value / 2}px)`,
  );

  return (
    <motion.div
      aria-hidden
      style={{
        transform,
        borderRadius: box.radius,
        visibility: box.visibility,
      }}
      className={`absolute inset-0 flex overflow-hidden backface-hidden ${style.badge}`}
    >
      <span className="m-auto font-heading text-6xl leading-none">
        {animal.redListStatus}
      </span>
    </motion.div>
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
  const [side, setSide] = useState<CubeSide>("right");

  // The flip turns the box 90° toward the entry edge; tilt and drift then
  // follow the cursor on top of it, in screen space.
  const flipX = useSpring(0, FLIP_SPRING);
  const flipY = useSpring(0, FLIP_SPRING);
  const tiltX = useSpring(0, FOLLOW_SPRING);
  const tiltY = useSpring(0, FOLLOW_SPRING);
  const driftX = useSpring(0, FOLLOW_SPRING);
  const driftY = useSpring(0, FOLLOW_SPRING);
  // Box depth equals the card side being rolled over (width for a horizontal
  // flip, height for a vertical one), so every face matches the footprint.
  const depth = useMotionValue(0);
  const boxWidth = useMotionValue(0);
  const boxHeight = useMotionValue(0);
  // Rounded faces leave holes where they meet, so the corners square off as
  // soon as the box starts to turn and round again as it settles back.
  const radius = useTransform(() => {
    const turn = Math.abs(flipX.get()) + Math.abs(flipY.get());
    return CORNER * Math.max(0, 1 - turn / SQUARE_BY);
  });
  const visibility = useTransform(() =>
    depth.get() > 0 && Math.abs(flipX.get()) + Math.abs(flipY.get()) > 0.1
      ? "visible"
      : "hidden",
  );
  const box: CubeBox = {
    width: boxWidth,
    height: boxHeight,
    depth,
    radius,
    visibility,
  };
  const halfDepth = useTransform(
    depth,
    (value) => `translateZ(${value / 2}px)`,
  );
  const pushBack = useTransform(depth, (value) => -value / 2);
  // Shrink mid-turn so the leading edge stays inside the card footprint.
  const scale = useTransform(() => {
    const turn = Math.abs(flipX.get()) + Math.abs(flipY.get());
    return 1 - 0.12 * Math.sin((Math.min(turn, 90) * Math.PI) / 90);
  });
  const transform = useMotionTemplate`translate3d(${driftX}px, ${driftY}px, ${pushBack}px) scale(${scale}) rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotateX(${flipX}deg) rotateY(${flipY}deg)`;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const flipTo = (next: CubeSide, rect: DOMRect) => {
    const horizontal = isHorizontal(next);
    // Settle the other axis first so the face never jumps between edges.
    if (horizontal) flipX.jump(0);
    else flipY.jump(0);
    boxWidth.set(rect.width);
    boxHeight.set(rect.height);
    depth.set(horizontal ? rect.width : rect.height);
    setSide(next);
    flipX.set(SIDE_FLIP[next].x);
    flipY.set(SIDE_FLIP[next].y);
  };

  const reset = () => {
    for (const value of [flipX, flipY, tiltX, tiltY, driftX, driftY]) {
      value.set(0);
    }
  };

  // Glare follows the cursor through CSS variables written once per frame, so
  // hovering never re-renders React or touches layout.
  const handlePointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!finePointer) return;
    const { clientX, clientY } = event;
    const rect = event.currentTarget.getBoundingClientRect();
    if (cube) {
      const px = (clientX - rect.left) / rect.width - 0.5;
      const py = (clientY - rect.top) / rect.height - 0.5;
      tiltX.set(-py * 2 * TILT);
      tiltY.set(px * 2 * TILT);
      driftX.set(px * 2 * DRIFT * rect.width);
      driftY.set(py * 2 * DRIFT * rect.height);
    }
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      card.current?.style.setProperty("--glare-x", `${clientX - rect.left}px`);
      card.current?.style.setProperty("--glare-y", `${clientY - rect.top}px`);
    });
  };

  // The face on the edge the cursor came in through rolls to the front.
  const handlePointerEnter = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!cube || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    const next: CubeSide =
      Math.abs(px) > Math.abs(py)
        ? px < 0
          ? "left"
          : "right"
        : py < 0
          ? "top"
          : "bottom";
    flipTo(next, rect);
  };

  return (
    <Link
      ref={card}
      href={`/${locale}/animal/${animal.slug}`}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={reset}
      onFocus={(event) =>
        cube && flipTo("right", event.currentTarget.getBoundingClientRect())
      }
      onBlur={reset}
      className={`group relative block aspect-[3/4] w-[72vw] shrink-0 rounded-3xl perspective-[1200px] sm:w-[300px] lg:w-[340px] ${index % 2 ? "md:translate-y-10" : ""}`}
    >
      <motion.div
        style={cube ? { transform } : undefined}
        className="absolute inset-0 transform-3d"
      >
        <motion.div
          className={`absolute inset-0 overflow-hidden rounded-3xl border-2 bg-zinc-900 shadow-2xl backface-hidden ${style.ring}`}
          style={
            cube ? { transform: halfDepth, borderRadius: radius } : undefined
          }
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
        </motion.div>
        {cube ? (
          <>
            <CubeBack animal={animal} box={box} />
            {SIDES.map((face) => (
              <CubeFace
                key={face}
                animal={animal}
                name={name}
                side={face}
                box={box}
                compact={isHorizontal(face) !== isHorizontal(side)}
              />
            ))}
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
