import Image from "@/components/ui/image";
import { cn } from "@/lib/utils";

/** Both layers share it, so the sign lands on the gate at every width. */
const VIEW_BOX = "0 0 420 200";
const FIT = "xMidYMax slice";

/** A five-petal wildflower; `fill` is the petals, the heart is amber. */
function Wildflower({
  x,
  y,
  r = 2,
  fill = "#fffdf6",
}: {
  x: number;
  y: number;
  r?: number;
  fill?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle
          key={angle}
          cx={Math.cos((angle * Math.PI) / 180) * r}
          cy={Math.sin((angle * Math.PI) / 180) * r}
          r={r}
          fill={fill}
        />
      ))}
      <circle r={r * 0.6} fill="#eba83b" />
    </g>
  );
}

/** A round-crowned tree: trunk plus three overlapping canopy blobs. */
function Tree({
  x,
  y,
  s = 1,
  tone = "#5f9a58",
  shade = "#4e8f4b",
}: {
  x: number;
  y: number;
  s?: number;
  tone?: string;
  shade?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-1.8" y="-14" width="3.6" height="14" fill="#8a6a46" />
      <circle cx="-7" cy="-20" r="10" fill={shade} />
      <circle cx="7" cy="-21" r="11" fill={shade} />
      <circle cx="0" cy="-30" r="12" fill={tone} />
    </g>
  );
}

/**
 * The wooden "VƯỜN AN TOÀN" board over the gate. `hanging` swaps the gate
 * posts for two ropes, for laying the sign over a CMS-supplied scene.
 */
function GardenSign({ label, hanging }: { label: string; hanging: boolean }) {
  return (
    <g>
      {hanging ? (
        <g stroke="#5e3b22" strokeWidth={1.4}>
          <path d="M156 -4V44" />
          <path d="M264 -4V44" />
        </g>
      ) : (
        <g fill="#7a4d2b" stroke="#5e3b22" strokeWidth={1.2}>
          <rect x="150" y="50" width="8" height="112" rx="2" />
          <rect x="262" y="50" width="8" height="112" rx="2" />
          <rect x="146" y="68" width="128" height="6" rx="2" fill="#9a6a3e" />
        </g>
      )}
      <rect
        x="134"
        y="36"
        width="152"
        height="28"
        rx="6"
        fill="#9a6a3e"
        stroke="#5e3b22"
        strokeWidth={1.6}
      />
      <path
        d="M141 42.5h138M141 58h138"
        stroke="#b98656"
        strokeWidth={0.8}
        strokeLinecap="round"
      />
      <text
        x="210"
        y="51"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#fff8e9"
        fontSize="12"
        fontWeight={800}
        letterSpacing="1.2"
        className="font-trip uppercase"
      >
        {label}
      </text>
      {/* A vine curling over the board's corners. */}
      <g fill="#347b49">
        <path d="M132 40c4-8 12-10 18-6-5 6-12 8-18 6Z" />
        <path d="M134 48c-6-3-8-9-5-14 5 3 7 9 5 14Z" fill="#5f9a58" />
        <path d="M288 58c-4 8-12 10-18 6 5-6 12-8 18-6Z" />
        <path d="M286 50c6 3 8 9 5 14-5-3-7-9-5-14Z" fill="#5f9a58" />
      </g>
    </g>
  );
}

