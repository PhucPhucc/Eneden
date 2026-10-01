"use client";

import { useTranslations } from "next-intl";
import { useMapContext } from "react-simple-maps";

import {
  getIslandLabelScreenSize,
  getSubIslandLabelScreenSize,
} from "@/data/map-zoom";
import {
  archipelagoes,
  getIslandName,
  type IslandId,
  type SubIsland,
} from "@/data/vietnam-islands";
import type { Locale } from "@/i18n/config";

/** Open-sea anchor for the "Biển Đông" label, between the coast and both archipelagos. */
const EAST_SEA_LABEL_COORDINATES: [number, number] = [111.8, 13.9];
/** Sub-island names appear only once an archipelago frame has room for them. */
const MIN_FRAME_WIDTH_FOR_ISLAND_LABELS = 150;
const LABEL_GAP = 3;
const FRAME_PADDING = 14;

const ADMIN_LABEL_KEYS: Record<IslandId, "hoangSaAdmin" | "truongSaAdmin"> = {
  "hoang-sa": "hoangSaAdmin",
  "truong-sa": "truongSaAdmin",
};

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function overlaps(a: Rect, b: Rect) {
  return (
    a.x - LABEL_GAP < b.x + b.width &&
    b.x - LABEL_GAP < a.x + a.width &&
    a.y - LABEL_GAP < b.y + b.height &&
    b.y - LABEL_GAP < a.y + a.height
  );
}

/** Approximates rendered text width; good enough for greedy label collision. */
function textRect(
  x: number,
  bottomY: number,
  text: string,
  fontSize: number,
): Rect {
  const width = text.length * fontSize * 0.56;
  return { x: x - width / 2, y: bottomY - fontSize, width, height: fontSize };
}

type TextAnchor = "middle" | "start" | "end";

interface LabelPlacement {
  dx: number;
  dy: number;
  anchor: TextAnchor;
}

/** Candidate spots around an island dot, tried in order: above, below, right, left. */
function labelPlacements(fontSize: number): LabelPlacement[] {
  return [
    { dx: 0, dy: -9, anchor: "middle" },
    { dx: 0, dy: 9 + fontSize * 0.8, anchor: "middle" },
    { dx: 8, dy: fontSize * 0.35, anchor: "start" },
    { dx: -8, dy: fontSize * 0.35, anchor: "end" },
  ];
}

function placedLabelRect(
  [x, y]: [number, number],
  { dx, dy, anchor }: LabelPlacement,
  text: string,
  fontSize: number,
): Rect {
  const width = text.length * fontSize * 0.56;
  const left =
    anchor === "middle"
      ? x + dx - width / 2
      : anchor === "start"
        ? x + dx
        : x + dx - width;
  return { x: left, y: y + dy - fontSize * 0.8, width, height: fontSize };
}

function starPath(radius: number) {
  const points = Array.from({ length: 10 }, (_, index) => {
    const r = index % 2 === 0 ? radius : radius * 0.42;
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    return `${(r * Math.cos(angle)).toFixed(2)},${(r * Math.sin(angle)).toFixed(2)}`;
  });
  return `M${points.join("L")}Z`;
}

function islandPriority(island: SubIsland) {
  return island.isSeat ? 0 : island.isMain ? 1 : 2;
}

interface ArchipelagoLayerProps {
  locale: Locale;
  zoom: number;
  uiScale: number;
}

