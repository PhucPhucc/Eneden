"use client";

import { ArrowUpRight, Gamepad2 } from "lucide-react";
import {
  motion,
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { type PointerEvent, useEffect, useRef, useState } from "react";

import Image from "@/components/ui/image";
import { InkStamp, RED_LIST_STAMP_TONE } from "@/components/ui/journal";
import { FINE_POINTER_QUERY, useMediaQuery } from "@/hooks/use-media-query";
import { hasPlayableGames } from "@/lib/animal-games";
import type { Animal } from "@/types/animal";

import { STATUS_STYLES } from "./shared";

type CubeSide = "left" | "right" | "top" | "bottom";

type CubeBox = {
  width: MotionValue<number>;
  height: MotionValue<number>;
  depth: MotionValue<number>;
  /** Corner radius (px): rounded at rest, square once the box turns. */
  radius: MotionValue<number>;
  /**
   * Hides every face but the photo until the box starts to turn: flat, the
   * side faces would collapse to their padding and show as strips across the
   * card.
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
 * One side of the W×H×D box. The photo face sits at z = 0 and the box extends
 * behind it, so its centre is D/2 deep. Left/right faces are D wide and
 * top/bottom faces are D tall, centred on the card and pushed out to its edge. Only the faces on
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
    () =>
      `translateZ(${-box.depth.get() / 2}px) ${SIDE_PLACEMENT[side]} translateZ(${span.get() / 2}px)`,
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
    (value) => `translateZ(${-value}px) rotateY(180deg)`,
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

export function SpeciesCard({
  animal,
  index,
  stagger = true,
}: {
  animal: Animal;
  index: number;
  /** Drop every other card a little, as in the pinned gallery. */
  stagger?: boolean;
}) {
  const t = useTranslations("landing.species");
  const locale = useLocale();
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const reduceMotion = useReducedMotion();
  const card = useRef<HTMLAnchorElement>(null);
  const frame = useRef(0);
  const name = locale === "en" ? animal.nameEn : animal.nameVi;
  const style = STATUS_STYLES[animal.redListStatus];
  const hasGame = hasPlayableGames(animal);
  const cube = finePointer && !reduceMotion;
  const [side, setSide] = useState<CubeSide>("right");
  // The box (side faces, 3D context) only exists from the first hover until
  // it has settled back, so a gallery of resting cards scrolls as flat
  // photos instead of dozens of hidden 3D layers.
  const [turning, setTurning] = useState(false);
  const engaged = useRef(false);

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
  // The box turns about its centre, D/2 behind the photo. The photo face
  // itself never moves, so the box at rest is the identity and folding it
  // away (transform: none, no compositor layer) cannot jump.
  const origin = useTransform(depth, (value) => `50% 50% ${-value / 2}px`);
  const transform = useTransform(() => {
    if (depth.get() <= 0) return "none";
    // Shrink mid-turn so the leading edge stays inside the card footprint.
    const turn = Math.abs(flipX.get()) + Math.abs(flipY.get());
    const scale = 1 - 0.12 * Math.sin((Math.min(turn, 90) * Math.PI) / 90);
    return `translate(${driftX.get()}px, ${driftY.get()}px) scale(${scale}) rotateX(${tiltX.get()}deg) rotateY(${tiltY.get()}deg) rotateX(${flipX.get()}deg) rotateY(${flipY.get()}deg)`;
  });
  const springs = [flipX, flipY, tiltX, tiltY, driftX, driftY];
  const motionLeft = useTransform(() =>
    springs.reduce((sum, value) => sum + Math.abs(value.get()), 0),
  );

  // Once the springs are back at rest after the cursor left, fold the box
  // away again.
  const foldWhenSettled = (left: number) => {
    if (engaged.current || left > 0.01) return;
    for (const value of springs) value.jump(0);
    depth.set(0);
    setTurning(false);
  };

  useMotionValueEvent(motionLeft, "change", foldWhenSettled);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const flipTo = (next: CubeSide, rect: DOMRect) => {
    const horizontal = isHorizontal(next);
    engaged.current = true;
    setTurning(true);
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
    engaged.current = false;
    for (const value of springs) value.set(0);
    // Nothing left to animate (e.g. a focus and blur in one frame).
    foldWhenSettled(motionLeft.get());
  };

  // Glare follows the cursor through CSS variables written once per frame, so
  // hovering never re-renders React or touches layout.
  const handlePointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!finePointer) return;
    const { clientX, clientY } = event;
    const rect = event.currentTarget.getBoundingClientRect();
    if (cube && engaged.current) {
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
      className={`group relative block aspect-[3/4] w-[62vw] max-w-[300px] shrink-0 rounded-3xl sm:w-[300px] sm:max-w-none ${turning ? "perspective-[1200px]" : ""} lg:w-[340px] ${stagger && index % 2 ? "md:translate-y-10" : ""}`}
    >
      <motion.div
        style={cube ? { transform, transformOrigin: origin } : undefined}
        className={`absolute inset-0 ${turning ? "transform-3d" : ""}`}
      >
        <motion.div
          className={`absolute inset-0 overflow-hidden rounded-3xl border-2 bg-zinc-900 ${turning ? "backface-hidden" : ""} ${style.ring}`}
          style={cube ? { borderRadius: radius } : undefined}
        >
          <Image
            src={animal.heroImage}
            alt={name}
            fill
            // Matches the card widths: 62vw on phones, then 300 / 340px.
            sizes="(min-width: 1024px) 340px, (min-width: 640px) 300px, 62vw"
            className="object-cover"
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

          {/* The same Red List stamp as the species page, on a scrap of
              paper so it reads over any photo. */}
          <span className="light absolute top-4 left-4 -rotate-3 rounded-md bg-paper-card px-1.5 py-1 shadow-md">
            <InkStamp
              size="sm"
              tone={RED_LIST_STAMP_TONE[animal.redListStatus]}
              className="text-[11px] font-bold tracking-wide"
            >
              {animal.redListStatus}
              {" · "}
              {t(`status.${animal.redListStatus}`)}
            </InkStamp>
          </span>
          {hasGame ? (
            <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 font-cute text-xs font-bold text-accent-foreground shadow-md">
              <Gamepad2 className="size-3.5" aria-hidden />
              {t("hasGame")}
            </span>
          ) : null}

          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
            <h3 className="font-heading text-xl leading-tight text-white sm:text-2xl">
              {name}
            </h3>
            <p className="mt-1 text-sm text-white/60 italic">
              {animal.scientificName}
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-amber-200 sm:mt-4 opacity-80 transition-opacity group-hover:opacity-100">
              {t("viewDetail")}
              <ArrowUpRight
                className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </span>
          </div>
        </motion.div>
        {cube && turning ? (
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
