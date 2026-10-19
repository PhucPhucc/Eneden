import { cn } from "@/lib/utils";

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

function House({
  x,
  y,
  w,
  roof,
}: {
  x: number;
  y: number;
  w: number;
  roof: string;
}) {
  const h = w * 0.7;
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill="#f7e9cc" />
      <rect
        x={x + w * 0.4}
        y={y - h * 0.55}
        width={w * 0.22}
        height={h * 0.55}
        fill="#b98a5c"
      />
      <path
        d={`M${x - 2.5} ${y - h} L${x + w / 2} ${y - h - w * 0.5} L${x + w + 2.5} ${y - h}Z`}
        fill={roof}
      />
    </g>
  );
}

function Palm({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M0 0C1 -8 3 -16 2 -24"
        fill="none"
        stroke="#8a6a46"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <g fill="#5f9a58">
        <path d="M2 -24c-5-3-10-2-13 2 5-1 9 0 13-2Z" />
        <path d="M2 -24c5-3 10-2 13 2-5-1-9 0-13-2Z" />
        <path d="M2 -24c-2-5-6-7-10-7 3 2 6 4 10 7Z" />
        <path d="M2 -24c2-5 6-7 10-7-3 2-6 4-10 7Z" />
      </g>
    </g>
  );
}

/**
 * The Eneden bus station at the foot of the draw screen: hills, a village,
 * the road home, the stop sign and a bench, drawn as layered flat SVG.
 * Decoration only; it sits in the flow so it can never cover the tickets.
 */