/** Draws Hoàng Sa and Trường Sa in screen space so marks stay crisp at every zoom. */
export function ArchipelagoLayer({
  locale,
  zoom,
  uiScale,
}: ArchipelagoLayerProps) {
  const t = useTranslations("map.islands");
  const { projection } = useMapContext();
  const titleSize = getIslandLabelScreenSize(zoom, uiScale);
  const subtitleSize = titleSize * 0.72;
  const islandLabelSize = getSubIslandLabelScreenSize(zoom, uiScale);
  const seaLabelSize =
    Math.min(30, 12 + Math.log2(Math.max(1, zoom)) * 4) * uiScale;
  const seaPoint = projection(EAST_SEA_LABEL_COORDINATES);
  const placed: Rect[] = [];

  const archipelagoMarks = archipelagoes.map((archipelago) => {
    const corners = archipelago.bounds
      .map((corner) => projection(corner))
      .filter((point): point is [number, number] => Boolean(point));
    if (!corners.length) return null;

    const xs = corners.map(([x]) => x);
    const ys = corners.map(([, y]) => y);
    const frame: Rect = {
      x: Math.min(...xs) - FRAME_PADDING,
      y: Math.min(...ys) - FRAME_PADDING,
      width: Math.max(...xs) - Math.min(...xs) + FRAME_PADDING * 2,
      height: Math.max(...ys) - Math.min(...ys) + FRAME_PADDING * 2,
    };
    const centerX = frame.x + frame.width / 2;
    const title = getIslandName(archipelago, locale);
    const subtitle = t(ADMIN_LABEL_KEYS[archipelago.id]);
    const subtitleBottom = frame.y - 8;
    const titleBottom = subtitleBottom - subtitleSize - 4;
    placed.push(
      textRect(centerX, titleBottom, title, titleSize),
      textRect(centerX, subtitleBottom, subtitle, subtitleSize),
    );

    const islands = archipelago.subIslands
      .map((island) => ({ island, point: projection(island.coordinates) }))
      .filter(
        (entry): entry is { island: SubIsland; point: [number, number] } =>
          Boolean(entry.point),
      );
    const showIslandLabels = frame.width >= MIN_FRAME_WIDTH_FOR_ISLAND_LABELS;
    const visibleLabels = new Map<string, LabelPlacement>();

    // Island dots are obstacles too, so a name never covers a neighboring island.
    const dots = islands.map(({ point }) => ({
      x: point[0] - 4,
      y: point[1] - 4,
      width: 8,
      height: 8,
    }));

    if (showIslandLabels) {
      for (const { island, point } of [...islands].sort(
        (a, b) => islandPriority(a.island) - islandPriority(b.island),
      )) {
        const name = getIslandName(island, locale);
        const candidates = labelPlacements(islandLabelSize).map(
          (placement) => ({
            placement,
            rect: placedLabelRect(point, placement, name, islandLabelSize),
          }),
        );
        const fit =
          candidates.find(
            ({ rect }) =>
              !placed.some((other) => overlaps(rect, other)) &&
              !dots.some((dot) => overlaps(rect, dot)),
          ) ?? (island.isSeat ? candidates[0] : undefined);
        if (!fit) continue;
        placed.push(fit.rect);
        visibleLabels.set(island.id, fit.placement);
      }
    }

    return (
      <g key={archipelago.id} data-archipelago={archipelago.id}>
        <rect
          x={frame.x}
          y={frame.y}
          width={frame.width}
          height={frame.height}
          rx={Math.min(22, frame.width / 4)}
          fill="oklch(0.95 0.045 150 / 0.55)"
          stroke="oklch(1 0 0)"
          strokeWidth={2}
          strokeDasharray="6 5"
          pointerEvents="none"
        />
        <text
          x={centerX}
          y={titleBottom}
          textAnchor="middle"
          fontSize={titleSize}
          stroke="var(--background)"
          strokeWidth={3}
          strokeLinejoin="round"
          paintOrder="stroke"
          className="pointer-events-none fill-[oklch(0.4_0.1_158)] font-cute font-extrabold tracking-wider uppercase"
        >
          {title}
        </text>
        <text
          x={centerX}
          y={subtitleBottom}
          textAnchor="middle"
          fontSize={subtitleSize}
          stroke="var(--background)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          paintOrder="stroke"
          className="pointer-events-none fill-[oklch(0.5_0.09_205)] font-cute font-bold"
        >
          {subtitle}
        </text>
        {islands.map(({ island, point }) => {
          const name = getIslandName(island, locale);
          const radius = island.isSeat ? 6 : island.isMain ? 4 : 2.75;
          const label = visibleLabels.get(island.id);

          return (
            <g
              key={island.id}
              transform={`translate(${point[0]}, ${point[1]})`}
            >
              <title>{name}</title>
              <circle
                r={radius}
                fill={
                  island.isSeat ? "var(--destructive)" : "oklch(0.95 0.045 150)"
                }
                stroke={island.isSeat ? "oklch(1 0 0)" : "oklch(0.66 0.1 205)"}
                strokeWidth={island.isSeat ? 1.5 : 1.25}
              />
              {island.isSeat ? (
                <path d={starPath(radius * 0.72)} fill="var(--accent)" />
              ) : null}
              {label ? (
                <text
                  x={label.dx}
                  y={label.dy}
                  textAnchor={label.anchor}
                  fontSize={islandLabelSize}
                  stroke="var(--background)"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                  className="pointer-events-none fill-foreground/75 font-cute font-semibold"
                >
                  {name}
                </text>
              ) : null}
            </g>
          );
        })}
      </g>
    );
  });

  const seaText = t("sea");
  // Letter-spacing widens the label well beyond the plain text estimate.
  const showSeaLabel =
    seaPoint !== null &&
    !placed.some((rect) =>
      overlaps(
        {
          ...textRect(seaPoint[0], seaPoint[1], seaText, seaLabelSize),
          x: seaPoint[0] - seaText.length * seaLabelSize * 0.5,
          width: seaText.length * seaLabelSize,
        },
        rect,
      ),
    );

  return (
    <g className="select-none" data-archipelagoes="">
      {seaPoint && showSeaLabel ? (
        <text
          x={seaPoint[0]}
          y={seaPoint[1]}
          textAnchor="middle"
          fontSize={seaLabelSize}
          stroke="oklch(1 0 0 / 0.85)"
          strokeWidth={4}
          strokeLinejoin="round"
          paintOrder="stroke"
          className="pointer-events-none fill-[oklch(0.55_0.1_215)] font-cute font-extrabold tracking-[0.3em]"
        >
          {seaText}
        </text>
      ) : null}
      {archipelagoMarks}
    </g>
  );
}
