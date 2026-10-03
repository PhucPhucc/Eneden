"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface JournalPageProps {
  children: ReactNode;
  className?: string;
  /** Kraft dot texture; off for loading and error screens. */
  textured?: boolean;
}

/** Kraft-paper page shell. Honors the visitor's reduced-motion setting. */
export function JournalPage({
  children,
  className,
  textured = true,
}: JournalPageProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "min-h-screen bg-paper text-ink",
          textured && "bg-(image:--gradient-kraft) bg-size-[18px_18px]",
          className,
        )}
      >
        {children}
      </div>
    </MotionConfig>
  );
}
