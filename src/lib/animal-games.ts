import {
  isFiniteNumber,
  isPositive,
  isRecord,
  isSlug,
  isText,
} from "@/lib/guards";
import { parseTypingGameConfig } from "@/lib/typing-game";
import type { Animal } from "@/types/animal";
import {
  type AnimalGame,
  CRANE_TRIGGERS,
  type CraneScenery,
  type EcosystemArcadeConfig,
  type EcosystemSpecies,
  type ForestGuardianConfig,
  type GameCard,
  type GameType,
  type MigrationJourneyConfig,
  OTTER_TRIGGERS,
  type Takeaway,
} from "@/types/game";

export const GAME_TYPES: GameType[] = [
  "path-home",
  "habitat-builder",
  "typing",
  "quiz",
  "matching",
  "puzzle",
  "sort",
  "ecosystem-arcade",
  "migration-journey",
  "forest-guardian",
];
/** Types with a renderer in `GameRouter`; puzzle and sort are not built yet. */
const PLAYABLE_GAME_TYPES: readonly GameType[] = [
  "path-home",
  "habitat-builder",
  "typing",
  "quiz",
  "matching",
  "ecosystem-arcade",
  "migration-journey",
  "forest-guardian",
];
/** Removed mechanics: entries still in Firestore are skipped, not fatal. */
export const RETIRED_GAME_TYPES = ["photo-safari", "river-runner"];
const nonNegative = (value: unknown): value is number =>
  isFiniteNumber(value) && value >= 0;
