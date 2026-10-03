import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const eyebrow = cva(
  "font-cute text-sm font-semibold tracking-wide uppercase",
  {
    variants: {
      tone: {
        stamp: "text-stamp",
        primary: "text-primary",
        muted: "text-ink/70",
        danger: "text-(--badge-cr-text)",
      },
    },
    defaultVariants: { tone: "stamp" },
  },
);

/** Small rounded label above a heading: chapter numbers, categories. */
export function Eyebrow({
  tone,
  className,
  ...props
}: ComponentProps<"p"> & VariantProps<typeof eyebrow>) {
  return <p className={cn(eyebrow({ tone }), className)} {...props} />;
}

export const journalHeading = cva("font-display font-bold text-ink", {
  variants: {
    size: {
      /** Page title, once per page. */
      hero: "text-5xl leading-[1.05] md:text-7xl",
      /** Chapter title under an eyebrow. */
      chapter: "text-3xl leading-tight md:text-4xl",
      /** Panel or dialog title. */
      section: "text-2xl leading-snug md:text-3xl",
      /** Card title. */
      card: "text-2xl leading-tight",
      /** Compact card or stamp title. */
      small: "text-xl leading-tight",
    },
  },
  defaultVariants: { size: "chapter" },
});

type HeadingLevel = 1 | 2 | 3 | 4;

/** Garamond display heading. `level` sets the tag, `size` the look. */
export function JournalHeading({
  level = 2,
  size,
  className,
  ...props
}: ComponentProps<"h2"> &
  VariantProps<typeof journalHeading> & { level?: HeadingLevel }) {
  const Tag = `h${level}` as const;
  return <Tag className={cn(journalHeading({ size }), className)} {...props} />;
}

export const handwritten = cva("font-cute", {
  variants: {
    size: {
      sm: "text-sm",
      md: "text-lg leading-snug",
      lg: "text-xl leading-snug md:text-2xl",
    },
    tone: { ink: "text-ink", primary: "text-primary", muted: "text-ink/80" },
  },
  defaultVariants: { size: "md", tone: "ink" },
});

/** Rounded "handwritten" note text: taglines, captions, margin notes. */
export function Handwritten({
  size,
  tone,
  className,
  ...props
}: ComponentProps<"p"> & VariantProps<typeof handwritten>) {
  return (
    <p className={cn(handwritten({ size, tone }), className)} {...props} />
  );
}
