"use client";

import { useReducedMotion } from "motion/react";

import {
  ActionCard,
  ActionScene as ActionSceneInner,
} from "./story/action-scene";
import { HabitatLossScene as HabitatLossSceneInner } from "./story/habitat-loss-scene";
import { MapScene as MapSceneInner } from "./story/map-scene";
import { ReducedMotionStory as ReducedMotionStoryInner } from "./story/reduced-motion-story";
import {
  MilestoneCard,
  RoadmapScene as RoadmapSceneInner,
} from "./story/roadmap-scene";
import { SpeciesScene as SpeciesSceneInner } from "./story/species-scene";
import { useIsMobile } from "./story/story-helpers";

// Re-export scene components for testing and direct access
export function MapScene({ isMobile }: { isMobile: boolean }) {
  return <MapSceneInner isMobile={isMobile} />;
}

export function SpeciesScene({ isMobile }: { isMobile: boolean }) {
  return <SpeciesSceneInner isMobile={isMobile} />;
}

export function HabitatLossScene({ isMobile }: { isMobile: boolean }) {
  return <HabitatLossSceneInner isMobile={isMobile} />;
}

export function ActionScene({ isMobile }: { isMobile: boolean }) {
  return <ActionSceneInner isMobile={isMobile} />;
}

export function RoadmapScene({ isMobile }: { isMobile: boolean }) {
  return <RoadmapSceneInner isMobile={isMobile} />;
}

export function ReducedMotionStory() {
  return <ReducedMotionStoryInner />;
}

export { ActionCard, MilestoneCard };

export function LandingStoryOrchestrator() {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobile();

  if (prefersReducedMotion) {
    return <ReducedMotionStory />;
  }

  return (
    <div className="relative overflow-clip">
      <MapScene isMobile={isMobile} />
      <SpeciesScene isMobile={isMobile} />
      <HabitatLossScene isMobile={isMobile} />
      <ActionScene isMobile={isMobile} />
      <RoadmapScene isMobile={isMobile} />
    </div>
  );
}
