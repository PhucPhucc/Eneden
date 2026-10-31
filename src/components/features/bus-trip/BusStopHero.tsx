"use client";

import { CheckIcon, XIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { type CSSProperties, useEffect, useRef, useState } from "react";

import Image from "@/components/ui/image";
import { cn } from "@/lib/utils";
import type { BusRoute } from "@/types/bus-trip";

import { toneOf } from "./route-tones";
import { TripSpark } from "./trip-art";

export const DRIVE_MS = 1600;

export type Choice = { route: BusRoute; status: "driving" | "arrived" };

/**
 * The scene is drawn in a 400×240 box and the card keeps that ratio, so the
 * SVG layers and the HTML bus/avatar share one coordinate system (in %).
 */
const VIEW = { width: 400, height: 240 } as const;
/** Parked bus: left edge and width as fractions of the card's width. */
const BUS_LEFT = 0.3;
const CATCH_UP_S = 1.4;

/** Width of an element, kept current as it resizes (0 before layout). */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/**
 * The illustrated Eneden bus. Its passenger windows are see-through glass
 * over a dark cabin; once the animal boards it sits behind them, so it shows
 * only through the windows. The plate shows the chosen line.
 */
function EnedenBus({
  src,
  regionSlug,
  busNo,
  riderImage,
  boarded,
}: {
  src: string;
  regionSlug?: string;
  busNo?: string;
  riderImage: string;
  boarded: boolean;
}) {
  const tone = toneOf(regionSlug);
  return (
    <div className="relative aspect-[960/587] w-full">
      {/* Cabin and rider, positioned behind the window row of eneden-bus.png. */}
      <span className="absolute top-[32%] left-[12%] h-[25%] w-[60%] rounded-sm bg-emerald-950" />
      {boarded && (
        <motion.span
          className="absolute top-[29%] left-[44%] block aspect-[4/5] w-[22%] overflow-hidden rounded-t-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, -3, 0] }}
          transition={{
            opacity: { delay: 0.3, duration: 0.2 },
            y: { duration: 0.35, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          <Image
            src={riderImage}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </motion.span>
      )}
      <Image
        src={src}
        alt=""
        fill
        sizes="(min-width: 672px) 320px, 50vw"
        className="object-contain drop-shadow-[0_6px_6px_rgb(73_48_31/0.25)]"
        priority
      />
      {busNo && (
        <span
          className={cn(
            "absolute top-[77%] left-[84%] rounded-sm px-1 font-trip text-[0.6rem] leading-tight font-extrabold tabular-nums ring-1 ring-trip-earth",
            tone.plate,
            tone.text,
          )}
        >
          {busNo}
        </span>
      )}
    </div>
  );
}

/** A soft three-lobed cloud. */
function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fffcf5">
      <ellipse cx="0" cy="6" rx="26" ry="7" />
      <ellipse cx="-9" cy="0" rx="11" ry="9" />
      <ellipse cx="6" cy="-3" rx="13" ry="11" />
    </g>
  );
}

/** A small white five-petal flower with an amber heart. */
function Flower({ x, y, r = 1.8 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle
          key={angle}
          cx={Math.cos((angle * Math.PI) / 180) * r}
          cy={Math.sin((angle * Math.PI) / 180) * r}
          r={r}
          fill="#fffdf6"
        />
      ))}
      <circle r={r * 0.6} fill="#eba83b" />
    </g>
  );
}

