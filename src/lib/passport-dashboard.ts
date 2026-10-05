import {
  ACHIEVEMENTS,
  PASSPORT_RANKS,
  type PassportRankId,
  STAMP_SLOTS,
} from "@/data/gamification";
import { isMapProvinceSlug } from "@/data/province-slugs";
import { hasPlayableGames } from "@/lib/animal-games";
import {
  getCountMetrics,
  getEarnedStampKeys,
  parseProgressEvent,
} from "@/lib/gamification";
import type { Animal } from "@/types/animal";
import type {
  AchievementCategory,
  AchievementDefinition,
  AchievementProgress,
  CatalogMetric,
  StampSlot,
} from "@/types/gamification";
import type { Park } from "@/types/park";
import type { RedListStatus, Region } from "@/types/region";

export const PASSPORT_TABS = ["species", "visas", "achievements"] as const;
export type PassportTab = (typeof PASSPORT_TABS)[number];

export const parsePassportTab = (value: string | null | undefined) =>
  PASSPORT_TABS.find((tab) => tab === value) ?? "species";

export const SPECIES_FILTERS = [
  "all",
  "inProgress",
  "complete",
  "mystery",
] as const;
export type SpeciesFilter = (typeof SPECIES_FILTERS)[number];

export const PASSPORT_ACHIEVEMENT_CATEGORIES = [
  "exploration",
  "learning",
  "conservation",
  "community",
] as const satisfies readonly AchievementCategory[];

interface PassportPlace {
  slug: string;
  nameVi: string;
  nameEn: string;
  heroImage: string;
}

export interface PassportAnimal extends PassportPlace {
  redListStatus: RedListStatus;
  hasGames: boolean;
}

export interface PassportRegion extends PassportPlace {
  animalSlugs: string[];
}

export interface PassportPark extends PassportPlace {
  active: boolean;
}

export interface PassportCatalog {
  animals: PassportAnimal[];
  regions: PassportRegion[];
  parks: PassportPark[];
}

/** Narrow Firestore entities to what the passport needs. */
export const toPassportCatalog = (
  animals: readonly Animal[],
  regions: readonly Region[],
  parks: readonly Park[],
): PassportCatalog => ({
  animals: animals.map((animal) => ({
    slug: animal.slug,
    nameVi: animal.nameVi,
    nameEn: animal.nameEn,
    heroImage: animal.heroImage,
    redListStatus: animal.redListStatus,
    hasGames: hasPlayableGames(animal),
  })),
  // Only map provinces can be visited (the map's region sheet is the visa desk).
  regions: regions
    .filter((region) => isMapProvinceSlug(region.slug))
    .map((region) => ({
      slug: region.slug,
      nameVi: region.nameVi,
      nameEn: region.nameEn,
      heroImage: region.heroImage,
      animalSlugs: region.animals.map((animal) => animal.slug),
    })),
  parks: parks.map((park) => ({
    slug: park.slug,
    nameVi: park.nameVi,
    nameEn: park.nameEn,
    heroImage: park.heroImage,
    active: park.status === "active",
  })),
});

export interface SpeciesSlotState {
  slot: StampSlot;
  earned: boolean;
}

export interface SpeciesPage {
  animal: PassportAnimal;
  /** Map provinces where this animal can be found as a pin. */
  regionSlugs: string[];
  revealed: boolean;
  slots: SpeciesSlotState[];
  nextSlot: StampSlot | null;
  earned: number;
  total: number;
  complete: boolean;
}

export interface VisaState<T extends PassportPlace> {
  place: T;
  visited: boolean;
  /** Counted toward completion (coming-soon parks are listed but not counted). */
  counted: boolean;
}

export interface PassportTotals {
  earned: number;
  total: number;
  percent: number;
  complete: boolean;
}

export interface PassportDashboard {
  species: SpeciesPage[];
  parks: VisaState<PassportPark>[];
  regions: VisaState<PassportRegion>[];
  totals: PassportTotals;
  stats: {
    speciesRevealed: number;
    speciesTotal: number;
    stamps: number;
    stampsTotal: number;
    visas: number;
    visasTotal: number;
    achievements: number;
    achievementsTotal: number;
  };
  rank: PassportRankId;
  achievements: AchievementProgress[];
  /** Catalog achievements that are met but not yet recorded as milestones. */
  pendingMilestones: string[];
}