/** The painted sanctuary: sky, forest, the gateway, fences and the path in. */
function SanctuaryScene({ label }: { label: string }) {
  return (
    <svg
      aria-hidden
      viewBox={VIEW_BOX}
      preserveAspectRatio={FIT}
      className="absolute inset-0 size-full"
    >
      <defs>
        <linearGradient id="garden-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3d4" />
          <stop offset="0.7" stopColor="#ffe8b4" />
        </linearGradient>
        <radialGradient id="garden-sun">
          <stop offset="0" stopColor="#ffd36a" stopOpacity={0.7} />
          <stop offset="1" stopColor="#ffd36a" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect width="420" height="200" fill="url(#garden-sky)" />
      <g className="motion-safe:animate-trip-breathe">
        <circle cx="340" cy="42" r="64" fill="url(#garden-sun)" />
      </g>
      <circle cx="340" cy="42" r="17" fill="#ffd36a" />

      <g
        className="motion-safe:animate-trip-drift-far"
        fill="#fffcf5"
        opacity={0.9}
      >
        <ellipse cx="70" cy="34" rx="26" ry="7.5" />
        <ellipse cx="62" cy="28" rx="11" ry="8.5" />
        <ellipse cx="80" cy="27" rx="13" ry="10" />
      </g>
      <g
        className="motion-safe:animate-trip-drift-near"
        fill="#fffcf5"
        opacity={0.75}
      >
        <ellipse cx="250" cy="22" rx="18" ry="5" />
        <ellipse cx="256" cy="18" rx="8" ry="6" />
      </g>

      {/* Distant tree line */}
      <path
        d="M0 104c14-14 26-12 36-4 10-14 26-16 38-4 12-12 28-10 36 2 12-10 26-8 34 2 10-8 22-6 30 2h112c8-10 22-12 32-2 10-12 26-12 36 0 10-10 24-10 34 0 12-10 24-8 32 2V200H0Z"
        fill="#c9dfae"
      />
      <Tree x={36} y={124} s={1.1} tone="#8dbe76" shade="#7aae68" />
      <Tree x={98} y={120} s={0.9} tone="#8dbe76" shade="#7aae68" />
      <Tree x={326} y={122} s={1} tone="#8dbe76" shade="#7aae68" />
      <Tree x={388} y={126} s={1.2} tone="#8dbe76" shade="#7aae68" />

      {/* Meadow */}
      <path
        d="M0 136c60-12 120-14 200-10 90 4 150-8 220-4V200H0Z"
        fill="#a9cb8f"
      />
      <Tree x={70} y={146} s={1.3} />
      <Tree x={360} y={150} s={1.4} />

      {/* The path winding in through the gate */}
      <path
        d="M150 200c10-14 34-22 44-32 8-8 2-16 8-26 2-4 6-6 8-8h0c2 2 6 4 8 8 6 10 0 18 8 26 10 10 34 18 44 32Z"
        fill="#ecd8ae"
        stroke="#d4bb8a"
        strokeWidth={1.2}
      />
      <path
        d="M208 198c-2-14 6-26 2-40-2-8 0-14 0-20"
        fill="none"
        stroke="#fff8e9"
        strokeWidth={1.8}
        strokeDasharray="5 6"
        strokeLinecap="round"
      />

      {/* Fences either side of the gate */}
      <g fill="#a0703f" stroke="#6e4527" strokeWidth={0.8}>
        <rect x="40" y="132" width="110" height="3.5" rx="1.2" />
        <rect x="40" y="143" width="110" height="3.5" rx="1.2" />
        <rect x="270" y="132" width="110" height="3.5" rx="1.2" />
        <rect x="270" y="143" width="110" height="3.5" rx="1.2" />
        {[48, 72, 96, 120, 286, 310, 334, 358].map((x) => (
          <rect key={x} x={x} y="126" width="4" height="28" rx="1.5" />
        ))}
      </g>

      <GardenSign label={label} hanging={false} />

      {/* Foreground plants, swaying a little */}
      <g className="origin-bottom [transform-box:fill-box] motion-safe:animate-trip-sway">
        <path d="M22 200C8 186-4 174-8 156c18 4 28 18 30 44Z" fill="#4e8f4b" />
        <path d="M28 200c-10-26-6-52 14-72 6 20 2 46-14 72Z" fill="#3e8048" />
        <path d="M32 200c6-24 24-40 52-44-10 22-28 38-52 44Z" fill="#2f7041" />
      </g>
      <g className="origin-bottom [transform-box:fill-box] motion-safe:animate-trip-sway">
        <path d="M404 200c-4-22 0-40 16-54 2 20-6 38-16 54Z" fill="#3e8048" />
        <path
          d="M394 200c-16-12-26-28-28-46 16 8 24 24 28 46Z"
          fill="#4e8f4b"
        />
        <path d="M384 200c-20-4-34-14-42-28 18 2 32 12 42 28Z" fill="#2f7041" />
      </g>
      <g fill="#4e8f4b">
        <ellipse cx="120" cy="198" rx="26" ry="9" />
        <ellipse cx="300" cy="198" rx="28" ry="10" fill="#2f7041" />
      </g>
      <Wildflower x={16} y={186} />
      <Wildflower x={60} y={192} r={1.6} fill="#f6b4a6" />
      <Wildflower x={108} y={190} />
      <Wildflower x={132} y={194} r={1.6} fill="#ffd36a" />
      <Wildflower x={288} y={192} r={1.7} fill="#f6b4a6" />
      <Wildflower x={318} y={190} />
      <Wildflower x={372} y={186} r={1.6} fill="#ffd36a" />
      <Wildflower x={410} y={190} />

      {/* Leaves on the breeze */}
      <g className="motion-safe:animate-trip-drift-near">
        <path d="M118 76c4-6 10-7 15-5-4 6-10 7-15 5Z" fill="#5f9a58" />
        <path
          d="M302 92c3-5 8-6 12-4-3 5-8 6-12 4Z"
          fill="#eba83b"
          opacity={0.85}
        />
      </g>
      <g className="motion-safe:animate-trip-drift-far">
        <path d="M44 70c3-5 8-6 12-4-3 5-8 6-12 4Z" fill="#347b49" />
      </g>
    </svg>
  );
}

/**
 * Stage 4's opening picture: the animal is home. A scene uploaded in the CMS
 * (`sprites.garden`) wins, with the garden sign hung over it; otherwise the
 * painted sanctuary is drawn as flat SVG. Decoration only.
 */
export function SafeGardenHero({
  label,
  scene,
  className,
}: {
  /** Painted on the wooden sign. */
  label: string;
  scene?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative aspect-[21/10] w-full overflow-hidden rounded-[22px] border-[1.5px] border-trip-earth/70 bg-trip-mint shadow-trip sm:aspect-[5/2]",
        className,
      )}
    >
      {scene ? (
        <>
          <Image
            src={scene}
            alt=""
            fill
            sizes="(min-width: 672px) 640px, 100vw"
            className="object-cover"
            priority
          />
          <svg
            viewBox={VIEW_BOX}
            preserveAspectRatio={FIT}
            className="absolute inset-0 size-full drop-shadow-md"
          >
            <GardenSign label={label} hanging />
          </svg>
        </>
      ) : (
        <SanctuaryScene label={label} />
      )}
      {/* Warm light falling in from the sun's corner. */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_90%_at_85%_0%,rgb(255_226_154/0.35),transparent_65%)]" />
    </div>
  );
}
