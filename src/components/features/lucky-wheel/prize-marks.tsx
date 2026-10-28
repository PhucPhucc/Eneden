import { Bookmark, KeyRound, Leaf, type LucideIcon } from "lucide-react";

import type { LuckyWheelPrizeId } from "@/data/lucky-wheel";
import { cn } from "@/lib/utils";

const DEER_SHEET = "/mascots/eneden-deer-reactions.webp";

interface PrizeStyle {
  /** Lucide mark; the mascot sticker shows the deer's face instead. */
  icon?: LucideIcon;
  /** Slice fill on the wheel. */
  slice: string;
  /** Icon colour on the slice and tile. */
  mark: string;
  /** Tile background in the reward grid, history and modal. */
  tile: string;
}

/** Colour and mark per prize: the rare keychain gets the reward red. */
export const PRIZE_STYLE: Record<LuckyWheelPrizeId, PrizeStyle> = {
  keychain: {
    icon: KeyRound,
    slice: "fill-wheel-red",
    mark: "text-wheel-cream",
    tile: "bg-wheel-red",
  },
  mascotSticker: {
    slice: "fill-wheel-green",
    mark: "",
    tile: "bg-wheel-green",
  },
  envSticker: {
    icon: Leaf,
    slice: "fill-wheel-gold",
    mark: "text-wheel-brown",
    tile: "bg-wheel-gold",
  },
  bookmark: {
    icon: Bookmark,
    slice: "fill-wheel-cream",
    mark: "text-wheel-brown",
    tile: "bg-wheel-cream",
  },
};

/** The prize's mark drawn inside the wheel SVG, centred on the origin. */
export function SliceMark({ id }: { id: LuckyWheelPrizeId }) {
  const { icon: Icon, mark } = PRIZE_STYLE[id];
  if (Icon) {
    return <Icon x={-9} y={-9} size={18} strokeWidth={2.4} className={mark} />;
  }
  // Happy cell (row 1, column 1) of the 3x3 reactions sheet, on a sticker disc.
  return (
    <>
      <circle r={11.5} strokeWidth={1.5} fill="#fff4df" stroke="#165227" />
      <svg x={-10} y={-10} width={20} height={20} viewBox="0 0 360 360">
        <image href={DEER_SHEET} width={1080} height={1080} />
      </svg>
    </>
  );
}

const TILE_SIZE = {
  sm: { box: "size-11 rounded-xl", icon: "size-5" },
  md: { box: "size-14 rounded-2xl", icon: "size-7" },
  lg: { box: "size-24 rounded-3xl", icon: "size-12" },
} as const;

interface PrizeTileProps {
  id: LuckyWheelPrizeId;
  size?: keyof typeof TILE_SIZE;
  className?: string;
}

/** The prize's colour tile with its mark, raised like a game token. */
export function PrizeTile({ id, size = "sm", className }: PrizeTileProps) {
  const { icon: Icon, mark, tile } = PRIZE_STYLE[id];
  const { box, icon } = TILE_SIZE[size];
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center border-2 border-wheel-brown/15 shadow-[inset_0_-4px_0_rgb(68_40_20/0.18)]",
        box,
        tile,
        className,
      )}
    >
      {Icon ? (
        <Icon className={cn(icon, mark)} strokeWidth={2.4} />
      ) : (
        <span className="block size-[86%] bg-[url(/mascots/eneden-deer-reactions.webp)] bg-size-[300%_300%] bg-position-[0%_0%] bg-no-repeat" />
      )}
    </span>
  );
}
