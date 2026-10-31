import Image from "@/components/ui/image";
import { cn } from "@/lib/utils";

const BACKGROUND = "/images/lucky-wheel/sunlit-cozy-woodland-shop.webp";

/** Hand-placed motes of sunlight drifting through the shop. */
const MOTES = [
  "top-[18%] left-[12%] size-1.5",
  "top-[42%] left-[6%] size-2 [animation-delay:-3s]",
  "top-[66%] left-[18%] size-1 [animation-delay:-6s]",
  "top-[30%] left-[34%] size-1.5 [animation-delay:-1.5s]",
  "top-[74%] left-[40%] size-2 [animation-delay:-4.5s]",
  "top-[22%] left-[52%] size-1 [animation-delay:-7s]",
  "top-[58%] left-[60%] size-1.5 [animation-delay:-2s]",
  "top-[14%] left-[72%] size-2 [animation-delay:-5s]",
  "top-[48%] left-[84%] size-1 [animation-delay:-8s]",
  "top-[80%] left-[90%] size-1.5 [animation-delay:-3.5s]",
] as const;

/** Leaves drifting down through the room; start, size and delay per leaf. */
const LEAVES = [
  "left-[6%] size-5 text-wheel-green",
  "left-[28%] size-4 text-[#5b9a4a] [animation-delay:-5s] [animation-duration:19s]",
  "left-[47%] size-6 text-wheel-green [animation-delay:-11s] [animation-duration:22s]",
  "left-[66%] size-4 text-wheel-gold [animation-delay:-2s] [animation-duration:18s]",
  "left-[82%] size-5 text-[#5b9a4a] [animation-delay:-8s]",
] as const;

/**
 * The sunlit countryside gift shop behind the game, with a cream wash that
 * keeps the copy readable over it (stronger behind the text column).
 */
export function WheelBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Slow push-in on the shop, so the room feels lived in. */}
      <div className="absolute inset-0 animate-wheel-zoom motion-reduce:animate-none">
        <Image
          src={BACKGROUND}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_60%]"
        />
      </div>
      <div className="absolute inset-0 max-lg:bg-wheel-cream/60 lg:bg-linear-to-r lg:from-transparent lg:via-wheel-cream/20 lg:to-wheel-cream/75" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-wheel-brown/25 to-transparent" />
      {LEAVES.map((leaf) => (
        <svg
          key={leaf}
          viewBox="0 0 24 24"
          className={cn(
            "absolute top-0 animate-wheel-leaf opacity-0 motion-reduce:hidden",
            leaf,
          )}
        >
          <path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16Z" fill="currentColor" />
          <path
            d="M4 20 15 9"
            stroke="#fff4df"
            strokeOpacity={0.6}
            strokeWidth={1.4}
            strokeLinecap="round"
          />
        </svg>
      ))}
      {MOTES.map((mote) => (
        <span
          key={mote}
          className={cn(
            "absolute animate-wheel-drift rounded-full bg-wheel-gold opacity-0 motion-reduce:hidden",
            mote,
          )}
        />
      ))}
    </div>
  );
}