export function BusStationScenery({
  stopLabel,
  className,
}: {
  /** Text painted on the stop sign. */
  stopLabel: string;
  className?: string;
}) {
  return (
    <div aria-hidden className={cn("pointer-events-none relative", className)}>
      <svg
        viewBox="0 0 420 200"
        preserveAspectRatio="xMidYMax slice"
        // Bleeds up behind the hint: the top of the sky is transparent.
        className="absolute inset-x-0 bottom-0 h-[calc(100%+2.5rem)] w-full"
      >
        <defs>
          <linearGradient id="trip-scene-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff8e9" stopOpacity={0} />
            <stop offset="0.6" stopColor="#ffe8b4" stopOpacity={0.9} />
          </linearGradient>
          <radialGradient id="trip-scene-sun">
            <stop offset="0" stopColor="#ffd36a" stopOpacity={0.55} />
            <stop offset="1" stopColor="#ffd36a" stopOpacity={0} />
          </radialGradient>
        </defs>

        <rect width="420" height="200" fill="url(#trip-scene-sky)" />
        <circle cx="318" cy="70" r="58" fill="url(#trip-scene-sun)" />
        <circle cx="318" cy="70" r="19" fill="#ffd36a" />

        <g
          className="motion-safe:animate-trip-drift-far"
          fill="#fffcf5"
          opacity={0.92}
        >
          <ellipse cx="88" cy="50" rx="27" ry="8" />
          <ellipse cx="78" cy="44" rx="12" ry="9" />
          <ellipse cx="96" cy="42" rx="14" ry="11" />
        </g>
        <g
          className="motion-safe:animate-trip-drift-near"
          fill="#fffcf5"
          opacity={0.8}
        >
          <ellipse cx="236" cy="36" rx="18" ry="5.5" />
          <ellipse cx="242" cy="31" rx="9" ry="7" />
        </g>

        {/* Far hills and the village on them */}
        <path
          d="M0 118C40 96 90 92 140 104c50 12 80-12 130-14 50-2 100 14 150 8V200H0Z"
          fill="#d3e3b8"
        />
        <House x={112} y={107} w={13} roof="#c9462e" />
        <House x={131} y={109} w={10} roof="#a9553a" />
        <House x={292} y={101} w={11} roof="#c9462e" />
        <Palm x={100} y={108} s={0.8} />
        <Palm x={152} y={112} s={0.65} />

        {/* Mid hills */}
        <path
          d="M0 140c50-22 110-24 160-12 50 12 100-8 160-10 40-1 75 8 100 4V200H0Z"
          fill="#a9cb8f"
        />
        <Palm x={352} y={124} />
        <Palm x={368} y={127} s={0.8} />

        {/* Near ground */}
        <path
          d="M0 158c80-12 160-8 220-6 80 3 140-6 200-2V200H0Z"
          fill="#8dbe76"
        />

        {/* The road home, curving to the horizon */}
        <path
          d="M70 200C100 178 150 162 180 148c16-8 26-16 32-23l6 1c-4 8-12 17-24 26-24 18-34 34-39 48Z"
          fill="#ecd8ae"
          stroke="#d4bb8a"
          strokeWidth={1.2}
        />
        <path
          d="M112 200c23-20 58-37 84-50 10-7 16-16 19-24.5"
          fill="none"
          stroke="#fff8e9"
          strokeWidth={2}
          strokeDasharray="6 7"
          strokeLinecap="round"
        />

        {/* Bench */}
        <g fill="#8b5a33">
          <rect x="228" y="150" width="2.5" height="11" />
          <rect x="252" y="150" width="2.5" height="11" />
          <rect
            x="224"
            y="149"
            width="35"
            height="3.5"
            rx="1.5"
            fill="#a0703f"
          />
          <rect x="222" y="159" width="39" height="4" rx="1.5" fill="#a0703f" />
          <rect x="226" y="163" width="3" height="8" />
          <rect x="254" y="163" width="3" height="8" />
        </g>

        {/* Bus stop sign */}
        <rect x="318" y="124" width="4" height="50" fill="#6e4527" />
        <rect
          x="262"
          y="104"
          width="116"
          height="23"
          rx="4"
          fill="#9a6a3e"
          stroke="#5e3b22"
          strokeWidth={1.5}
        />
        <path
          d="M268 109.5h104"
          stroke="#b98656"
          strokeWidth={0.8}
          strokeLinecap="round"
        />
        <text
          x="320"
          y="116.5"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#fff8e9"
          fontSize="8.5"
          fontWeight={800}
          letterSpacing="0.7"
          className="font-trip uppercase"
        >
          {stopLabel}
        </text>

        {/* Foreground plants, swaying a little */}
        <g className="origin-bottom [transform-box:fill-box] motion-safe:animate-trip-sway">
          <path
            d="M26 200C10 184-4 172-10 152c20 4 32 20 36 48Z"
            fill="#4e8f4b"
          />
          <path
            d="M30 200C18 172 22 142 44 120c6 22 2 52-14 80Z"
            fill="#3e8048"
          />
          <path
            d="M34 200c6-28 26-46 58-50-12 24-32 42-58 50Z"
            fill="#2f7041"
          />
          <g
            fill="none"
            stroke="#c4dcae"
            strokeOpacity={0.55}
            strokeWidth={1}
            strokeLinecap="round"
          >
            <path d="M31 196c0-24 4-50 12-72" />
            <path d="M36 196c12-18 30-34 52-44" />
          </g>
        </g>
        <g fill="#4e8f4b">
          <ellipse cx="14" cy="196" rx="30" ry="12" />
          <ellipse cx="62" cy="198" rx="22" ry="9" fill="#2f7041" />
          <ellipse cx="292" cy="176" rx="16" ry="7" />
          <ellipse cx="402" cy="190" rx="34" ry="16" fill="#2f7041" />
          <ellipse cx="372" cy="196" rx="20" ry="9" />
        </g>
        <g className="origin-bottom [transform-box:fill-box] motion-safe:animate-trip-sway">
          <path d="M408 196c-4-22 0-40 14-54 2 20-4 38-14 54Z" fill="#3e8048" />
          <path
            d="M398 196c-14-14-24-30-24-48 14 10 22 26 24 48Z"
            fill="#4e8f4b"
          />
        </g>
        <Flower x={20} y={186} />
        <Flower x={48} y={192} r={1.5} />
        <Flower x={70} y={190} />
        <Flower x={284} y={172} r={1.4} />
        <Flower x={298} y={174} r={1.6} />
        <Flower x={380} y={186} />
        <Flower x={396} y={180} r={1.5} />
        <Flower x={412} y={188} r={1.4} />

        {/* Two leaves on the breeze */}
        <g className="motion-safe:animate-trip-drift-near">
          <path d="M196 82c4-6 10-7 15-5-4 6-10 7-15 5Z" fill="#5f9a58" />
          <path
            d="M150 64c3-5 8-6 12-4-3 5-8 6-12 4Z"
            fill="#eba83b"
            opacity={0.8}
          />
        </g>
      </svg>
    </div>
  );
}
