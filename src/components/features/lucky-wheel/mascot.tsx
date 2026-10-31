import { cn } from "@/lib/utils";

/** Cells of the 3x3 reactions sheet (`/mascots/eneden-deer-reactions.webp`). */
const MOODS = {
  smile: "bg-position-[0%_0%]",
  love: "bg-position-[50%_0%]",
  sparkle: "bg-position-[100%_0%]",
  surprised: "bg-position-[0%_50%]",
  starry: "bg-position-[50%_50%]",
  happy: "bg-position-[100%_50%]",
  sleepy: "bg-position-[0%_100%]",
  dizzy: "bg-position-[50%_100%]",
  laugh: "bg-position-[100%_100%]",
} as const;

export type MascotMood = keyof typeof MOODS;

/** Edi's face in one of the reaction-sheet moods; size it with `className`. */
export function MascotFace({
  mood,
  className,
}: {
  mood: MascotMood;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "block shrink-0 bg-[url(/mascots/eneden-deer-reactions.webp)] bg-size-[300%_300%] bg-no-repeat",
        MOODS[mood],
        className,
      )}
    />
  );
}
