import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { FieldValue } from "firebase-admin/firestore";

import { buildOtterGuardianGame } from "../src/data/otter-guardian-game";
import { buildSarusMigrationGame } from "../src/data/sarus-migration-game";
import {
  parseGames,
  RETIRED_GAME_TYPES,
  validateGameConfig,
} from "../src/lib/animal-games";
import { getAdminDb } from "../src/lib/firebase-admin";
import { isRecord } from "../src/lib/guards";
import type { AnimalGame } from "../src/types/game";

/**
 * Publishes the crane and otter adventure games: removes retired
 * photo-safari / river-runner entries and adds the game, or replaces an
 * existing entry with the same ID (keeping its `enabled` flag). Other games
 * (including legacy-quiz) and miniGame are preserved.
 */
const targets: {
  slug: string;
  scientificName: string;
  build: () => AnimalGame;
}[] = [
  {
    slug: "seu-dau-do",
    scientificName: "Antigone antigone",
    build: buildSarusMigrationGame,
  },
  {
    slug: "rai-ca-long-mui",
    scientificName: "Lutra sumatrana",
    build: buildOtterGuardianGame,
  },
];
const fields = ["games", "gameDrafts"] as const;
const directory = resolve(".cache/adventure-games");
const mode = process.argv[2] ?? "--inspect";

const withoutRetired = (value: unknown) =>
  Array.isArray(value)
    ? value.filter(
        (entry) =>
          !(isRecord(entry) && RETIRED_GAME_TYPES.includes(String(entry.type))),
      )
    : value;

async function main() {
  if (!["--inspect", "--publish", "--restore"].includes(mode))
    throw new Error("Use --inspect, --publish or --restore BACKUP_PATH");
  if (mode === "--restore") return restore(process.argv[3]);
  const db = getAdminDb();
  for (const target of targets) {
    const ref = db.collection("animals").doc(target.slug);
    const snapshot = await ref.get();
    if (
      !snapshot.exists ||
      snapshot.get("scientificName") !== target.scientificName
    )
      throw new Error(`Expected the existing ${target.slug} document`);
    const game = target.build();
    validateGameConfig(game);
    const before = Object.fromEntries(
      fields.map((field) => [field, snapshot.get(field) ?? null]),
    );
    if (mode === "--inspect") {
      console.log(JSON.stringify({ path: ref.path, ...before }, null, 2));
      continue;
    }
    const current = withoutRetired(snapshot.get("games"));
    const games = current == null ? [] : parseGames(current);
    const existing = games.find((entry) => entry.id === game.id);
    const update: Record<string, unknown> = {
      games: existing
        ? games.map((entry) =>
            entry.id === game.id ? { ...game, enabled: entry.enabled } : entry,
          )
        : [...games, game],
    };
    if (Array.isArray(snapshot.get("gameDrafts")))
      update.gameDrafts = withoutRetired(snapshot.get("gameDrafts"));
    await mkdir(directory, { recursive: true });
    const backupPath = resolve(
      directory,
      `backup-${target.slug}-${Date.now()}.json`,
    );
    await writeFile(
      backupPath,
      JSON.stringify(
        {
          path: ref.path,
          before: Object.fromEntries(
            fields.map((field) => [field, snapshot.get(field)]),
          ),
          published: update,
        },
        null,
        2,
      ),
    );
    await db.runTransaction(async (transaction) => {
      const latest = await transaction.get(ref);
      if (!latest.updateTime?.isEqual(snapshot.updateTime!))
        throw new Error(`${ref.path} changed; retry to preserve edits`);
      transaction.update(ref, update);
    });
    const verified = await ref.get();
    if (!isDeepStrictEqual(verified.get("games"), update.games))
      throw new Error(`${ref.path}: read-back verification failed`);
    console.log(
      `${existing ? "Updated" : "Published"} ${game.id} in ${ref.path}. Backup: ${backupPath}`,
    );
  }
}

async function restore(file: string | undefined) {
  const backupPath = resolve(file ?? "");
  if (dirname(backupPath) !== directory)
    throw new Error("Supply an exact backup file under .cache/adventure-games");
  const backup = JSON.parse(await readFile(backupPath, "utf8")) as {
    path: string;
    before: Record<string, unknown>;
    published: Record<string, unknown>;
  };
  const ref = getAdminDb().doc(backup.path);
  const snapshot = await ref.get();
  for (const [field, value] of Object.entries(backup.published))
    if (!isDeepStrictEqual(snapshot.get(field), value))
      throw new Error(
        `${field} changed after publication; disable the game in FireCMS instead`,
      );
  await ref.update(
    Object.fromEntries(
      Object.keys(backup.published).map((field) => [
        field,
        backup.before[field] === undefined
          ? FieldValue.delete()
          : backup.before[field],
      ]),
    ),
    { lastUpdateTime: snapshot.updateTime! },
  );
  console.log(`Restored ${backup.path} from ${backupPath}`);
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(
      error instanceof Error ? error.message : "Publication failed",
    );
    process.exit(1);
  });
