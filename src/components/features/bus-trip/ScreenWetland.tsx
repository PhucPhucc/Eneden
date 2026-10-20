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

/** Fair-weather cloud with a sun-warmed underside, drawn around 0,0. */
function CloudDefs() {
  return (
    <g id="trip-wetland-cloud">
      <path
        d="M0 0 a26 26 0 0 1 44 -20 a34 34 0 0 1 64 6 a22 22 0 0 1 30 34 H8 a16 16 0 0 1 -8 -20Z"
        className="fill-trip-card"
      />
      <path
        d="M8 20 H130 a12 5 0 0 1 -12 5 H20 a12 5 0 0 1 -12 -5Z"
        className="fill-[color-mix(in_oklab,var(--color-trip-sun)_35%,var(--color-trip-sand))]"
      />
    </g>
  );
}

/** Coconut palm standing at `x`, crown at `y`, mirrored into the river. */
const PALMS = [
  { x: 120, y: 520, scale: -0.7, reflect: false },
  { x: 172, y: 470, scale: 1, reflect: true },
  { x: 240, y: 496, scale: 0.62, reflect: false },
  { x: 556, y: 500, scale: -0.6, reflect: false },
  { x: 604, y: 452, scale: -0.98, reflect: true },
  { x: 660, y: 490, scale: 0.75, reflect: true },
];

/**
 * Golden-hour Mekong wetland under the tickets, painted back to front: sky,
 * sun rays, clouds and birds, two hazy tree lines, rice paddies, a river
 * winding out of the sunset, coconut palms on its banks and a lotus pond.
 *
 * Tickets fill the card from the top, so the scene is anchored to the bottom
 * (`xMidYMax slice`) and the 800×800 canvas keeps everything that matters in
 * the band x 110–690, which stays visible from a portrait phone card to a
 * 1440p TV. Each depth is its own `data-depth` group so a parallax can
 * translate them later; for now only clouds, birds, fronds, reeds and
 * ripples move, and all of it stops under reduced motion.
 */
