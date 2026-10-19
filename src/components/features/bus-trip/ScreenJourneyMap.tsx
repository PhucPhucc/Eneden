"use client";

import { MapPinnedIcon } from "lucide-react";
import { motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";

import { BUS_TRIP_BUS_SIDE } from "@/data/bus-trip";
import { MEKONG_DELTA_PROVINCE_NAMES } from "@/data/mekong-delta";
import { provinceGeo } from "@/data/province-geo";
import { pointAlong, projectProvinces } from "@/lib/bus-trip-map";
import { cn } from "@/lib/utils";

import { provinceLabel } from "./bus-trip-labels";
import { ScreenCard } from "./ScreenCard";

type Point = [number, number];

/** Arrivals for the bus to drive the whole delta once. */
const LAP = 30;
const MAP_WIDTH = 600;
/** Mainland delta, `[lng, lat]` corners: the offshore islands stay off the card. */
const FRAME: [Point, Point] = [
  [104.72, 11.08],
  [106.86, 8.52],
];
/** North-west to the southern tip, so the bus snakes down the delta. */
const ROUTE = [
  "An Giang",
  "Đồng Tháp",
  "Vĩnh Long",
  "Cần Thơ",
  "Cà Mau",
] as const;
const ROUTE_SLUG: Record<(typeof ROUTE)[number], string> = {
  "An Giang": "an-giang",
  "Đồng Tháp": "dong-thap",
  "Vĩnh Long": "vinh-long",
  "Cần Thơ": "can-tho",
  "Cà Mau": "ca-mau",
};

/** Where each stop's name sits from its marker: `[dx, dy, text-anchor]`. */
const LABEL_AT: Record<
  (typeof ROUTE)[number],
  [number, number, "start" | "middle" | "end"]
> = {
  "An Giang": [0, 27, "middle"],
  "Đồng Tháp": [16, -10, "start"],
  "Vĩnh Long": [16, 22, "start"],
  "Cần Thơ": [-14, 24, "end"],
  "Cà Mau": [0, 27, "middle"],
};

/** The two Mekong branches, `[lng, lat]`, traced loosely for the illustration. */
const RIVERS: Point[][] = [
  [
    [105.1, 10.95],
    [105.22, 10.8],
    [105.4, 10.62],
    [105.63, 10.46],
    [105.8, 10.33],
    [105.92, 10.27],
    [106.15, 10.3],
    [106.36, 10.34],
    [106.55, 10.3],
    [106.75, 10.22],
  ],
  [
    [105.02, 10.85],
    [105.12, 10.7],
    [105.3, 10.52],
    [105.43, 10.38],
    [105.62, 10.18],
    [105.79, 10.03],
    [105.95, 9.85],
    [106.07, 9.72],
    [106.22, 9.52],
  ],
];

type Glyph = "rice" | "lotus" | "boat" | "palm" | "mangrove" | "hills" | "wave";

/** Scenery placed by `[lng, lat]`: fields, wetlands, boats and coast. */
const SCENERY: { glyph: Glyph; at: Point; scale?: number }[] = [
  { glyph: "hills", at: [104.98, 10.5] },
  { glyph: "lotus", at: [105.52, 10.72] },
  { glyph: "rice", at: [105.95, 10.56] },
  { glyph: "rice", at: [105.2, 10.22] },
  { glyph: "rice", at: [105.5, 9.72], scale: 0.85 },
  { glyph: "boat", at: [105.69, 10.08] },
  { glyph: "boat", at: [106.18, 10.29], scale: 0.85 },
  { glyph: "palm", at: [106.42, 10.12] },
  { glyph: "palm", at: [106.22, 9.86], scale: 0.85 },
  { glyph: "mangrove", at: [104.98, 9.3] },
  { glyph: "mangrove", at: [105.05, 8.78] },
  { glyph: "mangrove", at: [105.62, 9.25], scale: 0.85 },
  { glyph: "wave", at: [106.75, 9.75] },
  { glyph: "wave", at: [104.55, 9.2] },
  { glyph: "wave", at: [104.4, 10.0], scale: 0.85 },
];

/** Smooth path through the points (quadratic curves via the midpoints). */
function smoothPath(points: readonly Point[]) {
  const [first, ...rest] = points;
  if (!first) return "";
  const segments = rest.slice(0, -1).map((point, index) => {
    const next = rest[index + 1];
    const mid = [(point[0] + next[0]) / 2, (point[1] + next[1]) / 2];
    return `Q${point.join(",")} ${mid.join(",")}`;
  });
  const last = rest.at(-1);
  return `M${first.join(",")}${segments.join("")}${last ? `L${last.join(",")}` : ""}`;
}

/** The delta with its rivers, the route through the five provinces and the bus. */
export function ScreenJourneyMap({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  const t = useTranslations("busTrip.screen");
  const locale = useLocale();
  const map = useMemo(
    () => projectProvinces(provinceGeo, MEKONG_DELTA_PROVINCE_NAMES, MAP_WIDTH),
    [],
  );
  const routePoints = useMemo(
    () =>
      ROUTE.map(
        (name): Point =>
          map.provinces.find((province) => province.name === name)?.center ?? [
            0, 0,
          ],
      ),
    [map],
  );
  // Share of the route reached at each stop, to mark the stops already passed.
  const stopAt = useMemo(() => {
    const lengths = routePoints.map((point, index) =>
      index
        ? Math.hypot(
            point[0] - routePoints[index - 1][0],
            point[1] - routePoints[index - 1][1],
          )
        : 0,
    );
    const total = lengths.reduce((sum, value) => sum + value, 0) || 1;
    return lengths.map(
      (_, index) =>
        lengths.slice(0, index + 1).reduce((sum, value) => sum + value, 0) /
        total,
    );
  }, [routePoints]);

  const progress = (count % LAP) / LAP;
  const [busX, busY] = pointAlong(routePoints, progress);
  const next = stopAt.findIndex((share) => share > progress);
  const [left, top] = map.project(FRAME[0]);
  const [right, bottom] = map.project(FRAME[1]);
  const busW = 74;
  const busH = (busW * BUS_TRIP_BUS_SIDE.height) / BUS_TRIP_BUS_SIDE.width;
  const route = routePoints.map((point) => point.join(",")).join(" ");

  return (
    <ScreenCard
      icon={MapPinnedIcon}
      title={t("map.title")}
      lead={t("map.lead")}
      className={className}
      bodyClassName="grid place-items-center bg-[radial-gradient(120%_90%_at_70%_30%,var(--color-trip-cream),color-mix(in_oklab,var(--color-trip-river)_45%,var(--color-trip-cream)))] p-3"
    >
      <svg
        viewBox={`${left} ${top} ${right - left} ${bottom - top}`}
        className="size-full font-trip"
        role="img"
        aria-label={t("count", { count })}
      >
        <defs>
          <Glyphs />
        </defs>

        {/* Land, lifted off the water by a soft earth shadow. */}
        <g transform="translate(0 7)" className="fill-trip-earth/10">
          {map.provinces.map((province) => (
            <path key={province.name} d={province.d} />
          ))}
        </g>
        {map.provinces.map((province) => (
          <path
            key={province.name}
            d={province.d}
            className="fill-trip-mint stroke-trip-leaf/45"
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        ))}

        {RIVERS.map((river, index) => {
          const d = smoothPath(river.map(map.project));
          return (
            <g key={index} fill="none" strokeLinecap="round">
              <path d={d} className="stroke-trip-river" strokeWidth={7} />
              <path d={d} className="stroke-trip-card/70" strokeWidth={2.5} />
            </g>
          );
        })}

        {SCENERY.map(({ glyph, at, scale = 1 }, index) => {
          const [x, y] = map.project(at);
          return (
            <use
              key={index}
              href={`#trip-${glyph}`}
              transform={`translate(${x} ${y}) scale(${scale * 0.75})`}
            />
          );
        })}

        <polyline
          points={route}
          fill="none"
          className="stroke-trip-berry/20"
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={route}
          fill="none"
          className="stroke-trip-berry motion-safe:animate-route-march"
          strokeWidth={3}
          strokeDasharray="1.5 6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {ROUTE.map((name, index) => {
          const [x, y] = routePoints[index];
          const passed = progress >= stopAt[index];
          const upcoming = index === next;
          return (
            <g key={name}>
              {upcoming && (
                <circle
                  cx={x}
                  cy={y}
                  r={9}
                  className="origin-center fill-trip-berry/40 [transform-box:fill-box] motion-safe:animate-trip-pulse"
                />
              )}
              <circle
                cx={x}
                cy={y}
                r={upcoming ? 10 : 8.5}
                className={cn(
                  "stroke-trip-card",
                  passed ? "fill-trip-berry" : "fill-trip-forest",
                )}
                strokeWidth={3}
              />
              <circle cx={x} cy={y} r={3} className="fill-trip-card" />
            </g>
          );
        })}

        <motion.g
          initial={false}
          animate={{ x: busX, y: busY }}
          transition={{ type: "spring", stiffness: 40, damping: 12 }}
        >
          <ellipse
            cx={0}
            cy={6}
            rx={busW * 0.42}
            ry={6}
            className="fill-trip-earth/20"
          />
          <image
            href={BUS_TRIP_BUS_SIDE.src}
            x={-busW / 2}
            y={-busH + 10}
            width={busW}
            height={busH}
          />
        </motion.g>

        {/* Labels last, so the bus never hides a province name. */}
        {ROUTE.map((name, index) => {
          const [x, y] = routePoints[index];
          const [dx, dy, anchor] = LABEL_AT[name];
          return (
            <text
              key={name}
              x={x + dx}
              y={y + dy}
              textAnchor={anchor}
              className="fill-trip-earth stroke-trip-cream text-[17px] font-extrabold [paint-order:stroke]"
              strokeWidth={5}
              strokeLinejoin="round"
            >
              {provinceLabel(ROUTE_SLUG[name], locale)}
            </text>
          );
        })}
      </svg>
    </ScreenCard>
  );
}

