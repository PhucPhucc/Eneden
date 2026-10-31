"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { IconBadge } from "./marks";
import { fadeInUp } from "./motion";
import { Eyebrow, JournalHeading } from "./typography";

interface JournalSectionProps {
  id?: string;
  children: ReactNode;
  className?: string;
  /** Inner column width: `default` for reading, `wide` for heroes. */
  width?: "default" | "wide";
  /** Extra attributes such as `data-journal-chapter`. */
  dataAttributes?: Record<`data-${string}`, string>;
}

/** One chapter of the journal: vertical rhythm, column width and entrance. */
export function JournalSection({
  id,
  children,
  className,
  width = "default",
  dataAttributes,
}: JournalSectionProps) {
  return (
    <motion.section
      {...fadeInUp}
      {...dataAttributes}
      id={id}
      className={cn("scroll-mt-24 py-10 md:py-20", className)}
    >
      <div
        className={cn(
          "mx-auto px-4 sm:px-6",
          width === "wide" ? "max-w-6xl" : "max-w-5xl",
        )}
      >
        {children}
      </div>
    </motion.section>
  );
}

interface ChapterHeadingProps {
  /** Id for the heading, so the section can be `aria-labelledby` it. */
  id: string;
  icon: LucideIcon;
  title: string;
  /** Small stamp-red label above the title, e.g. "Chương 2". */
  eyebrow?: ReactNode;
  hint?: string;
  aside?: ReactNode;
}

/** Tilted icon sticker + eyebrow + display title + hint, with an optional aside. */
export function ChapterHeading({
  id,
  icon,
  title,
  eyebrow,
  hint,
  aside,
}: ChapterHeadingProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
      <div className="flex items-start gap-4">
        <IconBadge icon={icon} tilt shadow="sm" className="mt-1" />
        <div>
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
          <JournalHeading id={id} level={2} size="chapter">
            {title}
          </JournalHeading>
          {hint ? (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/70 md:text-base">
              {hint}
            </p>
          ) : null}
        </div>
      </div>
      {aside}
    </div>
  );
}
