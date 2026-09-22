import type { Animal } from "@/types/animal";
import type {
  AnimalGame,
  GameType,
  PhotoSafariConfig,
  Point,
  Rect,
} from "@/types/game";

export const GAME_TYPES: GameType[] = [
  "quiz",
  "matching",
  "puzzle",
  "sort",
  "photo-safari",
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
export function validateGameConfig(game: AnimalGame): void {
  if (game.version !== 1) throw new Error("Unsupported game config version");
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
  if (animal.games !== undefined && animal.games !== null)
    return parseGames(animal.games);
  const old = animal.miniGame;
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
        !["quiz", "matching", "photo-safari"].includes(game.type)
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
