import { RANGER_PROGRESS_VERSION } from "@/data/ranger";
import { isFiniteNumber, isRecord, isSlug } from "@/lib/guards";
import { clamp } from "@/lib/math";
import type { ExpeditionSummary } from "@/lib/ranger-expedition";
import { randomSeed } from "@/lib/seeded-random";

/**
 * What a visitor keeps between expeditions. Stored whole in localStorage
 * (`rangerStore`); `revision` grows with every change so the newer copy
 * wins when a signed-in save is added.
 */
export interface RangerProgress {
  version: typeof RANGER_PROGRESS_VERSION;
  revision: number;
  /** Seeds the next expedition, then moves on. */
  seed: number;
  zones: Record<string, { health: number; expeditions: number }>;
  /** Species → times photographed. */
  photos: Record<string, number>;
  /** Species → times rescued. */
  rescues: Record<string, number>;
  /** Rescued animals recovering at the station, oldest first. */
  recovering: { slug: string; zoneId: string; since: number }[];
}

const RECOVERING_LIMIT = 12;

export function createRangerProgress(seed = randomSeed()): RangerProgress {
  return {
    version: RANGER_PROGRESS_VERSION,
    revision: 0,
    seed,
    zones: {},
    photos: {},
    rescues: {},
    recovering: [],
  };
}

export function zoneHealth(progress: RangerProgress, zoneId: string): number {
  return progress.zones[zoneId]?.health ?? 0;
}

const bump = (counts: Record<string, number>, slugs: readonly string[]) => {
  const next = { ...counts };
  for (const slug of slugs) next[slug] = (next[slug] ?? 0) + 1;
  return next;
};

/** Folds a finished expedition into the saved progress. */
export function applyExpedition(
  progress: RangerProgress,
  zoneId: string,
  summary: ExpeditionSummary,
  now: number,
): RangerProgress {
  const zone = progress.zones[zoneId] ?? { health: 0, expeditions: 0 };
  return {
    ...progress,
    revision: progress.revision + 1,
    // The next expedition gets a different day.
    seed: Math.imul(progress.seed ^ 0x9e3779b9, 2654435761) >>> 0 || 1,
    zones: {
      ...progress.zones,
      [zoneId]: {
        health: clamp(zone.health + summary.healthGain, 0, 100),
        expeditions: zone.expeditions + 1,
      },
    },
    photos: bump(progress.photos, summary.photos),
    rescues: bump(progress.rescues, summary.rescued),
    recovering: [
      ...progress.recovering,
      ...summary.rescued.map((slug) => ({ slug, zoneId, since: now })),
    ].slice(-RECOVERING_LIMIT),
  };
}

const count = (value: unknown): number =>
  isFiniteNumber(value) ? Math.max(0, Math.floor(value)) : 0;

function counts(value: unknown): Record<string, number> {
  const result: Record<string, number> = {};
  if (!isRecord(value)) return result;
  for (const [slug, times] of Object.entries(value)) {
    if (isSlug(slug) && count(times) > 0) result[slug] = count(times);
  }
  return result;
}

/** Reads saved progress; anything that is not a v1 save gives null. */
export function parseRangerProgress(value: unknown): RangerProgress | null {
  if (!isRecord(value) || value.version !== RANGER_PROGRESS_VERSION) {
    return null;
  }
  const zones: RangerProgress["zones"] = {};
  if (isRecord(value.zones)) {
    for (const [id, zone] of Object.entries(value.zones)) {
      if (!isSlug(id) || !isRecord(zone)) continue;
      zones[id] = {
        health: clamp(isFiniteNumber(zone.health) ? zone.health : 0, 0, 100),
        expeditions: count(zone.expeditions),
      };
    }
  }
  const recovering = Array.isArray(value.recovering)
    ? value.recovering.flatMap((item) =>
        isRecord(item) && isSlug(item.slug) && isSlug(item.zoneId)
          ? [{ slug: item.slug, zoneId: item.zoneId, since: count(item.since) }]
          : [],
      )
    : [];
  return {
    version: RANGER_PROGRESS_VERSION,
    revision: count(value.revision),
    seed: count(value.seed) >>> 0 || 1,
    zones,
    photos: counts(value.photos),
    rescues: counts(value.rescues),
    recovering: recovering.slice(-RECOVERING_LIMIT),
  };
}
