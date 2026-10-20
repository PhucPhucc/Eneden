import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** A single hand-drawn leaf with its midrib, pointing up and right. */
export function TripLeaf({
  className,
  tone = "leaf",
}: {
  className?: string;
  tone?: "leaf" | "forest" | "sun";
}) {
  const fill = {
    leaf: "fill-trip-leaf",
    forest: "fill-trip-green",
    sun: "fill-trip-amber",
  }[tone];
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      <path
        className={fill}
        d="M3.5 20.5C3 12 8.5 4.5 20.5 3.5 21 12 15 19.5 3.5 20.5Z"
      />
      <path
        d="M4.5 19.5C9 15 13 10.5 17.5 6.5"
        fill="none"
        className="stroke-trip-cream/70"
        strokeWidth={1.2}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Two leaves on a stem, for corners and banner ends. */
export function TripSprig({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 32" className={className}>
      <path
        d="M4 30C12 24 20 16 34 6"
        fill="none"
        className="stroke-trip-green"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <path
        className="fill-trip-green"
        d="M14 22C10 15 12 8 20 4c2 7 0 14-6 18Z"
      />
      <path
        className="fill-trip-leaf"
        d="M20 18c5-5 12-6 18-2-5 5-12 6-18 2Z"
      />
    </svg>
  );
}

/** Three short ink strokes fanning out: a hand-drawn "look here" mark. */
export function TripSpark({
  className,
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 20"
      className={cn(flip && "-scale-x-100", className)}
    >
      <g
        className="stroke-trip-amber"
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
      >
        <path d="M21 10H12" />
        <path d="M19 3.5 13 7" />
        <path d="M19 16.5 13 13" />
      </g>
    </svg>
  );
}

/** The title on a warm paper banner, with sprigs and a highlighter stroke. */
export function TitleBanner({
  children,
  as: Heading = "h1",
  id,
  className,
}: {
  children: ReactNode;
  as?: "h1" | "h2";
  id?: string;
  /** Size of the lettering; the screen title by default. */
  className?: string;
}) {
  return (
    <div className="relative mt-1 px-8 pt-2.5 pb-3">
      <span
        aria-hidden
        className="absolute inset-0 -rotate-[1.5deg] rounded-[14px] bg-trip-banner shadow-trip-soft ring-1 ring-trip-earth/10"
      />
      <TripSprig className="absolute -top-3.5 -left-4 h-8 w-10 origin-bottom-right -rotate-12 motion-safe:animate-trip-sway" />
      <TripSprig className="absolute -right-4 -bottom-3.5 h-8 w-10 origin-top-left rotate-[168deg] motion-safe:animate-trip-sway" />
      <svg
        aria-hidden
        viewBox="0 0 200 12"
        preserveAspectRatio="none"
        className="absolute inset-x-7 bottom-3 h-3 w-[calc(100%-3.5rem)]"
      >
        <path
          d="M4 8C50 3 110 2 196 5"
          fill="none"
          className="stroke-trip-sun"
          strokeWidth={7}
          strokeLinecap="round"
        />
      </svg>
      <Heading
        id={id}
        className={cn(
          "relative font-trip-display leading-none font-extrabold tracking-[-0.01em] text-balance text-trip-earth",
          className ?? "text-[clamp(2rem,9vw,3rem)]",
        )}
      >
        {children}
      </Heading>
    </div>
  );
}
