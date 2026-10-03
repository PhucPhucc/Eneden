import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { INK_SHADOW, type InkShadow } from "./tokens";

interface TapeProps {
  className?: string;
  size?: "sm" | "md";
}

/**
 * Washi-tape strip pinned over a card or photo. Place it with position and
 * rotate classes, e.g. `-top-3 left-10 -rotate-6`; the parent must be relative.
 */
export function Tape({ className, size = "md" }: TapeProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute z-10 bg-tape shadow-sm",
        size === "md" ? "h-6 w-20" : "h-5 w-14",
        className,
      )}
    />
  );
}

/** The usual pair of tape strips across a card's top corners. */
export function TapeCorners({ size = "md" }: { size?: "sm" | "md" }) {
  return size === "md" ? (
    <>
      <Tape className="-top-3 left-10 -rotate-6" />
      <Tape className="-top-3 right-10 rotate-6" />
    </>
  ) : (
    <>
      <Tape size="sm" className="-top-2.5 left-4 -rotate-12" />
      <Tape size="sm" className="-top-2.5 right-4 rotate-12" />
    </>
  );
}

export const iconBadge = cva(
  "flex shrink-0 items-center justify-center border-2",
  {
    variants: {
      shape: { tile: "rounded-2xl", circle: "rounded-full" },
      size: { sm: "size-10", md: "size-12", lg: "size-16" },
      tone: {
        accent: "border-ink bg-accent text-ink",
        primary: "border-ink bg-primary text-primary-foreground",
        paper: "border-ink bg-paper-card text-ink",
        danger:
          "border-(--badge-cr-text) bg-(--badge-cr-bg) text-(--badge-cr-text)",
      },
    },
    defaultVariants: { shape: "tile", size: "md", tone: "accent" },
  },
);

const ICON_SIZE = { sm: "size-5", md: "size-6", lg: "size-8" } as const;

interface IconBadgeProps extends VariantProps<typeof iconBadge> {
  icon: LucideIcon;
  /** Rotate -6deg, like a sticker slapped on the page. */
  tilt?: boolean;
  shadow?: InkShadow;
  className?: string;
}

/** Icon on a bordered tile or disc; leads chapter headings and cards. */
export function IconBadge({
  icon: Icon,
  shape,
  size,
  tone,
  tilt = false,
  shadow = "none",
  className,
}: IconBadgeProps) {
  return (
    <span
      className={cn(
        iconBadge({ shape, size, tone }),
        tilt && "-rotate-6",
        INK_SHADOW[shadow],
        className,
      )}
    >
      <Icon className={ICON_SIZE[size ?? "md"]} aria-hidden />
    </span>
  );
}

export const rubberStamp = cva(
  "flex shrink-0 flex-col items-center justify-center rounded-full border-double text-center",
  {
    variants: {
      size: {
        sm: "size-14 border-4",
        lg: "size-20 border-4",
        /** Faded postmark corner mark. */
        postmark: "size-14 border-2",
      },
      tone: {
        stamp: "border-stamp text-stamp",
        faded: "border-stamp/70 text-stamp/80",
      },
    },
    defaultVariants: { size: "sm", tone: "stamp" },
  },
);

/** Round double-ring ink stamp for rewards and postmarks. */
export function RubberStamp({
  size,
  tone,
  className,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof rubberStamp>) {
  return (
    <span className={cn(rubberStamp({ size, tone }), className)} {...props} />
  );
}

export const inkStamp = cva(
  "flex flex-col items-center border-double text-center uppercase",
  {
    variants: {
      size: {
        lg: "rounded-lg border-4 px-4 py-1.5",
        sm: "rounded-md border-[3px] px-2 py-0.5",
      },
    },
    defaultVariants: { size: "lg" },
  },
);

interface InkStampProps extends VariantProps<typeof inkStamp> {
  /** Ink colour, e.g. `RED_LIST_STAMP_TONE[status]`. */
  tone: string;
  children: ReactNode;
  className?: string;
}

/** Rectangular double-border stamp, e.g. the IUCN Red List status. */
export function InkStamp({ size, tone, children, className }: InkStampProps) {
  return (
    <span className={cn(inkStamp({ size }), tone, className)}>{children}</span>
  );
}

export const chip = cva(
  "inline-flex items-center gap-1.5 rounded-full border-2",
  {
    variants: {
      variant: {
        /** Fact tag: scientific name, region, habitat. */
        dashed:
          "border-dashed border-paper-edge bg-paper-card px-3 py-1 text-sm text-ink",
        /** Filter toggle; pair with `selected`. */
        toggle:
          "px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        /** Highlighted count or status. */
        solid:
          "font-cute border-transparent bg-accent px-3 py-0.5 text-sm font-bold text-ink",
      },
      selected: { true: "", false: "" },
    },
    compoundVariants: [
      {
        variant: "toggle",
        selected: true,
        className: "border-ink bg-accent text-ink",
      },
      {
        variant: "toggle",
        selected: false,
        className: "border-paper-edge text-ink/70 hover:border-ink",
      },
    ],
    defaultVariants: { variant: "dashed", selected: false },
  },
);

/** Pill-shaped tag. Use `variant="toggle"` on a button for filters. */
export function Chip({
  variant,
  selected,
  className,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof chip>) {
  return (
    <span className={cn(chip({ variant, selected }), className)} {...props} />
  );
}