export function ScreenWetland({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 800 800"
      preserveAspectRatio="xMidYMax slice"
      className={cn("pointer-events-none", className)}
    >
      <defs>
        <linearGradient id="trip-wetland-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.36" className="[stop-color:var(--color-trip-card)]" />
          <stop
            offset="0.62"
            className="[stop-color:color-mix(in_oklab,var(--color-trip-sun)_50%,var(--color-trip-cream))]"
          />
        </linearGradient>
        <radialGradient id="trip-wetland-glow">
          <stop
            offset="0"
            className="[stop-color:var(--color-trip-sun)] [stop-opacity:0.85]"
          />
          <stop
            offset="1"
            className="[stop-color:var(--color-trip-sun)] [stop-opacity:0]"
          />
        </radialGradient>
        <linearGradient id="trip-wetland-mist" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0"
            className="[stop-color:var(--color-trip-cream)] [stop-opacity:0]"
          />
          <stop
            offset="0.5"
            className="[stop-color:var(--color-trip-cream)] [stop-opacity:0.7]"
          />
          <stop
            offset="1"
            className="[stop-color:var(--color-trip-cream)] [stop-opacity:0]"
          />
        </linearGradient>
        <linearGradient id="trip-wetland-water" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0"
            className="[stop-color:color-mix(in_oklab,var(--color-trip-river)_55%,var(--color-trip-sun))]"
          />
          <stop offset="0.3" className="[stop-color:var(--color-trip-river)]" />
          <stop
            offset="1"
            className="[stop-color:color-mix(in_oklab,var(--color-trip-river)_70%,var(--color-trip-leaf))]"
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
        <CloudDefs />
        <PalmDefs />
        <LotusDefs />
      </defs>

      {/* Sky and the sun setting into the river mouth, with soft rays. */}
      <g data-depth="0">
        <rect width="800" height="800" fill="url(#trip-wetland-sky)" />
        <path
          d="M445 470 L150 120 L230 110Z M445 470 L360 80 L430 78Z M445 470 L560 82 L630 92Z M445 470 L740 140 L790 190Z"
          className="fill-trip-sun/15"
        />
        <circle cx="445" cy="470" r="240" fill="url(#trip-wetland-glow)" />
        <circle cx="445" cy="470" r="40" className="fill-trip-sun" />
      </g>

      {/* Clouds drift on the wind; birds cross at their own pace. */}
      <g data-depth="0.1" className="motion-safe:animate-trip-drift-far">
        <use href="#trip-wetland-cloud" transform="translate(140 330)" />
        <use
          href="#trip-wetland-cloud"
          transform="translate(560 300) scale(0.75)"
          opacity={0.9}
        />
        <use
          href="#trip-wetland-cloud"
          transform="translate(330 404) scale(0.5)"
          opacity={0.75}
        />
      </g>
      <g
        data-depth="0.15"
        className="stroke-trip-earth/45 motion-safe:animate-trip-drift-near"
        strokeWidth={2.2}
        fill="none"
        strokeLinecap="round"
      >
        <path d="M486 392 q7 -7 13 0 q6 -7 13 0" />
        <path d="M512 376 q6 -6 11 0 q5 -6 11 0" />
        <path d="M538 364 q5 -5 9 0 q4 -5 9 0" />
        <path d="M468 408 q5 -5 9 0 q4 -5 9 0" />
        <path d="M268 420 q4 -4 7 0 q3 -4 7 0" />
      </g>

      {/* Far tree line in the haze, a few palms breaking it, then mist. */}
      <g data-depth="0.25">
        <g className="text-trip-forest/25">
          <use
            href="#trip-wetland-palm-far"
            transform="translate(250 436) scale(0.32)"
          />
          <use
            href="#trip-wetland-palm-far"
            transform="translate(272 446) scale(0.24)"
          />
          <use
            href="#trip-wetland-palm-far"
            transform="translate(612 440) scale(0.28)"
          />
        </g>
        <path
          d="M-20 476 C10 456 40 458 62 468 C82 446 120 448 140 464 C162 452 186 454 204 466 C230 444 268 446 288 464 C312 454 336 456 354 468 C380 450 414 450 434 466 C460 454 486 456 504 468 C530 446 570 448 590 466 C616 454 640 456 660 468 C686 448 722 450 742 466 C766 456 792 458 820 464 V540 H-20Z"
          className="fill-trip-forest/20"
        />
        <rect y="462" width="800" height="40" fill="url(#trip-wetland-mist)" />
      </g>
      <path
        data-depth="0.35"
        d="M-20 498 C14 482 46 484 70 492 C96 474 134 476 156 490 C180 480 204 482 224 494 C252 476 292 478 314 492 C338 482 362 484 382 496 C410 484 430 486 450 494 C470 486 500 486 536 496 C564 478 600 480 624 492 C648 482 674 484 694 496 C722 478 760 480 784 492 C800 486 812 486 820 488 V540 H-20Z"
        className="fill-trip-forest/40"
      />

      {/* Rice paddies, fresh green to ripening gold, dykes running to the sun. */}
      <g data-depth="0.5">
        <path d="M-20 504 H820 V700 H-20Z" className="fill-trip-mint" />
        <path
          d="M-20 524 C220 518 560 522 820 518 V700 H-20Z"
          className="fill-[color-mix(in_oklab,var(--color-trip-leaf)_30%,var(--color-trip-mint))]"
        />
        <path
          d="M-20 552 C240 544 560 550 820 544 V700 H-20Z"
          className="fill-[color-mix(in_oklab,var(--color-trip-sun)_45%,var(--color-trip-mint))]"
        />
        <path
          d="M-20 596 C240 588 560 594 820 588 V700 H-20Z"
          className="fill-[color-mix(in_oklab,var(--color-trip-leaf)_40%,var(--color-trip-mint))]"
        />
        <path d="M-20 504 H820 V700 H-20Z" fill="url(#trip-wetland-rice)" />
        <g className="stroke-trip-earth/15" strokeWidth={2} fill="none">
          <path d="M-20 524 C220 518 560 522 820 518" />
          <path d="M-20 552 C240 544 560 550 820 544" />
          <path d="M-20 596 C240 588 560 594 820 588" />
          <path d="M445 506 L-20 600 M445 506 L60 700 M445 506 L800 610 M445 506 L700 700" />
        </g>
      </g>

      {/* The river winds out of the sunset and opens into the pond. */}
      <g data-depth="0.6">
        <path
          d="M420 506 C380 530 300 540 260 570 C200 610 80 630 -20 650 V820 H820 V620 C720 610 600 600 520 570 C470 548 500 524 470 506Z"
          fill="url(#trip-wetland-water)"
        />
        <path
          d="M420 506 C380 530 300 540 260 570 C200 610 80 630 -20 650 M470 506 C500 524 470 548 520 570 C600 600 720 610 820 620"
          className="stroke-trip-leaf/60"
          strokeWidth={3}
          fill="none"
        />
        <g className="stroke-trip-sun/80" strokeWidth={4} strokeLinecap="round">
          <path d="M435 516 h20" />
          <path d="M430 530 h30" />
          <path d="M423 548 h44" />
          <path d="M415 572 h60" />
          <path d="M410 600 h70" />
          <path d="M420 632 h50" className="stroke-trip-sun/50" />
          <path d="M430 666 h30" className="stroke-trip-sun/30" />
        </g>
        {/* Palms on the banks, upside down and faint in the water. */}
        <g opacity={0.14}>
          {PALMS.filter((palm) => palm.reflect).map(({ x, y, scale }) => (
            <use
              key={x}
              href="#trip-wetland-palm"
              transform={`translate(${x} ${y + 280 * Math.abs(scale)}) scale(${scale} ${-Math.abs(scale)})`}
            />
          ))}
        </g>
        <g
          className="stroke-trip-card/70 motion-safe:animate-trip-drift-near"
          strokeWidth={2.4}
          fill="none"
          strokeLinecap="round"
        >
          <path d="M330 660 h40 M380 660 h16" />
          <path d="M500 690 h56 M566 690 h18" />
          <path d="M250 716 h50" />
          <path d="M380 744 h70 M466 744 h20" />
          <path d="M520 774 h46" />
        </g>
      </g>

      {/* Coconut palms on both banks, clear of the river mouth. */}
      <g data-depth="0.65">
        {PALMS.map(({ x, y, scale }) => (
          <use
            key={x}
            href="#trip-wetland-palm"
            transform={`translate(${x} ${y}) scale(${scale} ${Math.abs(scale)})`}
          />
        ))}
      </g>

      {/* Lotus pond in the front corners, the middle left calm. */}
      <g data-depth="1">
        <use href="#trip-wetland-leaf" transform="translate(132 706)" />
        <use
          href="#trip-wetland-leaf"
          transform="translate(676 694) scale(0.9)"
        />
        <use href="#trip-wetland-bud" transform="translate(212 716)" />
        <use
          href="#trip-wetland-bud"
          transform="translate(610 706) scale(0.9)"
        />
        <use href="#trip-wetland-pad" transform="translate(140 744)" />
        <use
          href="#trip-wetland-pad"
          transform="translate(204 778) scale(0.8)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(270 752) scale(0.55)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(352 790) scale(0.7)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(330 690) scale(0.45)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(470 772) scale(0.75)"
        />
        <use
          href="#trip-wetland-bud"
          transform="translate(486 762) scale(0.7)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(548 724) scale(0.6)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(590 770) scale(0.9)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(650 738) scale(1.1)"
        />
        <use
          href="#trip-wetland-pad"
          transform="translate(700 784) scale(0.8)"
        />
        <use
          href="#trip-wetland-lotus"
          transform="translate(166 742) scale(1.1)"
        />
        <use
          href="#trip-wetland-lotus"
          transform="translate(250 760) scale(0.7)"
        />
        <use
          href="#trip-wetland-lotus"
          transform="translate(662 734) scale(1.2)"
        />
        <use
          href="#trip-wetland-lotus"
          transform="translate(600 764) scale(0.8)"
        />
        {/* Reeds in both corners, each clump swaying from its root. */}
        {[
          "M8 800 C10 770 6 750 -2 730 M20 800 C22 766 30 744 40 726 M32 800 C30 780 24 762 18 752",
          "M108 800 C106 776 100 760 92 748 M120 800 C122 772 128 754 138 740",
          "M790 800 C786 772 792 752 804 736 M776 800 C774 774 766 754 754 740",
          "M694 800 C696 776 702 760 712 748 M682 800 C680 778 674 764 664 754",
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
