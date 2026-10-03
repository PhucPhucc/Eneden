"use client";

import { useEffect, useRef } from "react";

import { hasProgressEvent, progressKeys } from "@/lib/gamification";
import { useUserStore } from "@/store/userStore";
import type { Animal } from "@/types/animal";

/** Earns the species "explored" stamp once the reader scrolls 65% down. */
export function useDeepAnimalExploration(
  animal: Pick<Animal, "slug" | "nameVi" | "nameEn">,
  enabled = true,
) {
  const trackedRef = useRef(false);
  const exploreAnimal = useUserStore((state) => state.exploreAnimal);
  const explored = useUserStore((state) =>
    hasProgressEvent(state.events, () => progressKeys.explore(animal.slug)),
  );
  const { slug, nameVi, nameEn } = animal;

  useEffect(() => {
    if (!enabled || explored || trackedRef.current) {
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
      exploreAnimal({ animalSlug: slug, name: { vi: nameVi, en: nameEn } });
      window.removeEventListener("scroll", onScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, [slug, nameVi, nameEn, enabled, explored, exploreAnimal]);
}
