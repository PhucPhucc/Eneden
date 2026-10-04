"use client";

import dynamic from "next/dynamic";

/**
 * Dynamic import của ParkInteractiveMap với SSR disabled.
 * Leaflet phụ thuộc vào `window` nên không thể render phía server.
 */
export const ParkInteractiveMapLazy = dynamic(
  () =>
    import("@/components/features/park/ParkInteractiveMap").then(
      (mod) => mod.ParkInteractiveMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[50vh] w-full items-center justify-center rounded-2xl border-2 border-dashed border-paper-edge bg-paper-card sm:h-[55vh] md:h-[65vh]">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    ),
  },
);