/** Small hand-drawn scenery stamps, each centred on its own origin. */
function Glyphs() {
  return (
    <>
      <symbol id="trip-rice" overflow="visible">
        <g className="stroke-trip-leaf" strokeWidth={2} strokeLinecap="round">
          {[-14, -5, 4, 13].map((x) => (
            <path key={x} d={`M${x - 4} 8 L${x + 4} -6`} />
          ))}
        </g>
        <path
          d="M-20 10 H22"
          className="stroke-trip-leaf/50"
          strokeWidth={2}
          strokeLinecap="round"
        />
      </symbol>
      <symbol id="trip-lotus" overflow="visible">
        <ellipse cx={-8} cy={6} rx={10} ry={4} className="fill-trip-leaf/70" />
        <ellipse cx={10} cy={8} rx={8} ry={3} className="fill-trip-leaf/55" />
        <path
          d="M0 4 C-8 0 -7 -8 -2 -12 C-1 -6 1 -6 2 -12 C7 -8 8 0 0 4Z"
          className="fill-trip-berry/75"
        />
      </symbol>
      <symbol id="trip-boat" overflow="visible">
        <path
          d="M-16 0 H16 L11 6 H-11Z"
          className="fill-trip-earth stroke-trip-card"
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
        <path d="M-3 0 V-12 L8 0Z" className="fill-trip-sun" />
      </symbol>
      <symbol id="trip-palm" overflow="visible">
        <path
          d="M0 12 C1 4 2 -4 1 -10"
          className="stroke-trip-earth"
          strokeWidth={2.4}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M1 -10 C-6 -16 -13 -12 -15 -6 C-9 -10 -4 -10 1 -10 C4 -17 11 -17 15 -11 C9 -12 5 -11 1 -10 C6 -8 10 -3 10 2 C6 -3 3 -7 1 -10 C-3 -6 -6 -1 -6 4 C-4 -2 -2 -6 1 -10Z"
          className="fill-trip-leaf"
        />
      </symbol>
      <symbol id="trip-mangrove" overflow="visible">
        <circle cx={-6} cy={-4} r={7} className="fill-trip-leaf" />
        <circle cx={5} cy={-6} r={8} className="fill-trip-forest/80" />
        <path
          d="M-6 3 L-9 10 M-4 3 L-2 10 M5 2 L3 10 M6 2 L10 10"
          className="stroke-trip-earth"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </symbol>
      <symbol id="trip-hills" overflow="visible">
        <path
          d="M-22 10 L-8 -10 L2 4 L10 -4 L24 10Z"
          className="fill-trip-leaf/60"
        />
        <path d="M-8 -10 L-4 -4 L-11 -5Z" className="fill-trip-card/80" />
      </symbol>
      <symbol id="trip-wave" overflow="visible">
        <path
          d="M-18 0 q4.5 -5 9 0 t9 0 t9 0 t9 0 M-10 9 q4.5 -5 9 0 t9 0"
          className="stroke-trip-leaf/45"
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
        />
      </symbol>
    </>
  );
}
