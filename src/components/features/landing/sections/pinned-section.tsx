"use client";

import type { MotionValue } from "motion/react";
import { type ReactNode, useRef } from "react";

import { useTrackSection } from "../landing-progress";
import type { LandingSection } from "../scene/scene-progress";

/**
 * A tall section whose content stays pinned to the viewport while its
 * scroll progress (0..1) drives both the DOM and the WebGL scene.
 */
export function PinnedSection({
  id,
  section,
  className,
  passThrough = false,
  children,
}: {
  id?: string;
  section: LandingSection;
  /** Tailwind height class — longer means a slower story beat. */
  className: string;
  /** Let pointer events reach the WebGL canvas behind the section. */
  passThrough?: boolean;
  children: (progress: MotionValue<number>) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const progress = useTrackSection(section, ref);

  return (
    <section
      id={id}
      ref={ref}
      className={`relative ${className} ${passThrough ? "pointer-events-none" : ""}`}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {children(progress)}
      </div>
    </section>
  );
}
