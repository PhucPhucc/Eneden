"use client";

import type { KeyboardEvent } from "react";

import { cn } from "@/lib/utils";

export type MapNodeTone =
  "current" | "reachable" | "visited" | "goal" | "idle" | "alert";

export interface MapNode {
  id: string;
  x: number;
  y: number;
  label: string;
  ariaLabel: string;
  tone: MapNodeTone;
  /** Short text drawn inside the marker, e.g. an otter count. */
  badge?: string;
}

export interface MapLink {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  active: boolean;
}

const toneClass: Record<MapNodeTone, string> = {
  current: "fill-amber-300 stroke-emerald-950",
  reachable: "fill-white stroke-emerald-700",
  visited: "fill-emerald-200 stroke-emerald-700",
  goal: "fill-emerald-600 stroke-emerald-950",
  idle: "fill-white/70 stroke-emerald-900/40",
  alert: "fill-red-200 stroke-red-700",
};

/** Accessible SVG map: every marker is a focusable button. */
export function StrategyMap({
  label,
  variant,
  nodes,
  links = [],
  selectedId,
  onSelect,
}: {
  label: string;
  variant: "wetland" | "forest";
  nodes: MapNode[];
  links?: MapLink[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  const keyDown = (event: KeyboardEvent, id: string) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(id);
    }
  };
  return (
    <svg
      viewBox="0 0 100 100"
      role="group"
      aria-label={label}
      className="mx-auto block aspect-square max-h-[620px] w-full select-none"
    >
      <defs>
        <linearGradient id={`land-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop
            offset="0"
            className={
              variant === "wetland"
                ? "[stop-color:#cfe9b8] dark:[stop-color:#1d3f2f]"
                : "[stop-color:#a9cf97] dark:[stop-color:#163626]"
            }
          />
          <stop
            offset="1"
            className={
              variant === "wetland"
                ? "[stop-color:#e8f3c9] dark:[stop-color:#123028]"
                : "[stop-color:#7fae74] dark:[stop-color:#0f2a1f]"
            }
          />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#land-${variant})`} />
      {variant === "wetland" ? (
        <g aria-hidden className="fill-none stroke-sky-500/45">
          <path
            d="M18 -2 C 30 20, 22 34, 40 48 S 62 70, 70 102"
            strokeWidth="5"
          />
          <path d="M40 48 C 55 52, 70 60, 102 64" strokeWidth="3" />
          <path d="M60 102 C 70 90, 88 86, 102 88" strokeWidth="6" />
        </g>
      ) : (
        <g aria-hidden className="fill-none stroke-sky-600/40">
          <path
            d="M0 30 H100 M0 62 H100 M34 0 V100 M68 0 V100"
            strokeWidth="1.6"
          />
          <path d="M-2 92 C 30 84, 60 98, 102 90" strokeWidth="4" />
        </g>
      )}
      {links.map((link) => (
        <line
          key={link.id}
          x1={link.from.x}
          y1={link.from.y}
          x2={link.to.x}
          y2={link.to.y}
          strokeDasharray={link.active ? undefined : "1.5 1.5"}
          strokeWidth={link.active ? 0.9 : 0.5}
          className={
            link.active
              ? "stroke-emerald-800 dark:stroke-amber-300"
              : "stroke-emerald-900/35 dark:stroke-white/30"
          }
        />
      ))}
      {nodes.map((node) => {
        const selected = node.id === selectedId;
        return (
          <g
            key={node.id}
            role="button"
            tabIndex={0}
            aria-label={node.ariaLabel}
            aria-pressed={selected}
            onClick={() => onSelect(node.id)}
            onKeyDown={(event) => keyDown(event, node.id)}
            className="group cursor-pointer outline-none"
          >
            <circle
              cx={node.x}
              cy={node.y}
              r={selected ? 5.2 : 4.2}
              className="fill-transparent stroke-amber-400 opacity-0 group-focus-visible:opacity-100"
              strokeWidth="1"
            />
            <circle
              cx={node.x}
              cy={node.y}
              r={selected ? 4 : 3.2}
              strokeWidth="0.6"
              className={cn(
                "transition-[r] motion-reduce:transition-none",
                toneClass[node.tone],
              )}
            />
            {node.badge && (
              <text
                x={node.x}
                y={node.y + 1}
                textAnchor="middle"
                className="pointer-events-none fill-emerald-950 text-[2.8px] font-bold"
              >
                {node.badge}
              </text>
            )}
            <text
              x={node.x}
              y={node.y + (node.y > 88 ? -5.5 : 7)}
              textAnchor="middle"
              className="pointer-events-none fill-emerald-950 stroke-[#f4fff4] text-[3px] font-semibold [paint-order:stroke] dark:fill-emerald-50 dark:stroke-[#102d2a]"
              strokeWidth="0.8"
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
