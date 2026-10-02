"use client";

/** Drift distance and pace are set per cloud via CSS variables and duration overrides. */
const CLOUDS = [
  "top-[9%] left-[38%] w-28 opacity-70 [--cloud-drift:46px]",
  "top-[22%] right-[8%] w-36 opacity-70 [--cloud-drift:-54px] [animation-duration:32s]",
  "bottom-[16%] left-[30%] w-24 opacity-60 [--cloud-drift:38px] [animation-duration:22s]",
  "top-[48%] right-[26%] w-20 opacity-50 [--cloud-drift:-30px] [animation-duration:28s]",
];

function Cloud() {
  return (
    <svg viewBox="0 0 120 56" aria-hidden className="h-auto w-full">
      <path
        d="M24 48c-11 0-20-7-20-16s8-15 18-15c3-9 12-15 23-15 12 0 22 7 25 17 2-1 5-2 8-2 11 0 20 8 20 17 0 8-7 14-16 14Z"
        className="fill-white"
      />
      <path
        d="M30 44h62"
        className="stroke-sky-200"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Screen-space sea texture behind the map; it never re-renders with the map. */
export function MapSeaBackdrop() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full opacity-40"
    >
      <defs>
        <pattern
          id="map-sea-waves"
          width="168"
          height="104"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M8 16q6-6 12 0t12 0"
            className="fill-none stroke-white"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <path
            d="M96 70q6-6 12 0t12 0"
            className="fill-none stroke-white"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#map-sea-waves)" />
    </svg>
  );
}

/**
 * Soft clouds drifting over the sea behind the map. A CSS `translate` animation
 * runs on the compositor, so the heavy map SVG above never has to repaint.
 */
export function MapClouds() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {CLOUDS.map((cloud) => (
        <div
          key={cloud}
          className={`absolute will-change-transform motion-safe:animate-cloud-drift ${cloud}`}
        >
          <Cloud />
        </div>
      ))}
    </div>
  );
}
