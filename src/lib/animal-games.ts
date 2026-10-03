import type { Animal } from "@/types/animal";
import type {
  AnimalGame,
  EcosystemArcadeConfig,
  EcosystemSpecies,
  ForestGuardianConfig,
  GameFact,
  GameType,
  GuardianActionId,
  KnowledgeQuestion,
  MigrationJourneyConfig,
  MigrationRoute,
  Takeaway,
} from "@/types/game";

export const GAME_TYPES: GameType[] = [
  "quiz",
  "matching",
  "puzzle",
  "sort",
  "ecosystem-arcade",
  "migration-journey",
  "forest-guardian",
];
/** Removed mechanics: entries still in Firestore are skipped, not fatal. */
export const RETIRED_GAME_TYPES = ["photo-safari", "river-runner"];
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
function unique(items: { id: string }[]) {
  return new Set(items.map((item) => item.id)).size === items.length;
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
const integerIn = (value: unknown, min: number, max: number) =>
  Number.isInteger(value) && Number(value) >= min && Number(value) <= max;
const numberIn = (value: unknown, min: number, max: number) =>
  number(value) && value >= min && value <= max;
const records = (value: unknown) => configArray(value).filter(isRecord);

function parseFacts(value: unknown, game: string): GameFact[] {
  const facts = records(value).map((f) => ({
    id: f.id,
    textVi: f.textVi,
    textEn: f.textEn,
    sourceUrl: f.sourceUrl,
  }));
  if (
    !facts.length ||
    !facts.every(
      (f) =>
        id(f.id) && text(f.textVi) && text(f.textEn) && sourceUrl(f.sourceUrl),
    )
  )
    throw new Error(
      `${game}: every fact needs bilingual text and an HTTPS source`,
    );
  const parsed = facts as GameFact[];
  if (!unique(parsed)) throw new Error(`${game}: duplicate fact IDs`);
  return parsed;
}

function parseQuestions(value: unknown, game: string): KnowledgeQuestion[] {
  const questions = records(value).map((q) => ({
    questionVi: q.questionVi,
    questionEn: q.questionEn,
    factRevealVi: q.factRevealVi,
    factRevealEn: q.factRevealEn,
    options: records(q.options).map((o) => ({
      textVi: o.textVi,
      textEn: o.textEn,
      correct: o.correct,
    })),
  }));
  if (
    questions.length < 1 ||
    questions.length > 10 ||
    !questions.every(
      (q) =>
        [q.questionVi, q.questionEn, q.factRevealVi, q.factRevealEn].every(
          text,
        ) &&
        q.options.length >= 2 &&
        q.options.length <= 4 &&
        q.options.every(
          (o) =>
            text(o.textVi) && text(o.textEn) && typeof o.correct === "boolean",
        ) &&
        q.options.filter((o) => o.correct).length === 1,
    )
  )
    throw new Error(`${game}: invalid knowledge-check questions`);
  return questions as KnowledgeQuestion[];
}

function parseTakeaways(value: unknown, game: string): Takeaway[] {
  const takeaways = records(value).map((t) => ({
    id: t.id,
    textVi: t.textVi,
    textEn: t.textEn,
  }));
  if (
    !takeaways.length ||
    !takeaways.every((t) => id(t.id) && text(t.textVi) && text(t.textEn))
  )
    throw new Error(`${game}: invalid takeaways`);
  const parsed = takeaways as Takeaway[];
  if (!unique(parsed)) throw new Error(`${game}: duplicate takeaway IDs`);
  return parsed;
}

/** Days of the shortest route between two stops, or Infinity when unreachable. */
export function shortestRouteDays(
  routes: MigrationRoute[],
  from: string,
  to: string,
): number {
  const best = new Map([[from, 0]]);
  const queue = [from];
  while (queue.length) {
    const current = queue.shift()!;
    for (const route of routes) {
      const next =
        route.from === current
          ? route.to
          : route.to === current
            ? route.from
            : undefined;
      if (!next) continue;
      const days = best.get(current)! + route.days;
      if (days < (best.get(next) ?? Infinity)) {
        best.set(next, days);
        queue.push(next);
      }
    }
  }
  return best.get(to) ?? Infinity;
}

export function parseMigrationJourneyConfig(
  value: unknown,
): MigrationJourneyConfig {
  const game = "migration-journey";
  if (!isRecord(value)) throw new Error(`${game}: config must be an object`);
  const facts = parseFacts(value.facts, game);
  const factIds = new Set(facts.map((f) => f.id));
  const flockSize = value.flockSize;
  if (
    !integerIn(flockSize, 2, 50) ||
    !integerIn(value.minSurvivors, 1, Number(flockSize)) ||
    !integerIn(value.days, 1, 60)
  )
    throw new Error(`${game}: invalid flock size, survivors or days`);
  const threats = records(value.threats).map((t) => ({
    id: t.id,
    nameVi: t.nameVi,
    nameEn: t.nameEn,
    risk: t.risk,
    loss: t.loss,
    factId: t.factId,
  }));
  if (
    !threats.every(
      (t) =>
        id(t.id) &&
        text(t.nameVi) &&
        text(t.nameEn) &&
        numberIn(t.risk, 0, 1) &&
        integerIn(t.loss, 1, Number(flockSize)) &&
        factIds.has(String(t.factId)),
    )
  )
    throw new Error(`${game}: invalid threat`);
  const threatIds = new Set(threats.map((t) => String(t.id)));
  const stops = records(value.stops).map((stop) => ({
    id: stop.id,
    nameVi: stop.nameVi,
    nameEn: stop.nameEn,
    x: stop.x,
    y: stop.y,
    food: stop.food,
    water: stop.water,
    threatIds: configArray(stop.threatIds),
    factId: stop.factId,
  }));
  if (
    stops.length < 3 ||
    stops.length > 20 ||
    !stops.every(
      (stop) =>
        id(stop.id) &&
        text(stop.nameVi) &&
        text(stop.nameEn) &&
        numberIn(stop.x, 0, 100) &&
        numberIn(stop.y, 0, 100) &&
        integerIn(stop.food, 0, 3) &&
        integerIn(stop.water, 0, 3) &&
        stop.threatIds.every((t) => threatIds.has(String(t))) &&
        factIds.has(String(stop.factId)),
    )
  )
    throw new Error(`${game}: invalid stop`);
  const stopIds = new Set(stops.map((stop) => String(stop.id)));
  const routes = records(value.routes).map((r) => ({
    from: r.from,
    to: r.to,
    days: r.days,
  }));
  if (
    !routes.length ||
    !routes.every(
      (r) =>
        stopIds.has(String(r.from)) &&
        stopIds.has(String(r.to)) &&
        r.from !== r.to &&
        integerIn(r.days, 1, 20),
    )
  )
    throw new Error(`${game}: invalid route`);
  const config = {
    startId: value.startId,
    goalId: value.goalId,
    flockSize,
    minSurvivors: value.minSurvivors,
    days: value.days,
    stops,
    routes,
    threats,
    facts,
    questions: parseQuestions(value.questions, game),
    takeaways: parseTakeaways(value.takeaways, game),
  } as MigrationJourneyConfig;
  if (!unique(config.stops) || !unique(config.threats))
    throw new Error(`${game}: duplicate IDs`);
  if (
    !stopIds.has(String(config.startId)) ||
    !stopIds.has(String(config.goalId)) ||
    config.startId === config.goalId
  )
    throw new Error(`${game}: invalid start or goal`);
  // Every stop must stay winnable, so a detour can never trap the flock.
  for (const stop of config.stops)
    if (shortestRouteDays(config.routes, stop.id, config.goalId) === Infinity)
      throw new Error(`${game}: ${stop.id} cannot reach the goal`);
  if (
    shortestRouteDays(config.routes, config.startId, config.goalId) >
    config.days
  )
    throw new Error(`${game}: the goal is out of reach within the season`);
  return config;
}

const guardianActions: GuardianActionId[] = [
  "patrol",
  "water",
  "outreach",
  "camera",
  "restore",
];

export function parseForestGuardianConfig(
  value: unknown,
): ForestGuardianConfig {
  const game = "forest-guardian";
  if (!isRecord(value)) throw new Error(`${game}: config must be an object`);
  const facts = parseFacts(value.facts, game);
  const factIds = new Set(facts.map((f) => f.id));
  const seasons = configArray(value.seasons);
  if (
    !integerIn(value.turns, 2, 20) ||
    !integerIn(value.actionPoints, 1, 10) ||
    !seasons.length ||
    !seasons.every((s) => s === "dry" || s === "wet") ||
    !numberIn(value.targetHabitat, 0, 100) ||
    !integerIn(value.targetOtters, 1, 200)
  )
    throw new Error(`${game}: invalid turns, seasons or targets`);
  const zones = records(value.zones).map((z) => ({
    id: z.id,
    nameVi: z.nameVi,
    nameEn: z.nameEn,
    x: z.x,
    y: z.y,
    habitat: z.habitat,
    fireRisk: z.fireRisk,
    pressure: z.pressure,
    snares: z.snares,
    otters: z.otters,
    factId: z.factId,
  }));
  if (
    zones.length < 2 ||
    zones.length > 12 ||
    !zones.every(
      (z) =>
        id(z.id) &&
        text(z.nameVi) &&
        text(z.nameEn) &&
        numberIn(z.x, 0, 100) &&
        numberIn(z.y, 0, 100) &&
        [z.habitat, z.fireRisk, z.pressure].every((v) => numberIn(v, 0, 100)) &&
        integerIn(z.snares, 0, 5) &&
        integerIn(z.otters, 0, 20) &&
        factIds.has(String(z.factId)),
    )
  )
    throw new Error(`${game}: invalid zone`);
  const actions = records(value.actions).map((a) => ({
    id: a.id,
    cost: a.cost,
    factId: a.factId,
  }));
  if (
    actions.length !== guardianActions.length ||
    !guardianActions.every((action) => actions.some((a) => a.id === action)) ||
    !actions.every(
      (a) =>
        integerIn(a.cost, 1, Number(value.actionPoints)) &&
        factIds.has(String(a.factId)),
    )
  )
    throw new Error(`${game}: configure each action once`);
  const config = {
    turns: value.turns,
    actionPoints: value.actionPoints,
    seasons,
    targetOtters: value.targetOtters,
    targetHabitat: value.targetHabitat,
    zones,
    actions,
    facts,
    questions: parseQuestions(value.questions, game),
    takeaways: parseTakeaways(value.takeaways, game),
  } as ForestGuardianConfig;
  if (!unique(config.zones)) throw new Error(`${game}: duplicate zone IDs`);
  const otters = config.zones.reduce((sum, z) => sum + z.otters, 0);
  if (!otters || config.targetOtters > otters * 2)
    throw new Error(`${game}: otter target out of reach`);
  return config;
}

export function validateGameConfig(game: AnimalGame): void {
  if (game.version !== 1) throw new Error("Unsupported game config version");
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
  const current = value.filter(
    (g) => !(isRecord(g) && RETIRED_GAME_TYPES.includes(String(g.type))),
  );
  const games = current.map((g): AnimalGame => {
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
          "ecosystem-arcade",
          "migration-journey",
          "forest-guardian",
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