/** A round storybook tree on a short trunk. */
function Tree({
  x,
  y,
  s = 1,
  tone = "#4e8f4b",
}: {
  x: number;
  y: number;
  s?: number;
  tone?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-1.6" y="-12" width="3.2" height="12" rx="1" fill="#8b5a33" />
      <circle cx="0" cy="-20" r="11" fill={tone} />
      <circle cx="-6" cy="-15" r="7" fill={tone} />
      <circle cx="6" cy="-14" r="7.5" fill={tone} />
      <path
        d="M-5 -25c2-3 6-4 9-3"
        fill="none"
        stroke="#c4dcae"
        strokeOpacity={0.6}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Sky, sun, far mountains and hills: stays put while the camera follows. */
function Backdrop() {
  return (
    <svg
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      className="absolute inset-0 size-full"
    >
      <defs>
        <linearGradient id="bus-stop-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9dcf2" />
          <stop offset="0.7" stopColor="#e3f4ef" />
          <stop offset="1" stopColor="#fff3d6" />
        </linearGradient>
        <radialGradient id="bus-stop-sun">
          <stop offset="0" stopColor="#ffd36a" stopOpacity={0.7} />
          <stop offset="1" stopColor="#ffd36a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={VIEW.width} height={VIEW.height} fill="url(#bus-stop-sky)" />
      {/* Low enough to stay whole when phones crop the top sixth of the sky. */}
      <circle cx="352" cy="58" r="46" fill="url(#bus-stop-sun)" />
      <circle cx="352" cy="58" r="17" fill="#ffd36a" />

      {/* Far mountains */}
      <path
        d="M0 150C24 132 44 112 70 114c22 2 30 22 52 18 26-5 34-40 64-40 28 0 38 30 64 32 24 2 34-20 58-20 30 0 52 26 92 30V240H0Z"
        fill="#b5d6bd"
      />
      {/* Rolling hills */}
      <path
        d="M0 168c40-18 84-22 126-12 40 10 70-10 116-12 52-2 104 16 158 8V240H0Z"
        fill="#a9cb8f"
      />
      <Tree x={232} y={156} s={0.55} tone="#6fa864" />
      <Tree x={246} y={158} s={0.45} tone="#5f9a58" />
      <Tree x={78} y={160} s={0.5} tone="#6fa864" />
    </svg>
  );
}

/** The country road and verge in the foreground; lane marks run when cruising. */
function Road({ cruising }: { cruising: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      className="absolute inset-0 size-full"
    >
      {/* Verge */}
      <path d="M0 182c90-8 230-10 400-4V202H0Z" fill="#8dbe76" />
      {/* Road */}
      <rect y="198" width={VIEW.width} height="42" fill="#ecd4a2" />
      <rect y="198" width={VIEW.width} height="3" fill="#d4b47c" />
      <motion.line
        x1="0"
        x2={VIEW.width}
        y1="220"
        y2="220"
        stroke="#fff8e9"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray="14 12"
        initial={{ strokeDashoffset: 0 }}
        animate={
          cruising ? { strokeDashoffset: [0, 26] } : { strokeDashoffset: 0 }
        }
        transition={
          cruising
            ? { duration: 0.3, ease: "linear", repeat: Infinity }
            : { duration: 0 }
        }
      />
    </svg>
  );
}

/**
 * Everything at the stop itself: the lane curving away to the hills, the
 * wooden bus sign, roadside trees and flowers. Left behind as the bus drives.
 */
function StopProps() {
  return (
    <svg
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      className="absolute inset-0 size-full"
    >
      {/* The lane winding back to the hills */}
      <path
        d="M286 152c-6 10-30 18-58 24-34 8-60 14-74 24h-26c18-14 48-22 82-30 26-6 46-12 54-18Z"
        fill="#ecd4a2"
      />
      <path
        d="M282 154c-8 8-28 14-54 20-26 6-50 12-62 24"
        fill="none"
        stroke="#fff8e9"
        strokeWidth={1.4}
        strokeDasharray="5 6"
        strokeLinecap="round"
      />

      {/* Wooden bus-stop sign with a bus pictogram */}
      <rect x="15" y="80" width="4.5" height="120" rx="1.5" fill="#7a4b2a" />
      <path
        d="M4 72h38l8 11-8 11H4Z"
        fill="#a0703f"
        stroke="#5e3b22"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <g fill="#fff8e9">
        <rect x="11" y="76.5" width="22" height="12.5" rx="2.5" />
        <circle cx="16" cy="90.5" r="2" />
        <circle cx="28" cy="90.5" r="2" />
      </g>
      <g fill="#a0703f">
        <rect x="13.5" y="78.5" width="5" height="4" rx="0.8" />
        <rect x="20" y="78.5" width="5" height="4" rx="0.8" />
        <rect x="26.5" y="78.5" width="4.5" height="4" rx="0.8" />
      </g>

      {/* Roadside trees and grasses on the right */}
      <Tree x={368} y={190} s={1.15} tone="#4e8f4b" />
      <Tree x={392} y={194} s={0.85} tone="#3e8048" />
      <g fill="#3e8048">
        <path d="M338 200c-2-10 0-18 6-24 1 9-2 17-6 24Z" />
        <path d="M344 200c2-9 7-15 14-18-2 8-7 14-14 18Z" />
        <path d="M132 200c-3-8-2-16 3-21 1 8 0 15-3 21Z" />
      </g>
      <Flower x={128} y={192} r={1.6} />
      <Flower x={146} y={195} r={1.4} />
      <Flower x={330} y={192} />
      <Flower x={350} y={196} r={1.5} />
      <Flower x={8} y={194} r={1.5} />
    </svg>
  );
}

/** Roadside trees for the moving scene; two identical halves loop seamlessly. */
const ROADSIDE = [1, 0.75, 0.9, 1.1, 0.7, 0.85];

/**
 * Stage 2 hero: a storybook roadside where the animal waits by the Eneden
 * bus, boards, and rides off right or wrong. Decoration only (aria-hidden).
 */
export function BusStopHero({
  animalImage,
  riderImage,
  busImage,
  stationImage,
  choice,
}: {
  animalImage: string;
  riderImage: string;
  busImage: string;
  stationImage?: string;
  choice: Choice | null;
}) {
  return (
    // On phones the scene is drawn at its full 400:240 (its SVG layers would
    // letterbox in any other box) but shown through a 400:200 window that
    // crops the top sixth of the sky, so the route board sits higher.
    <div className="relative overflow-hidden rounded-[1.375rem] max-sm:aspect-[400/200] max-sm:border max-sm:border-trip-earth/25 max-sm:shadow-trip">
      <Scene
        animalImage={animalImage}
        riderImage={riderImage}
        busImage={busImage}
        stationImage={stationImage}
        choice={choice}
      />
    </div>
  );
}

/** Share of the scene's height hidden above the phone window. */
const PHONE_CROP = "calc(100% / 6)";

function Scene({
  animalImage,
  riderImage,
  busImage,
  stationImage,
  choice,
}: {
  animalImage: string;
  riderImage: string;
  busImage: string;
  stationImage?: string;
  choice: Choice | null;
}) {
  const t = useTranslations("busTrip.stop");
  const reduced = useReducedMotion();
  const [sceneRef, sceneWidth] = useWidth<HTMLDivElement>();
  const [busRef, busWidth] = useWidth<HTMLDivElement>();
  const leaving = choice !== null;
  const correct = choice?.route.correct === true;
  const wrong = choice?.status === "arrived" && !correct;
  // Right route: the bus drives until its nose leaves the frame, then the
  // camera catches up and the world scrolls past while it keeps driving.
  const cruising = correct && choice?.status === "arrived";
  const busLeft = sceneWidth * BUS_LEFT;
  const exitX = sceneWidth - busLeft - busWidth * 0.45;
  const centreX = (sceneWidth - busWidth) / 2 - busLeft;

  const busAnimate = !leaving
    ? { x: 0, y: 0, rotate: 0 }
    : cruising
      ? { x: centreX, y: [0, -2, 0], rotate: 0 }
      : correct
        ? { x: exitX, y: 0, rotate: 0 }
        : wrong
          ? { x: "34vw", y: -10, rotate: -8 }
          : { x: "75vw", y: 0, rotate: 0 };
  const busTransition = cruising
    ? {
        x: { duration: CATCH_UP_S, ease: "easeInOut" as const },
        y: { duration: 0.4, repeat: Infinity, ease: "easeInOut" as const },
      }
    : {
        duration: DRIVE_MS / 1000,
        ease: "easeIn" as const,
        delay: leaving ? 0.3 : 0,
      };

  return (
    <motion.div
      ref={sceneRef}
      aria-hidden
      className="relative aspect-[400/240] overflow-hidden rounded-[1.375rem] border border-trip-earth/25 bg-[#e3f4ef] shadow-trip max-sm:absolute max-sm:inset-x-0 max-sm:bottom-0 max-sm:rounded-none max-sm:border-0 max-sm:shadow-none"
      initial={reduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <Backdrop />

      {/* Clouds drift back once the bus is on its way. */}
      <motion.div
        className="absolute inset-x-0 top-0 flex h-1/2 w-[200%]"
        animate={cruising ? { x: ["0%", "-50%"] } : { x: "0%" }}
        transition={
          cruising
            ? { duration: 9, ease: "linear", repeat: Infinity }
            : { duration: 0 }
        }
      >
        {[0, 1].map((half) => (
          <svg
            key={half}
            viewBox="0 0 400 120"
            className="h-full w-1/2 motion-safe:animate-trip-drift-far"
          >
            <Cloud x={92} y={38} />
            <Cloud x={238} y={24} s={0.7} />
            <Cloud x={300} y={74} s={0.5} />
          </svg>
        ))}
      </motion.div>

      {/* Roadside trees roll past while cruising. */}
      {cruising && (
        <motion.div
          className="absolute bottom-[17%] left-0 flex w-[200%]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, x: ["0%", "-50%"] }}
          transition={{
            opacity: { duration: 0.6 },
            x: { duration: 2.4, ease: "linear", repeat: Infinity },
          }}
        >
          {[0, 1].map((half) => (
            <span key={half} className="flex w-1/2 items-end justify-around">
              {ROADSIDE.map((scale, index) => (
                <svg
                  key={index}
                  viewBox="-14 -34 28 34"
                  className="w-[7%]"
                  style={{ scale }}
                >
                  <Tree x={0} y={0} tone={index % 2 ? "#3e8048" : "#4e8f4b"} />
                </svg>
              ))}
            </span>
          ))}
        </motion.div>
      )}

      <Road cruising={cruising} />

      {/* The stop (and station art) is left behind as the camera follows. */}
      <motion.div
        className="absolute inset-0"
        animate={{ x: cruising ? -sceneWidth : 0 }}
        transition={{ duration: CATCH_UP_S, ease: "easeIn" }}
      >
        {stationImage && (
          <Image
            src={stationImage}
            alt=""
            fill
            sizes="(min-width: 672px) 672px, 100vw"
            className="object-cover"
          />
        )}
        <StopProps />
        <motion.div
          className="absolute bottom-[17%] left-[7%] w-[22%]"
          initial={false}
          animate={
            leaving
              ? { x: "60%", y: "20%", scale: 0.4, opacity: 0 }
              : { x: 0, y: 0, scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.35 }}
        >
          <span className="relative block aspect-square overflow-hidden rounded-full border-[3px] border-white bg-trip-card shadow-[0_8px_16px_-6px_rgb(73_48_31/0.5)]">
            <Image
              src={animalImage}
              alt=""
              fill
              sizes="96px"
              className="object-cover"
            />
          </span>
          <TripSpark className="absolute -top-[14%] -left-[22%] w-[38%] -rotate-[35deg]" />
          <TripSpark
            flip
            className="absolute -top-[6%] -right-[24%] w-[30%] rotate-[30deg]"
          />
        </motion.div>
      </motion.div>

      {/* Parked right beside the animal until it boards. */}
      <motion.div
        ref={busRef}
        className="absolute bottom-[5%] left-[30%] w-1/2"
        initial={false}
        animate={busAnimate}
        transition={busTransition}
      >
        <EnedenBus
          src={busImage}
          regionSlug={choice?.route.regionSlug}
          busNo={choice?.route.busNo}
          riderImage={riderImage}
          boarded={leaving}
        />
      </motion.div>

      {choice?.status === "driving" && (
        <p
          style={{ "--crop": PHONE_CROP } as CSSProperties}
          className="absolute top-3 left-3 rounded-full bg-trip-card/95 px-3 py-1 font-trip text-sm font-semibold text-trip-earth shadow-trip-soft max-sm:top-[calc(var(--crop)+0.75rem)]"
        >
          {t("departing")}
        </p>
      )}
      {choice?.status === "arrived" && (
        <motion.span
          style={{ "--crop": PHONE_CROP } as CSSProperties}
          className={cn(
            "absolute top-3 left-3 grid size-10 place-items-center rounded-full text-white shadow-trip-soft ring-[3px] ring-white max-sm:top-[calc(var(--crop)+0.75rem)]",
            choice.route.correct ? "bg-trip-green" : "bg-trip-rust",
          )}
          initial={reduced ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          {choice.route.correct ? (
            <CheckIcon className="size-6" strokeWidth={3} />
          ) : (
            <XIcon className="size-6" strokeWidth={3} />
          )}
        </motion.span>
      )}
    </motion.div>
  );
}
