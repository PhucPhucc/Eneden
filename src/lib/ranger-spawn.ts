import {
  ACTIVE_HOURS,
  CATCHING_THREATS,
  CRITTERS,
  STATUS_UNLOCK,
  TRAP_FOR_THREAT,
  TRAPS,
} from "@/data/ranger";
import type { ZoneDefinition } from "@/data/ranger-zones";
import { distance, tileAt, tileCenter } from "@/lib/ranger-world";
import { stringSeededRandom } from "@/lib/seeded-random";
import { speciesThreatKinds } from "@/lib/threat-kinds";
import type {
  Animal,
  AnimalActivity,
  AnimalThreatCard,
  AnimalThreatKind,
} from "@/types/animal";
import type { Critter, Trap, Vec, ZoneMap } from "@/types/ranger";
import type { RedListStatus } from "@/types/region";

export interface ZoneSpecies {
  animal: Animal;
  /** Recorded at one of the zone's own sites, so it shows up more often. */
  resident: boolean;
}

/** Lower case, no bracketed notes, single spaces. */
export function normalizeSite(text: string): string {
  return text
    .replace(/\([^)]*\)/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Catalog species with a recorded Mekong site in the zone's province. */
export function zoneSpecies(
  animals: readonly Animal[],
  zone: Pick<ZoneDefinition, "regionSlug" | "siteKeywords">,
): ZoneSpecies[] {
  return animals.flatMap((animal) => {
    const sites = (animal.mekongDistribution ?? []).filter(
      (site) => site?.regionSlug === zone.regionSlug,
    );
    if (!sites.length) return [];
    const resident = sites.some((site) =>
      zone.siteKeywords.some((keyword) =>
        normalizeSite(site.siteVi ?? "").includes(keyword),
      ),
    );
    return [{ animal, resident }];
  });
}

/** Animals with no recorded activity pattern can turn up any time. */
export function isActiveAt(
  activity: AnimalActivity | undefined,
  hour: number,
): boolean {
  if (!activity || activity === "cathemeral") return true;
  const windows = ACTIVE_HOURS[activity];
  for (let i = 0; i < windows.length; i += 2) {
    if (hour >= windows[i] && hour < windows[i + 1]) return true;
  }
  return false;
}

/** Rarer species only appear once the habitat has recovered enough. */
export function isUnlocked(status: RedListStatus, health: number): boolean {
  return health >= (STATUS_UNLOCK[status] ?? 0);
}

export function unlockedSpecies(
  species: readonly ZoneSpecies[],
  health: number,
): ZoneSpecies[] {
  return species.filter(({ animal }) =>
    isUnlocked(animal.redListStatus, health),
  );
}

export function activeSpecies(
  species: readonly ZoneSpecies[],
  health: number,
  hour: number,
): ZoneSpecies[] {
  return unlockedSpecies(species, health).filter(({ animal }) =>
    isActiveAt(animal.profile?.activity, hour),
  );
}

type Roll = () => number;

/** Fisher–Yates with a string seed: the same id always gets the same order. */
export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const random = stringSeededRandom(seed);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Residents are three times as likely to be picked. */
export function pickSpecies(
  species: readonly ZoneSpecies[],
  roll: Roll,
): ZoneSpecies | undefined {
  const weights = species.map(({ resident }) => (resident ? 3 : 1));
  let left = roll() * weights.reduce((sum, weight) => sum + weight, 0);
  for (let i = 0; i < species.length; i += 1) {
    left -= weights[i];
    if (left < 0) return species[i];
  }
  return species.at(-1);
}

/** "Other" threats only become a net when the card is about nets. */
const NET_THREAT = /lưới|net|entangle/i;

/**
 * The species' own threat card behind a trap of this kind, so the fact the
 * visitor reads matches the trap they cleared.
 */
export function trapThreatCard(
  animal: Animal | undefined,
  kind: AnimalThreatKind,
): AnimalThreatCard | undefined {
  const cards = (animal?.threatCards ?? []).filter(
    (card) => card.kind === kind,
  );
  return kind === "other"
    ? cards.find((card) => NET_THREAT.test(`${card.titleVi} ${card.titleEn}`))
    : cards[0];
}

/** Threat kinds a species faces that the game can show as a trap. */
function trapThreats(animal: Animal, catching: boolean): AnimalThreatKind[] {
  const kinds = [
    ...new Set([
      ...(animal.threatCards ?? []).map(({ kind }) => kind),
      ...speciesThreatKinds(animal),
    ]),
  ];
  return kinds.filter(
    (kind) =>
      TRAP_FOR_THREAT[kind] !== undefined &&
      (kind !== "other" || trapThreatCard(animal, kind) !== undefined) &&
      (!catching || CATCHING_THREATS.includes(kind)),
  );
}

const indexToTile = (map: ZoneMap, index: number): Vec => ({
  x: index % map.width,
  y: Math.floor(index / map.width),
});

/**
 * Places the expedition's traps on reachable meadow, mostly in tall sedge,
 * spread out and away from the station. Half of them hold an animal.
 */
export function placeTraps(
  map: ZoneMap,
  reachable: ReadonlySet<number>,
  species: readonly ZoneSpecies[],
  roll: Roll,
): Trap[] {
  if (!species.length) return [];
  const start = tileCenter(map.start);
  const candidates = [...reachable]
    .map((index) => indexToTile(map, index))
    .filter((tile) => {
      const kind = tileAt(map, tile.x, tile.y);
      return (
        (kind === "sedge" || kind === "grass") &&
        distance(tileCenter(tile), start) >= TRAPS.minStationDistance
      );
    });

  const traps: Trap[] = [];
  let attempts = 0;
  while (traps.length < TRAPS.perExpedition && attempts < 400) {
    attempts += 1;
    const tile = candidates[Math.floor(roll() * candidates.length)];
    if (!tile) break;
    // Tall sedge hides traps; open meadow only sometimes.
    if (tileAt(map, tile.x, tile.y) === "grass" && roll() < 0.7) continue;
    const spot = tileCenter(tile);
    if (traps.some((trap) => distance(trap, spot) < 4)) continue;

    const caught = roll() < TRAPS.caughtShare;
    const pick = pickSpecies(species, roll);
    if (!pick) break;
    const threats = trapThreats(pick.animal, caught);
    const threat =
      threats[Math.floor(roll() * threats.length)] ??
      (caught ? "hunting" : "pollution");
    traps.push({
      id: `trap-${traps.length}`,
      ...spot,
      kind: TRAP_FOR_THREAT[threat] ?? "snare",
      threat,
      factSlug: pick.animal.slug,
      caughtSlug: caught && threats.length ? pick.animal.slug : null,
      revealed: false,
      cleared: false,
    });
  }
  return traps;
}

const OPEN_GROUND = new Set(["grass", "sedge", "meadow"]);

/**
 * A new wild animal on open ground, well away from the ranger. Null when no
 * species is out at this hour or no spot was found.
 */
export function spawnCritter(
  map: ZoneMap,
  reachable: ReadonlySet<number>,
  species: readonly ZoneSpecies[],
  ranger: Vec,
  roll: Roll,
  id: string,
): Critter | null {
  const pick = pickSpecies(species, roll);
  if (!pick) return null;
  const tiles = [...reachable];
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const tile = indexToTile(map, tiles[Math.floor(roll() * tiles.length)]);
    if (!OPEN_GROUND.has(tileAt(map, tile.x, tile.y))) continue;
    const spot = tileCenter(tile);
    if (distance(spot, ranger) < CRITTERS.spawnMinDistance) continue;
    return {
      id,
      slug: pick.animal.slug,
      ...spot,
      mood: "wander",
      target: spot,
      timer: 0,
      fade: 0,
      leaving: false,
    };
  }
  return null;
}
