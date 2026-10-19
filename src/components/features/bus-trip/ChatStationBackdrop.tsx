import { cn } from "@/lib/utils";

import { TripLeaf } from "./trip-art";

/**
 * A faded bus station behind the chat log: forest, a wooden shelter, the stop
 * sign and the Eneden bus. Pastel and low contrast so bubbles stay readable;
 * it never takes pointer events.
 */
export function ChatStationBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
    >
      <svg
        viewBox="0 0 400 240"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-60 w-full opacity-55"
      >
        <defs>
          <radialGradient id="chat-backdrop-sun">
            <stop offset="0" stopColor="#ffd36a" stopOpacity={0.4} />
            <stop offset="1" stopColor="#ffd36a" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx="330" cy="70" r="80" fill="url(#chat-backdrop-sun)" />

        {/* Far forest, then nearer bushes. */}
        <path
          fill="#347b49"
          opacity={0.1}
          d="M0 170c18-22 34-30 52-18 12-26 34-34 54-14 16-20 40-24 58-4 20-24 46-26 64-6 18-18 40-20 58-2 22-22 46-20 64 2 18-14 34-14 50 0v92H0Z"
        />
        <path
          fill="#347b49"
          opacity={0.14}
          d="M0 200c22-16 40-14 56 0 20-18 44-18 64 0 14-10 30-10 44 0 26-14 50-12 70 4 24-16 52-16 74 0 22-12 46-12 66 4 10-6 20-8 26-8v40H0Z"
        />
        <rect y="214" width="400" height="26" fill="#e8d6b4" opacity={0.45} />

        {/* Wooden shelter with a bench. */}
        <g opacity={0.24}>
          <path fill="#49301f" d="M28 138l64-18 64 18v8H28Z" />
          <rect x="38" y="146" width="6" height="70" fill="#49301f" />
          <rect x="140" y="146" width="6" height="70" fill="#49301f" />
          <rect x="54" y="190" width="76" height="6" rx="2" fill="#49301f" />
          <rect x="60" y="196" width="4" height="18" fill="#49301f" />
          <rect x="120" y="196" width="4" height="18" fill="#49301f" />
        </g>

        {/* Stop sign with a leaf. */}
        <g opacity={0.3}>
          <rect x="178" y="150" width="4" height="66" fill="#49301f" />
          <rect
            x="162"
            y="130"
            width="36"
            height="26"
            rx="5"
            fill="#fffcf5"
            stroke="#49301f"
            strokeWidth={2}
          />
          <path fill="#2f7041" d="M172 150c0-8 6-13 16-14 0 8-6 13-16 14Z" />
        </g>

        {/* The Eneden bus waiting at the stop. */}
        <g opacity={0.22}>
          <rect
            x="222"
            y="160"
            width="150"
            height="50"
            rx="14"
            fill="#2f7041"
          />
          <rect x="222" y="186" width="150" height="7" fill="#ffd36a" />
          {[234, 264, 294, 324].map((x) => (
            <rect
              key={x}
              x={x}
              y="168"
              width="24"
              height="14"
              rx="4"
              fill="#fffcf5"
            />
          ))}
          <rect x="352" y="168" width="14" height="22" rx="4" fill="#fffcf5" />
          <circle cx="252" cy="212" r="11" fill="#49301f" />
          <circle cx="342" cy="212" r="11" fill="#49301f" />
        </g>
      </svg>

      {/* Leaves drifting across the top of the scene. */}
      <TripLeaf className="absolute right-[18%] bottom-52 size-4 rotate-45 opacity-25 motion-safe:animate-trip-drift-near" />
      <TripLeaf
        tone="sun"
        className="absolute bottom-40 left-[12%] size-3 -rotate-12 opacity-30 motion-safe:animate-trip-drift-far"
      />
      <TripLeaf className="absolute right-[42%] bottom-64 size-3 rotate-[130deg] opacity-20 motion-safe:animate-trip-sway" />
    </div>
  );
}
