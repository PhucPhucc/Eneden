"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import {
  BUS_TRIP_ACTIVE_KEY,
  BUS_TRIP_CHANGE_EVENT,
  busTripStorageKey,
  huntStep,
  parseBusTripProgress,
  saveBusTripProgress,
} from "@/lib/bus-trip-storage";
import type { BusTripProgress } from "@/types/bus-trip";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(BUS_TRIP_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(BUS_TRIP_CHANGE_EVENT, onChange);
  };
}

/**
 * The active event code and its saved ticket as raw strings, so the snapshot
 * stays equal between reads until storage really changes.
 */
function snapshot(): string | null {
  try {
    const eventCode = localStorage.getItem(BUS_TRIP_ACTIVE_KEY);
    const saved =
      eventCode && localStorage.getItem(busTripStorageKey(eventCode));
    return saved ? JSON.stringify([eventCode, saved]) : null;
  } catch {
    return null;
  }
}

function parseSnapshot(raw: string | null): BusTripProgress | null {
  if (!raw) return null;
  try {
    const [eventCode, saved] = JSON.parse(raw) as [string, string];
    return parseBusTripProgress(JSON.parse(saved), eventCode);
  } catch {
    return null;
  }
}

/**
 * The stage 1 hunt as the map and the animal pages see it: which animal to
 * find and how far the player has got. Off on the server and without a ticket.
 */
export function useBusTripHunt() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  const progress = useMemo(() => parseSnapshot(raw), [raw]);
  const step = huntStep(progress);
  const save = useCallback(
    (patch: Partial<BusTripProgress>) => {
      if (progress) saveBusTripProgress({ ...progress, ...patch });
    },
    [progress],
  );
  return { progress, step, save };
}
