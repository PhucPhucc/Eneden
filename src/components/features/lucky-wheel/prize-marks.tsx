import Image from "@/components/ui/image";
import { LUCKY_WHEEL_PRIZES, type LuckyWheelPrizeId } from "@/data/lucky-wheel";
import { cn } from "@/lib/utils";

interface PrizeStyle {
  /** Slice fill on the wheel. */
  slice: string;
  /** Tile background in the reward grid, history and modal. */
  tile: string;
  /** Prize name fill on the slice. */
  label: string;
}

/** Colour per prize: the keychain gets the reward red, the one-off keycap chocolate and gold. */
export const PRIZE_STYLE: Record<LuckyWheelPrizeId, PrizeStyle> = {
  keychain: {
    slice: "fill-wheel-red",
    tile: "bg-wheel-red",
    label: "fill-wheel-cream",
  },
  mascotSticker: {
    slice: "fill-wheel-green",
    tile: "bg-wheel-green",
    label: "fill-wheel-cream",
  },
  envSticker: {
    slice: "fill-wheel-gold",
    tile: "bg-wheel-gold",
    label: "fill-wheel-brown",
  },
  bookmark: {
    slice: "fill-wheel-cream",
    tile: "bg-wheel-cream",
    label: "fill-wheel-brown",
  },
  keycap: {
    slice: "fill-wheel-brown",
    tile: "bg-wheel-brown",
    label: "fill-wheel-gold",
  },
};

/** Picture of each prize, from the prize list. */
const PRIZE_IMAGE = Object.fromEntries(
  LUCKY_WHEEL_PRIZES.map(({ id, image }) => [id, image]),
) as Record<LuckyWheelPrizeId, string>;

/** The prize's picture inside the wheel SVG, `size` units wide at the origin. */
export function SliceMark({
  id,
  size = 18,
}: {
  id: LuckyWheelPrizeId;
  size?: number;
}) {
  const half = size / 2;
  return (
    <image
      href={PRIZE_IMAGE[id]}
      x={-half}
      y={-half}
      width={size}
      height={size}
      preserveAspectRatio="xMidYMid meet"
    />
  );
}

const TILE_SIZE = {
  sm: { box: "size-11 rounded-xl", pixels: 44 },
  md: { box: "size-14 rounded-2xl", pixels: 56 },
  lg: { box: "size-28 rounded-3xl", pixels: 112 },
} as const;

interface PrizeTileProps {
  id: LuckyWheelPrizeId;
  size?: keyof typeof TILE_SIZE;
  className?: string;
}

/** The prize's colour tile with its picture, raised like a game token. */
export function PrizeTile({ id, size = "sm", className }: PrizeTileProps) {
  const { tile } = PRIZE_STYLE[id];
  const { box, pixels } = TILE_SIZE[size];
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
      <Image
        src={PRIZE_IMAGE[id]}
        alt=""
        width={pixels}
        height={pixels}
        className="size-[88%] object-contain drop-shadow-[0_2px_2px_rgb(68_40_20/0.3)]"
      />
    </span>
  );
}