const animalOf = (key: string): string | null => {
  const event = parseProgressEvent(key);

  return event && "animal" in event ? event.animal : null;
};

export const getPassportRank = (
  percent: number,
  complete: boolean,
): PassportRankId => {
  if (complete) return "legend";

  let rank: PassportRankId = "seedling";
  for (const entry of PASSPORT_RANKS) {
    if (entry.id !== "legend" && percent >= entry.minPercent) rank = entry.id;
  }

  return rank;
};

const buildSpeciesPage = (
  animal: PassportAnimal,
  regionSlugs: string[],
  stamps: ReadonlySet<string>,
  revealed: boolean,
): SpeciesPage => {
  const slots: SpeciesSlotState[] = [];

  for (const slot of STAMP_SLOTS) {
    const earned = stamps.has(`${slot}:${animal.slug}`);
    const applies =
      slot === "discover"
        ? regionSlugs.length > 0
        : slot === "game"
          ? animal.hasGames
          : true;

    // An earned slot always shows, even if the catalog no longer supports it.
    if (applies || earned) slots.push({ slot, earned });
  }

  const earned = slots.filter((slot) => slot.earned).length;

  return {
    animal,
    regionSlugs,
    revealed,
    slots,
    nextSlot: slots.find((slot) => !slot.earned)?.slot ?? null,
    earned,
    total: slots.length,
    complete: slots.length > 0 && earned === slots.length,
  };
};

const compareSpecies = (left: SpeciesPage, right: SpeciesPage): number => {
  if (left.revealed !== right.revealed) return left.revealed ? -1 : 1;
  const ratio = (page: SpeciesPage) =>
    page.total ? page.earned / page.total : 0;
  const byRatio = ratio(right) - ratio(left);
  if (byRatio !== 0) return byRatio;
  return left.animal.slug < right.animal.slug ? -1 : 1;
};

const buildSpeciesPages = (
  events: readonly string[],
  catalog: PassportCatalog,
): SpeciesPage[] => {
  const stamps = getEarnedStampKeys(events);
  const mentioned = new Set(
    events.map(animalOf).filter((slug): slug is string => slug !== null),
  );
  const regionsByAnimal = new Map<string, string[]>();
  for (const region of catalog.regions) {
    for (const animalSlug of region.animalSlugs) {
      regionsByAnimal.set(animalSlug, [
        ...(regionsByAnimal.get(animalSlug) ?? []),
        region.slug,
      ]);
    }
  }

  return catalog.animals
    .map((animal) =>
      buildSpeciesPage(
        animal,
        regionsByAnimal.get(animal.slug) ?? [],
        stamps,
        mentioned.has(animal.slug),
      ),
    )
    .sort(compareSpecies);
};

/** Count rules read event metrics; catalog rules stay unlocked once claimed. */
const buildAchievements = (
  events: readonly string[],
  eventSet: ReadonlySet<string>,
  catalogProgress: (
    metric: CatalogMetric,
    ruleTarget: number,
  ) => [current: number, target: number],
) => {
  const metrics = getCountMetrics(events);
  const pendingMilestones: string[] = [];

  const achievements = ACHIEVEMENTS.map((definition): AchievementProgress => {
    const { rule } = definition;

    if (rule.kind === "count") {
      const current = metrics[rule.metric];
      return {
        definition,
        current,
        target: rule.target,
        unlocked: current >= rule.target,
      };
    }

    const [current, target] = catalogProgress(rule.metric, rule.target);
    // A target over an empty catalog never unlocks.
    const met = target > 0 && current >= target;
    const claimed = eventSet.has(`milestone:${definition.id}`);
    if (met && !claimed) pendingMilestones.push(definition.id);

    return { definition, current, target, unlocked: met || claimed };
  });

  return { achievements, pendingMilestones };
};

