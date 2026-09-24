import type { Animal } from "@/types/animal";
import type {
  AnimalGame,
  EcosystemArcadeConfig,
  EcosystemSpecies,
  GameType,
  PhotoSafariConfig,
  Point,
  Rect,
  RiverRunnerConfig,
} from "@/types/game";

export const GAME_TYPES: GameType[] = [
  "quiz",
  "matching",
  "puzzle",
  "sort",
  "photo-safari",
  "ecosystem-arcade",
  "river-runner",
];
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const text = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const number = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
const positive = (value: unknown): value is number =>
  number(value) && value > 0;
const nonNegative = (value: unknown): value is number =>
  number(value) && value >= 0;
const id = (value: unknown): value is string =>
  text(value) && idPattern.test(value);
export function mediaUrl(value: unknown): value is string {
  if (!text(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}
function sourceUrl(value: unknown): boolean {
  if (!text(value)) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}
const point = (value: unknown): value is Point =>
  isRecord(value) && number(value.x) && number(value.y);
const rect = (value: unknown): value is Rect =>
  point(value) &&
  isRecord(value) &&
  positive(value.width) &&
  positive(value.height);
export const contains = (r: Rect, p: Point, padding = 0) =>
  p.x >= r.x + padding &&
  p.x <= r.x + r.width - padding &&
  p.y >= r.y + padding &&
  p.y <= r.y + r.height - padding;
function unique(items: { id: string }[]) {
  return new Set(items.map((item) => item.id)).size === items.length;
}

/** Validate untrusted Firestore data at the CMS boundary and again at runtime. */
export function parseSafariConfig(value: unknown): PhotoSafariConfig {
  if (!isRecord(value))
    throw new Error("photo-safari: config must be an object");
  for (const key of [
    "width",
    "height",
    "birdWidth",
    "birdHeight",
    "minRatio",
    "maxRatio",
    "scareDelay",
    "calmDelay",
    "walkSpeed",
    "fleeSpeed",
  ])
    if (!positive(value[key])) throw new Error(`photo-safari: invalid ${key}`);
  if (!(
    Number(value.minRatio) < Number(value.maxRatio) &&
    Number(value.maxRatio) < 0.9
  ))
    throw new Error("photo-safari: require 0 < minRatio < maxRatio < 0.9");
  if (!mediaUrl(value.backgroundUrl) || !mediaUrl(value.spriteUrl))
    throw new Error("photo-safari: images must use HTTPS Cloudinary URLs");
  if (
    !Array.isArray(value.frames) ||
    value.frames.length !== 4 ||
    !value.frames.every((f) => rect(f) && f.x >= 0 && f.y >= 0)
  )
    throw new Error("photo-safari: four valid atlas frames required");
  const world: Rect = {
    x: 0,
    y: 0,
    width: Number(value.width),
    height: Number(value.height),
  };
  if (
    !Array.isArray(value.zones) ||
    !value.zones.length ||
    !value.zones.every(
      (z) =>
        rect(z) &&
        isRecord(z) &&
        id(z.id) &&
        text(z.nameVi) &&
        text(z.nameEn) &&
        contains(world, z) &&
        contains(world, { x: z.x + z.width, y: z.y + z.height }),
    )
  )
    throw new Error("photo-safari: invalid habitat zones");
  if (
    !Array.isArray(value.facts) ||
    !value.facts.length ||
    !value.facts.every(
      (f) =>
        isRecord(f) &&
        id(f.id) &&
        text(f.textVi) &&
        text(f.textEn) &&
        sourceUrl(f.sourceUrl),
    )
  )
    throw new Error(
      "photo-safari: bilingual facts with HTTPS sources required",
    );
  if (
    !Array.isArray(value.birds) ||
    value.birds.length < 1 ||
    value.birds.length > 30
  )
    throw new Error("photo-safari: expected 1–30 birds");
  const zones = value.zones as PhotoSafariConfig["zones"];
  const facts = value.facts as PhotoSafariConfig["facts"];
  const padding =
    Math.hypot(Number(value.birdWidth), Number(value.birdHeight)) / 2;
  for (const bird of value.birds) {
    if (
      !isRecord(bird) ||
      !id(bird.id) ||
      !Array.isArray(bird.path) ||
      bird.path.length < 2
    )
      throw new Error(
        "photo-safari: each bird requires an ID and at least two path points",
      );
    const zone = zones.find((z) => z.id === bird.zoneId);
    if (
      !zone ||
      !facts.some((f) => f.id === bird.factId) ||
      !bird.path.every((p) => point(p) && contains(zone, p, padding))
    )
      throw new Error(
        `photo-safari: invalid zone, fact or path for ${bird.id}`,
      );
  }
  const birds = value.birds as PhotoSafariConfig["birds"];
  if (!unique(zones) || !unique(facts) || !unique(birds))
    throw new Error("photo-safari: duplicate IDs");
  return value as unknown as PhotoSafariConfig;
}

const ecosystemRoles = ["prey", "observe", "rival", "hazard"] as const;

function localAssetUrl(value: unknown): value is string {
  return text(value) && value.startsWith("/images/") && !value.includes("..");
}

function ecosystemSpecies(value: unknown): value is EcosystemSpecies {
  return (
    isRecord(value) &&
    id(value.id) &&
    text(value.nameVi) &&
    text(value.nameEn) &&
    text(value.scientificName) &&
    ecosystemRoles.includes(value.role as (typeof ecosystemRoles)[number]) &&
    Number.isInteger(value.spriteIndex) &&
    Number(value.spriteIndex) >= 0 &&
    [1, 2, 3].includes(Number(value.minimumStage)) &&
    nonNegative(value.energy) &&
    nonNegative(value.points) &&
    number(value.balanceImpact) &&
    text(value.factVi) &&
    text(value.factEn) &&
    sourceUrl(value.sourceUrl)
  );
}

export function parseEcosystemArcadeConfig(
  value: unknown,
): EcosystemArcadeConfig {
  if (!isRecord(value))
    throw new Error("ecosystem-arcade: config must be an object");
  if (
    !positive(value.durationSeconds) ||
    Number(value.durationSeconds) > 300 ||
    !positive(value.worldWidth) ||
    !positive(value.worldHeight) ||
    !(mediaUrl(value.arenaImageUrl) || localAssetUrl(value.arenaImageUrl)) ||
    !(mediaUrl(value.atlasImageUrl) || localAssetUrl(value.atlasImageUrl)) ||
    !Number.isInteger(value.atlasColumns) ||
    !positive(value.atlasColumns) ||
    !Number.isInteger(value.atlasRows) ||
    !positive(value.atlasRows) ||
    !Array.isArray(value.playerSpriteIndices) ||
    value.playerSpriteIndices.length !== 3 ||
    !value.playerSpriteIndices.every(
      (entry) => Number.isInteger(entry) && Number(entry) >= 0,
    ) ||
    !Array.isArray(value.stageThresholds) ||
    value.stageThresholds.length !== 2 ||
    !value.stageThresholds.every(positive) ||
    Number(value.stageThresholds[0]) >= Number(value.stageThresholds[1]) ||
    !Number.isInteger(value.adultPreyTarget) ||
    !positive(value.adultPreyTarget) ||
    !Number.isInteger(value.targetDiscoveries) ||
    !positive(value.targetDiscoveries) ||
    !number(value.minimumBalance) ||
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
export function parseRiverRunnerConfig(value: unknown): RiverRunnerConfig {
  if (!isRecord(value)) throw new Error("river-runner: expected config");
  const ranges: Record<keyof RiverRunnerConfig, [number, number]> = {
    initialSpeed: [8, 16],
    maximumSpeed: [16, 32],
    accelerationSeconds: [30, 180],
    spawnIntervalSeconds: [1.4, 3],
    laneChangeSeconds: [0.12, 0.3],
    jumpSeconds: [0.7, 1],
  };
  for (const [key, [min, max]] of Object.entries(ranges)) {
    const field = value[key];
    if (!number(field) || field < min || field > max)
      throw new Error(`river-runner: invalid ${key}`);
  }
  if (
    Number(value.maximumSpeed) < Number(value.initialSpeed) ||
    Number(value.maximumSpeed) > Number(value.initialSpeed) * 2
  )
    throw new Error(
      "river-runner: maximum speed must be between initial and twice initial",
    );
  return value as unknown as RiverRunnerConfig;
}

export function validateGameConfig(game: AnimalGame): void {
  if (game.version !== 1) throw new Error("Unsupported game config version");
  if (game.type === "river-runner") {
    parseRiverRunnerConfig(game.config);
    return;
  }
  if (game.type === "ecosystem-arcade") {
    parseEcosystemArcadeConfig(game.config);
    return;
  }
  if (game.type === "photo-safari") {
    parseSafariConfig(game.config);
    return;
  }
  if (game.type === "quiz") {
    const questions = configArray(game.config.questions);
    if (
      !questions.length ||
      !questions.every(
        (q) =>
          isRecord(q) &&
          text(q.questionVi) &&
          text(q.questionEn) &&
          Array.isArray(q.options) &&
          q.options.length >= 2 &&
          q.options.length <= 4 &&
          q.options.every(
            (o) =>
              isRecord(o) &&
              text(o.textVi) &&
              text(o.textEn) &&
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
          isRecord(p) && [p.leftVi, p.leftEn, p.rightVi, p.rightEn].every(text),
      )
    )
      throw new Error("Invalid matching pairs");
  }
}

export function parseGames(value: unknown): AnimalGame[] {
  if (!Array.isArray(value)) throw new Error("games must be an array");
  const games = value.map((g): AnimalGame => {
    if (
      !isRecord(g) ||
      !id(g.id) ||
      !GAME_TYPES.includes(g.type as GameType) ||
      !Number.isInteger(g.version) ||
      typeof g.enabled !== "boolean" ||
      ![g.titleVi, g.titleEn, g.descriptionVi, g.descriptionEn].every(text) ||
      !isRecord(g.config)
    )
      throw new Error("Invalid game definition");
    // Never accept a legacy flag from CMS: completion identity belongs to the adapter.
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
      // newly published games, without trusting a CMS-supplied legacy flag.
      if (
        old &&
        (old.type === "quiz" || old.type === "matching") &&
        game.id === `legacy-${old.type}` &&
        game.type === old.type &&
        isRecord(old.config) &&
        Object.keys(old.config).length
      ) {
        return { ...game, config: old.config, legacy: true };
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
      legacy: true,
    },
  ];
}

export function hasPlayableGames(animal: Animal): boolean {
  try {
    return getAnimalGames(animal).some((game) => {
      if (
        !game.enabled ||
        ![
          "quiz",
          "matching",
          "photo-safari",
          "ecosystem-arcade",
          "river-runner",
        ].includes(game.type)
      )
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
