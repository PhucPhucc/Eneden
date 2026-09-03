"use client";

import { useEffect, useRef } from "react";

import { useUserStore } from "@/store/userStore";

export function useDeepAnimalExploration(animalSlug: string, enabled = true) {
  const trackedRef = useRef(false);
  const trackAnimalExplored = useUserStore(
    (state) => state.trackAnimalExplored,
  );

  useEffect(() => {
    if (!enabled || trackedRef.current) {
      return undefined;
    }

    const onScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;

      if (scrollable <= 0) {
        return;
      }

      const progress = window.scrollY / scrollable;

      if (progress < 0.65) {
        return;
      }

      trackedRef.current = true;
      trackAnimalExplored(animalSlug);
      window.removeEventListener("scroll", onScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, [animalSlug, enabled, trackAnimalExplored]);
}
