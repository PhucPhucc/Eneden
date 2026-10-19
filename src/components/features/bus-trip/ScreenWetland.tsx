import { cn } from "@/lib/utils";

const FROND_ANGLES = [-160, -125, -90, -55, -20, 15, 200];

/** Coconut palm with its crown at 0,0 and its foot at 0,140. */
function PalmDefs() {
  return (
    <>
      <g id="trip-wetland-palm">
        <path
          d="M0 0 C-6 40 -4 90 6 140"
          className="stroke-trip-earth"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M-2 30 l6 2 M-3 55 l6 2 M-2 80 l6 2 M1 105 l6 2"
          className="stroke-trip-cream/40"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <g className="origin-center [transform-box:fill-box] motion-safe:animate-trip-sway">
          {FROND_ANGLES.map((angle, index) => (
            <path
              key={angle}
              d="M0 0 C18 -16 46 -16 64 4 C44 -4 20 -2 0 0Z"
              transform={`rotate(${angle})`}
              className={index % 2 ? "fill-trip-leaf" : "fill-trip-forest"}
            />
          ))}
          <circle cx={-4} cy={6} r={5} className="fill-trip-earth" />
          <circle cx={5} cy={7} r={5} className="fill-trip-earth/80" />
        </g>
      </g>
      {/* Flat silhouette for the far tree line, tinted by `color`. */}
      <g id="trip-wetland-palm-far" fill="currentColor">
        <path
          d="M0 0 C-6 40 -4 90 6 140"
          stroke="currentColor"
          strokeWidth={8}
          fill="none"
        />
        {FROND_ANGLES.map((angle) => (
          <path
            key={angle}
            d="M0 0 C18 -16 46 -16 64 4 C44 -4 20 -2 0 0Z"
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
    </>
  );
}

/** Lotus flower, bud, standing leaf and lily pad, each rooted at 0,0. */
function LotusDefs() {
  return (
    <>
      <g id="trip-wetland-lotus">
        <path
          d="M0 0 C-12 -10 -10 -30 0 -40 C10 -30 12 -10 0 0Z"
          className="fill-trip-lotus"
        />
        <path
          d="M0 0 C-22 -4 -26 -20 -18 -30 C-10 -22 -4 -14 0 0Z M0 0 C22 -4 26 -20 18 -30 C10 -22 4 -14 0 0Z"
          className="fill-[color-mix(in_oklab,var(--color-trip-lotus)_80%,var(--color-trip-berry))]"
        />
        <path
          d="M0 0 C-12 -6 -14 -20 -8 -28 C-4 -18 0 -10 0 0Z M0 0 C12 -6 14 -20 8 -28 C4 -18 0 -10 0 0Z"
          className="fill-[color-mix(in_oklab,var(--color-trip-lotus)_45%,var(--color-trip-card))]"
        />
      </g>
      <g id="trip-wetland-bud">
        <path d="M0 0 V44" className="stroke-trip-forest/70" strokeWidth={2} />
        <path
          d="M0 0 C-8 -6 -8 -18 0 -26 C8 -18 8 -6 0 0Z"
          className="fill-trip-lotus"
        />
      </g>
      <g id="trip-wetland-leaf">
        <path
          d="M0 0 V70"
          className="stroke-trip-forest/70"
          strokeWidth={2.4}
        />
        <path
          d="M-30 0 C-28 -14 28 -14 30 0 C16 7 -16 7 -30 0Z"
          className="fill-trip-leaf"
        />
        <path
          d="M-22 -2 C-8 -8 8 -8 22 -2"
          className="stroke-trip-mint/50"
          strokeWidth={1.5}
          fill="none"
        />
      </g>
      <g id="trip-wetland-pad">
        <path d="M0 0 L28 -4 A28 10 0 1 1 24 6Z" className="fill-trip-leaf" />
        <path
          d="M-16 -2 A18 6 0 0 1 14 -6"
          className="stroke-trip-mint/40"
          strokeWidth={1.5}
          fill="none"
        />
      </g>
    </>
  );
}

/**
 * Golden-hour Mekong wetland under the tickets, painted back to front: sky,
 * clouds and birds, two hazy tree lines, rice paddies, coconut palms and a
 * lotus river. Each depth is its own `data-depth` group so a parallax can
 * translate them later; for now only clouds, birds, fronds, reeds and
 * ripples move, and all of it stops under reduced motion.
 */
export function ScreenWetland({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMax slice"
      className={cn("pointer-events-none", className)}
    >
      <defs>
        <linearGradient id="trip-wetland-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.3" className="[stop-color:var(--color-trip-card)]" />
          <stop
            offset="0.62"
            className="[stop-color:color-mix(in_oklab,var(--color-trip-sun)_45%,var(--color-trip-cream))]"
          />
        </linearGradient>
        <radialGradient id="trip-wetland-glow">
          <stop
            offset="0"
            className="[stop-color:var(--color-trip-sun)] [stop-opacity:0.8]"
          />
          <stop
            offset="1"
            className="[stop-color:var(--color-trip-sun)] [stop-opacity:0]"
          />
        </radialGradient>
        <linearGradient id="trip-wetland-water" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0"
            className="[stop-color:color-mix(in_oklab,var(--color-trip-river)_75%,var(--color-trip-sun))]"
          />
          <stop
            offset="0.35"
            className="[stop-color:var(--color-trip-river)]"
          />
          <stop
            offset="1"
            className="[stop-color:color-mix(in_oklab,var(--color-trip-river)_65%,var(--color-trip-leaf))]"
          />
        </linearGradient>
        <pattern
          id="trip-wetland-rice"
          width="12"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M3 10 l-1 -6 M6 10 v-7 M9 10 l1 -6"
            className="stroke-trip-leaf/25"
            strokeWidth={1}
            strokeLinecap="round"
          />
        </pattern>
        <PalmDefs />
        <LotusDefs />
      </defs>

      {/* Sky and the low sun. */}
      <g data-depth="0">
        <rect width="800" height="600" fill="url(#trip-wetland-sky)" />
        <circle cx="520" cy="330" r="190" fill="url(#trip-wetland-glow)" />
        <circle cx="520" cy="330" r="42" className="fill-trip-sun" />
      </g>

      {/* Clouds drift on the wind; birds cross at their own pace. */}
      <g data-depth="0.1" className="motion-safe:animate-trip-drift-far">
        <path
          d="M100 170 a26 26 0 0 1 44 -20 a34 34 0 0 1 64 6 a22 22 0 0 1 30 34 H108 a16 16 0 0 1 -8 -20Z"
          className="fill-trip-card"
        />
        <path
          d="M108 190 H238 a12 5 0 0 1 -12 5 H120 a12 5 0 0 1 -12 -5Z"
          className="fill-trip-sand"
        />
        <path
          d="M580 114 a20 20 0 0 1 34 -14 a26 26 0 0 1 48 6 a16 16 0 0 1 20 26 H586 a12 12 0 0 1 -6 -18Z"
          className="fill-trip-card/90"
        />
        <path
          d="M300 262 a14 14 0 0 1 26 -8 a20 20 0 0 1 36 4 a12 12 0 0 1 12 18 H306 a10 10 0 0 1 -6 -14Z"
          className="fill-trip-card/70"
        />
      </g>
      <g
        data-depth="0.15"
        className="stroke-trip-earth/50 motion-safe:animate-trip-drift-near"
        strokeWidth={2.2}
        fill="none"
        strokeLinecap="round"
      >
        <path d="M400 206 q7 -7 13 0 q6 -7 13 0" />
        <path d="M428 188 q6 -6 11 0 q5 -6 11 0" />
        <path d="M456 174 q5 -5 9 0 q4 -5 9 0" />
        <path d="M380 222 q5 -5 9 0 q4 -5 9 0" />
      </g>

      {/* Far tree line in the haze, a few palms breaking it. */}
      <g data-depth="0.25">
        <g className="text-trip-forest/25">
          <use
            href="#trip-wetland-palm-far"
            transform="translate(230 296) scale(0.32)"
          />
          <use
            href="#trip-wetland-palm-far"
            transform="translate(252 306) scale(0.24)"
          />
          <use
            href="#trip-wetland-palm-far"
            transform="translate(612 300) scale(0.28)"
          />
        </g>
        <path
          d="M-20 336 C10 316 40 318 62 328 C82 306 120 308 140 324 C162 312 186 314 204 326 C230 304 268 306 288 324 C312 314 336 316 354 328 C380 310 414 310 434 326 C460 314 486 316 504 328 C530 306 570 308 590 326 C616 314 640 316 660 328 C686 308 722 310 742 326 C766 316 792 318 820 324 V400 H-20Z"
          className="fill-trip-forest/20"
        />
      </g>
      <path
        data-depth="0.35"
        d="M-20 358 C14 342 46 344 70 352 C96 334 134 336 156 350 C180 340 204 342 224 354 C252 336 292 338 314 352 C338 342 362 344 382 356 C410 340 444 342 466 354 C490 344 516 346 536 356 C564 338 600 340 624 352 C648 342 674 344 694 356 C722 338 760 340 784 352 C800 346 812 346 820 348 V400 H-20Z"
        className="fill-trip-forest/40"
      />

      {/* Rice paddies, green to ripening gold, split by dykes. */}
      <g data-depth="0.5">
        <path
          d="M-20 372 C160 364 400 370 820 366 V440 H-20Z"
          className="fill-trip-mint"
        />
        <path
          d="M-20 390 C220 382 500 390 820 384 V450 H-20Z"
          className="fill-[color-mix(in_oklab,var(--color-trip-leaf)_30%,var(--color-trip-mint))]"
        />
        <path
          d="M-20 410 C240 402 540 410 820 404 V460 H-20Z"
          className="fill-[color-mix(in_oklab,var(--color-trip-sun)_45%,var(--color-trip-mint))]"
        />
        <path
          d="M-20 372 C160 364 400 370 820 366 V460 H-20Z"
          fill="url(#trip-wetland-rice)"
        />
        <g className="stroke-trip-earth/15" strokeWidth={2} fill="none">
          <path d="M-20 390 C220 382 500 390 820 384" />
          <path d="M-20 410 C240 402 540 410 820 404" />
        </g>
      </g>

      {/* Coconut palms on both banks, clear of the middle. */}
      <g data-depth="0.65">
        <use
          href="#trip-wetland-palm"
          transform="translate(70 340) scale(-0.72 0.72)"
        />
        <use href="#trip-wetland-palm" transform="translate(110 300)" />
        <use
          href="#trip-wetland-palm"
          transform="translate(165 345) scale(0.66)"
        />
        <use
          href="#trip-wetland-palm"
          transform="translate(650 345) scale(-0.64 0.64)"
        />
        <use
          href="#trip-wetland-palm"
          transform="translate(700 290) scale(1.05)"
        />
        <use
          href="#trip-wetland-palm"
          transform="translate(745 335) scale(0.74)"
        />
      </g>

      {/* The river: the sun's reflection, ripples and the lotus pond. */}
      <g data-depth="0.8">
        <path
          d="M-20 444 C140 436 300 452 460 444 C600 436 700 444 820 440 V600 H-20Z"
          fill="url(#trip-wetland-water)"
        />
        <path
          d="M-20 444 C140 436 300 452 460 444 C600 436 700 444 820 440"
          className="stroke-trip-leaf/60"
          strokeWidth={3}
          fill="none"
        />
        <g className="stroke-trip-sun/80" strokeWidth={4} strokeLinecap="round">
          <path d="M488 458 h64" />
          <path d="M496 470 h48" />
          <path d="M502 484 h36" />
          <path d="M508 500 h24" />
        </g>
        <g
          className="stroke-trip-card/70 motion-safe:animate-trip-drift-near"
          strokeWidth={2.4}
          fill="none"
          strokeLinecap="round"
        >
          <path d="M230 486 h60 M306 486 h24" />
          <path d="M380 524 h70 M466 524 h20" />
          <path d="M200 556 h46" />
          <path d="M470 576 h54" />
        </g>
      </g>

      <g data-depth="1">
        <use href="#trip-wetland-leaf" transform="translate(56 506)" />
        <use
          href="#trip-wetland-leaf"
          transform="translate(756 492) scale(0.9)"
        />
        <use href="#trip-wetland-bud" transform="translate(150 516)" />
        <use
          href="#trip-wetland-bud"
          transform="translate(676 506) scale(0.9)"
        />
        <use href="#trip-wetland-pad" transform="translate(70 542)" />
        <use
          href="#trip-wetland-pad"
          transform="translate(140 578) scale(0.8)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(330 590) scale(0.7)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(268 548) scale(0.6)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(420 566) scale(0.75)"
        />
        <use
          href="#trip-wetland-bud"
          transform="translate(436 556) scale(0.7)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(560 562) scale(0.9)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(700 534) scale(1.1)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(752 586) scale(0.8)"
        />
        <use
          href="#trip-wetland-lotus"
          transform="translate(96 540) scale(1.1)"
        />
        <use
          href="#trip-wetland-lotus"
          transform="translate(722 532) scale(1.2)"
        />
        <use
          href="#trip-wetland-lotus"
          transform="translate(584 560) scale(0.8)"
        />
        {/* Reeds in both corners, each clump swaying from its root. */}
        {[
          "M8 600 C10 570 6 550 -2 530 M20 600 C22 566 30 544 40 526 M32 600 C30 580 24 562 18 552",
          "M790 600 C786 572 792 552 804 536 M776 600 C774 574 766 554 754 540",
        ].map((d) => (
          <path
            key={d}
            d={d}
            className="origin-bottom stroke-trip-forest [transform-box:fill-box] motion-safe:animate-trip-sway"
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </g>
    </svg>
  );
}