export const buildPassportDashboard = (
  events: readonly string[],
  catalog: PassportCatalog,
): PassportDashboard => {
  const eventSet = new Set(events);
  const species = buildSpeciesPages(events, catalog);

  const parks = catalog.parks.map((park) => ({
    place: park,
    visited: eventSet.has(`park:${park.slug}`),
    counted: park.active,
  }));
  const regions = catalog.regions.map((region) => ({
    place: region,
    visited: eventSet.has(`region:${region.slug}`),
    counted: true,
  }));
  const countedVisas = [...parks, ...regions].filter((visa) => visa.counted);

  const stampsEarned = species.reduce((sum, page) => sum + page.earned, 0);
  const stampsTotal = species.reduce((sum, page) => sum + page.total, 0);
  const visasEarned = countedVisas.filter((visa) => visa.visited).length;
  const earned = stampsEarned + visasEarned;
  const total = stampsTotal + countedVisas.length;
  const complete = total > 0 && earned === total;
  const totals: PassportTotals = {
    earned,
    total,
    percent: total ? Math.floor((earned * 100) / total) : 0,
    complete,
  };

  const activeParks = parks.filter((visa) => visa.counted);
  const visitedCount = (visas: { visited: boolean }[]) =>
    visas.filter((visa) => visa.visited).length;
  // "Visit all" targets come from the catalog size.
  const { achievements, pendingMilestones } = buildAchievements(
    events,
    eventSet,
    (metric, ruleTarget) => {
      switch (metric) {
        case "completeSpeciesPages":
          return [species.filter((page) => page.complete).length, ruleTarget];
        case "visitedAllRegions":
          return [visitedCount(regions), regions.length];
        case "visitedAllParks":
          return [visitedCount(activeParks), activeParks.length];
        case "completionPercent":
          return [totals.percent, ruleTarget];
      }
    },
  );

  return {
    species,
    parks,
    regions,
    totals,
    stats: {
      speciesRevealed: species.filter((page) => page.revealed).length,
      speciesTotal: species.length,
      stamps: stampsEarned,
      stampsTotal,
      visas: visasEarned,
      visasTotal: countedVisas.length,
      achievements: achievements.filter((item) => item.unlocked).length,
      achievementsTotal: achievements.length,
    },
    rank: getPassportRank(totals.percent, complete),
    achievements,
    pendingMilestones,
  };
};

export const filterSpecies = (
  species: readonly SpeciesPage[],
  filter: SpeciesFilter,
): SpeciesPage[] =>
  species.filter((page) => {
    switch (filter) {
      case "all":
        return true;
      case "inProgress":
        return page.revealed && !page.complete;
      case "complete":
        return page.complete;
      case "mystery":
        return !page.revealed;
    }
  });

export type PassportAchievementGroups = Record<
  AchievementCategory,
  AchievementProgress[]
>;

export const groupAchievements = (
  achievements: readonly AchievementProgress[],
): PassportAchievementGroups => {
  const groups: PassportAchievementGroups = {
    exploration: [],
    learning: [],
    conservation: [],
    community: [],
  };

  for (const achievement of achievements) {
    groups[achievement.definition.category].push(achievement);
  }

  return groups;
};

export interface PassportShareSummary {
  rank: PassportRankId;
  percent: number;
  speciesRevealed: number;
  stamps: number;
  visas: number;
  achievements: number;
  highlights: AchievementDefinition[];
}

const RARITY_ORDER = { epic: 0, rare: 1, common: 2 } as const;

/**
 * Top unlocked achievements for the share card: featured first, then rarer,
 * then definition order. (Events are a set, so "most recent" is unknown.)
 */
export const buildPassportShareSummary = (
  dashboard: PassportDashboard,
  limit = 3,
): PassportShareSummary => ({
  rank: dashboard.rank,
  percent: dashboard.totals.percent,
  speciesRevealed: dashboard.stats.speciesRevealed,
  stamps: dashboard.stats.stamps,
  visas: dashboard.stats.visas,
  achievements: dashboard.stats.achievements,
  highlights: dashboard.achievements
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.unlocked)
    .sort(
      (left, right) =>
        Number(!!right.item.definition.featured) -
          Number(!!left.item.definition.featured) ||
        RARITY_ORDER[left.item.definition.rarity] -
          RARITY_ORDER[right.item.definition.rarity] ||
        left.index - right.index,
    )
    .slice(0, limit)
    .map(({ item }) => item.definition),
});
