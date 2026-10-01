"use client";

import { useReducedMotion } from "motion/react";

import { ActionScene } from "./story/action-scene";
import { HorizontalGallery } from "./story/horizontal-gallery";
import { ImageMaskReveal } from "./story/image-mask-reveal";
import { ReducedMotionStory } from "./story/reduced-motion-story";
import { RoadmapScene } from "./story/roadmap-scene";
import { useIsMobile } from "./story/story-helpers";

export function LandingStoryOrchestrator() {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobile();

  if (prefersReducedMotion) {
    return <ReducedMotionStory />;
  }

  return (
    <div id="story" className="relative overflow-clip">
      <HorizontalGallery />
      <ImageMaskReveal />
      <ActionScene isMobile={isMobile} />
      <RoadmapScene isMobile={isMobile} />
    </div>
  );
}
