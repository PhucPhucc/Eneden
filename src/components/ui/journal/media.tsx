import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

export const polaroid = cva("relative bg-paper-card", {
  variants: {
    size: {
      /** Hero portrait and lightbox. */
      md: "p-3 pb-4 shadow-(--shadow-photo-lg)",
      /** Gallery thumbnails and share cards. */
      sm: "p-2 pb-3 shadow-(--shadow-photo)",
    },
  },
  defaultVariants: { size: "md" },
});

/** The photo window inside a polaroid; give it an `aspect-*` class. */
export const POLAROID_WINDOW = "relative block overflow-hidden bg-muted";

const CAPTION = {
  md: "font-cute mt-3 flex items-center justify-between gap-2 px-1 text-ink",
  sm: "font-cute mt-2 block truncate text-sm text-ink/80",
} as const;

interface PolaroidProps
  extends ComponentProps<"figure">, VariantProps<typeof polaroid> {
  /** Aspect ratio of the photo window, e.g. `aspect-4/5`. */
  aspect?: string;
  caption?: ReactNode;
  /** Tape or marks pinned to the frame; `children` are clipped to the photo. */
  pins?: ReactNode;
}

/** Instant photo with a white border and a handwritten caption strip. */
export function Polaroid({
  size,
  aspect = "aspect-square",
  caption,
  pins,
  className,
  children,
  ...props
}: PolaroidProps) {
  return (
    <figure className={cn(polaroid({ size }), className)} {...props}>
      {pins}
      <div className={cn(POLAROID_WINDOW, aspect)}>{children}</div>
      {caption ? (
        <figcaption className={CAPTION[size ?? "md"]}>{caption}</figcaption>
      ) : null}
    </figure>
  );
}