export function mediaUrl(value: unknown): value is string {
  if (!isText(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}
function sourceUrl(value: unknown): boolean {
  if (!isText(value)) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}
function unique(items: { id: string }[]) {
  return new Set(items.map((item) => item.id)).size === items.length;
}

const ecosystemRoles = ["prey", "observe", "rival", "hazard"] as const;

function localAssetUrl(value: unknown): value is string {
  return isText(value) && value.startsWith("/images/") && !value.includes("..");
}

function ecosystemSpecies(value: unknown): value is EcosystemSpecies {
  return (
    isRecord(value) &&
    isSlug(value.id) &&
    isText(value.nameVi) &&
    isText(value.nameEn) &&
    isText(value.scientificName) &&
    ecosystemRoles.includes(value.role as (typeof ecosystemRoles)[number]) &&
    Number.isInteger(value.spriteIndex) &&
    Number(value.spriteIndex) >= 0 &&
    [1, 2, 3].includes(Number(value.minimumStage)) &&
    nonNegative(value.energy) &&
    nonNegative(value.points) &&
    isFiniteNumber(value.balanceImpact) &&
    isText(value.factVi) &&
    isText(value.factEn) &&
    sourceUrl(value.sourceUrl)
  );
}

export function parseEcosystemArcadeConfig(
  value: unknown,
): EcosystemArcadeConfig {
  if (!isRecord(value))
    throw new Error("ecosystem-arcade: config must be an object");
  if (
    !isPositive(value.durationSeconds) ||
    Number(value.durationSeconds) > 300 ||
    !isPositive(value.worldWidth) ||
    !isPositive(value.worldHeight) ||
    !(mediaUrl(value.arenaImageUrl) || localAssetUrl(value.arenaImageUrl)) ||
    !(mediaUrl(value.atlasImageUrl) || localAssetUrl(value.atlasImageUrl)) ||
    !Number.isInteger(value.atlasColumns) ||
    !isPositive(value.atlasColumns) ||
    !Number.isInteger(value.atlasRows) ||
    !isPositive(value.atlasRows) ||
    !Array.isArray(value.playerSpriteIndices) ||
    value.playerSpriteIndices.length !== 3 ||
    !value.playerSpriteIndices.every(
      (entry) => Number.isInteger(entry) && Number(entry) >= 0,
    ) ||
    !Array.isArray(value.stageThresholds) ||
    value.stageThresholds.length !== 2 ||
    !value.stageThresholds.every(isPositive) ||
    Number(value.stageThresholds[0]) >= Number(value.stageThresholds[1]) ||
    !Number.isInteger(value.adultPreyTarget) ||
    !isPositive(value.adultPreyTarget) ||
    !Number.isInteger(value.targetDiscoveries) ||
    !isPositive(value.targetDiscoveries) ||
    !isFiniteNumber(value.minimumBalance) ||
    Number(value.minimumBalance) < 0 ||
    Number(value.minimumBalance) > 100 ||
    !Array.isArray(value.species) ||
    value.species.length < 4 ||
    value.species.length > 20 ||
    !value.species.every(ecosystemSpecies) ||
    !unique(value.species as EcosystemSpecies[])
  )
    throw new Error("ecosystem-arcade: invalid configuration");
  const cellCount = Number(value.atlasColumns) * Number(value.atlasRows);
  const spriteIndices = [
    ...(value.playerSpriteIndices as number[]),
    ...(value.species as EcosystemSpecies[]).map((entry) => entry.spriteIndex),
  ];
  if (spriteIndices.some((entry) => entry >= cellCount))
    throw new Error("ecosystem-arcade: sprite index outside atlas");
  if (Number(value.targetDiscoveries) > value.species.length)
    throw new Error("ecosystem-arcade: discovery target exceeds species");
  return value as unknown as EcosystemArcadeConfig;
}

export function configArray(value: unknown): unknown[] {
  if (typeof value === "string") {
    try {
      return configArray(JSON.parse(value));
    } catch {
      return [];
    }
  }
  if (Array.isArray(value)) return value;
  if (isRecord(value) && Object.keys(value).every((key) => /^\d+$/.test(key)))
    return Object.entries(value)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([, v]) => v);
  return [];
}
const integerIn = (value: unknown, min: number, max: number) =>
  Number.isInteger(value) && Number(value) >= min && Number(value) <= max;
const numberIn = (value: unknown, min: number, max: number) =>
  isFiniteNumber(value) && value >= min && value <= max;
const records = (value: unknown) => configArray(value).filter(isRecord);
/** Cards are read mid-game, so the sentence must stay short. */
export const MAX_CARD_TEXT = 200;
const shortText = (value: unknown): value is string =>
  isText(value) && value.length <= MAX_CARD_TEXT;
const optionalId = (value: unknown) =>
  value === undefined || value === null || value === "" || isSlug(value);

function parseCards(
  value: unknown,
  triggers: readonly string[],
  game: string,
): GameCard[] {
  const cards = records(value).map((c) => ({
    id: c.id,
    trigger: isText(c.trigger) ? c.trigger : undefined,
    titleVi: c.titleVi,
    titleEn: c.titleEn,
    textVi: c.textVi,
    textEn: c.textEn,
    sourceUrl: c.sourceUrl,
  }));
  if (
    !cards.length ||
    !cards.every(
      (c) =>
        isSlug(c.id) &&
        (c.trigger === undefined || triggers.includes(String(c.trigger))) &&
        isText(c.titleVi) &&
        isText(c.titleEn) &&
        shortText(c.textVi) &&
        shortText(c.textEn) &&
        sourceUrl(c.sourceUrl),
    )
  )
    throw new Error(
      `${game}: every card needs a known trigger, short bilingual text and an HTTPS source`,
    );
  const parsed = cards as GameCard[];
  if (!unique(parsed)) throw new Error(`${game}: duplicate card IDs`);
  const used = parsed.flatMap((c) => c.trigger ?? []);
  if (new Set(used).size !== used.length)
    throw new Error(`${game}: one card per trigger`);
  return parsed;
}

function parseTakeaways(value: unknown, game: string): Takeaway[] {
  const takeaways = records(value).map((t) => ({
    id: t.id,
    textVi: t.textVi,
    textEn: t.textEn,
  }));
  if (
    !takeaways.length ||
    !takeaways.every(
      (t) => isSlug(t.id) && isText(t.textVi) && isText(t.textEn),
    )
  )
    throw new Error(`${game}: invalid takeaways`);
  const parsed = takeaways as Takeaway[];
  if (!unique(parsed)) throw new Error(`${game}: duplicate takeaway IDs`);
  return parsed;
}

const sceneries: CraneScenery[] = [
  "forest",
  "floodplain",
  "river",
  "grassland",
];
const density = (value: unknown) => numberIn(value, 0, 1);

/**
 * Shared stage rules for the adventure games: 1–8 stages, unique slugs,
 * bilingual names, 15–120 s, and an optional card that must exist.
 * `fields` lists the game-specific keys; `check` validates them.
 */
function parseStages<T>(
  value: unknown,
  game: string,
  cards: GameCard[],
  fields: readonly string[],
  check: (stage: Record<string, unknown>) => boolean,
): T[] {
  const cardIds = new Set(cards.map((c) => c.id));
  const stages = records(value).map((s) => ({
    id: s.id,
    nameVi: s.nameVi,
    nameEn: s.nameEn,
    seconds: s.seconds,
    ...Object.fromEntries(fields.map((field) => [field, s[field]])),
    cardId: isText(s.cardId) ? s.cardId : undefined,
  }));
  if (
    stages.length < 1 ||
    stages.length > 8 ||
    !stages.every(
      (s) =>
        isSlug(s.id) &&
        isText(s.nameVi) &&
        isText(s.nameEn) &&
        numberIn(s.seconds, 15, 120) &&
        optionalId(s.cardId) &&
        (s.cardId === undefined || cardIds.has(String(s.cardId))) &&
        check(s),
    )
  )
    throw new Error(`${game}: invalid stage`);
  if (!unique(stages as { id: string }[]))
    throw new Error(`${game}: duplicate stage IDs`);
  return stages as T[];
}

export function parseMigrationJourneyConfig(
  value: unknown,
): MigrationJourneyConfig {
  const game = "migration-journey";
  if (!isRecord(value)) throw new Error(`${game}: config must be an object`);
  const cards = parseCards(value.cards, CRANE_TRIGGERS, game);
  if (
    !integerIn(value.flockSize, 2, 20) ||
    !integerIn(value.minSurvivors, 1, Number(value.flockSize))
  )
    throw new Error(`${game}: invalid flock size or survivors`);
  const stages = parseStages<MigrationJourneyConfig["stages"][number]>(
    value.stages,
    game,
    cards,
    ["scenery", "powerLines", "poisonFields", "dryWetlands", "sedgeFields"],
    (s) =>
      sceneries.includes(s.scenery as CraneScenery) &&
      [s.powerLines, s.poisonFields, s.dryWetlands].every(density) &&
      numberIn(s.sedgeFields, 0.1, 1),
  );
  return {
    flockSize: value.flockSize,
    minSurvivors: value.minSurvivors,
    stages,
    cards,
    takeaways: parseTakeaways(value.takeaways, game),
  } as MigrationJourneyConfig;
}

export function parseForestGuardianConfig(
  value: unknown,
): ForestGuardianConfig {
  const game = "forest-guardian";
  if (!isRecord(value)) throw new Error(`${game}: config must be an object`);
  const cards = parseCards(value.cards, OTTER_TRIGGERS, game);
  if (!integerIn(value.hearts, 1, 9))
    throw new Error(`${game}: invalid hearts`);
  const stages = parseStages<ForestGuardianConfig["stages"][number]>(
    value.stages,
    game,
    cards,
    ["season", "fishGoal", "traps", "poachers", "smoke"],
    (s) =>
      (s.season === "wet" || s.season === "dry") &&
      integerIn(s.fishGoal, 1, 30) &&
      [s.traps, s.poachers, s.smoke].every(density),
  );
  return {
    hearts: value.hearts,
    stages,
    cards,
    takeaways: parseTakeaways(value.takeaways, game),
  } as ForestGuardianConfig;
}

export function validateGameConfig(game: AnimalGame): void {
  if (game.version !== 1) throw new Error("Unsupported game config version");
  if (game.type === "path-home" || game.type === "habitat-builder") {
    if (!isRecord(game.config)) throw new Error("Invalid scaffold config");
    return;
  }
  if (game.type === "typing") {
    parseTypingGameConfig(game.config);
    return;
  }
  if (game.type === "migration-journey") {
    parseMigrationJourneyConfig(game.config);
    return;
  }
  if (game.type === "forest-guardian") {
    parseForestGuardianConfig(game.config);
    return;
  }
  if (game.type === "ecosystem-arcade") {
    parseEcosystemArcadeConfig(game.config);
    return;
  }
  if (game.type === "quiz") {
    const questions = configArray(game.config.questions);
    if (
      !questions.length ||
      !questions.every(
        (q) =>
          isRecord(q) &&
          isText(q.questionVi) &&
          isText(q.questionEn) &&
          Array.isArray(q.options) &&
          q.options.length >= 2 &&
          q.options.length <= 4 &&
          q.options.every(
            (o) =>
              isRecord(o) &&
              isText(o.textVi) &&
              isText(o.textEn) &&
              typeof o.correct === "boolean",
          ) &&
          q.options.filter((o) => isRecord(o) && o.correct).length === 1,
      )
    )
      throw new Error("Invalid quiz questions");
  }
  if (game.type === "matching") {
    const pairs = configArray(game.config.pairs);
    if (
      !pairs.length ||
      !pairs.every(
        (p) =>
          isRecord(p) &&
          [p.leftVi, p.leftEn, p.rightVi, p.rightEn].every(isText),
      )
    )
      throw new Error("Invalid matching pairs");
  }
}

export function parseGames(value: unknown): AnimalGame[] {
  if (!Array.isArray(value)) throw new Error("games must be an array");
  const current = value.filter(
    (g) => !(isRecord(g) && RETIRED_GAME_TYPES.includes(String(g.type))),
  );
  const games = current.map((g): AnimalGame => {
    if (
      !isRecord(g) ||
      !isSlug(g.id) ||
      !GAME_TYPES.includes(g.type as GameType) ||
      !Number.isInteger(g.version) ||
      typeof g.enabled !== "boolean" ||
      ![g.titleVi, g.titleEn, g.descriptionVi, g.descriptionEn].every(isText) ||
      !isRecord(g.config)
    )
      throw new Error("Invalid game definition");
    return {
      id: g.id,
      type: g.type as GameType,
      version: Number(g.version),
      enabled: g.enabled,
      titleVi: String(g.titleVi),
      titleEn: String(g.titleEn),
      descriptionVi: String(g.descriptionVi),
      descriptionEn: String(g.descriptionEn),
      config: g.config,
    };
  });
  if (!unique(games)) throw new Error("Duplicate game IDs");
  return games;
}

export function getAnimalGames(animal: Animal): AnimalGame[] {
  const old = animal.miniGame;
  if (animal.games !== undefined && animal.games !== null) {
    return parseGames(animal.games).map((game) => {
      // Reserved adapter IDs allow a legacy quiz to remain accessible alongside
      // newly published games.
      if (
        old &&
        (old.type === "quiz" || old.type === "matching") &&
        game.id === `legacy-${old.type}` &&
        game.type === old.type &&
        isRecord(old.config) &&
        Object.keys(old.config).length
      ) {
        return { ...game, config: old.config };
      }
      return game;
    });
  }
  if (
    !old ||
    !isRecord(old.config) ||
    !Object.keys(old.config).length ||
    !GAME_TYPES.includes(old.type)
  )
    return [];
  return [
    {
      id: `legacy-${old.type}`,
      type: old.type,
      version: 1,
      enabled: true,
      titleVi: animal.nameVi,
      titleEn: animal.nameEn,
      descriptionVi: "",
      descriptionEn: "",
      config: old.config,
    },
  ];
}

export function hasPlayableGames(animal: Animal): boolean {
  try {
    return getAnimalGames(animal).some((game) => {
      if (!game.enabled || !PLAYABLE_GAME_TYPES.includes(game.type))
        return false;
      try {
        validateGameConfig(game);
        return true;
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}
