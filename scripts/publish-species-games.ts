/**
 * Adds the quiz and matching games from `src/data/species-quiz-games.ts` to
 * species that already exist in Firestore. Games with the same ID are left
 * alone (edit or disable them in FireCMS); other games are preserved.
 *
 * Usage:
 *   node --import tsx --env-file=.env.local scripts/publish-species-games.ts --inspect
 *   node --import tsx --env-file=.env.local scripts/publish-species-games.ts --publish
 *   node --import tsx --env-file=.env.local scripts/publish-species-games.ts --restore BACKUP_PATH
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { FieldValue } from "firebase-admin/firestore";

import {
  buildSpeciesGames,
  SPECIES_GAME_SLUGS,
} from "../src/data/species-quiz-games";
import { parseGames, validateGameConfig } from "../src/lib/animal-games";
import { getAdminDb } from "../src/lib/firebase-admin";
import { NEW_SPECIES } from "./data/new-species";

/** The new birds get their games from publish-new-species.ts. */
const created = new Set(NEW_SPECIES.map(({ animal }) => animal.slug));
const targets = SPECIES_GAME_SLUGS.filter((slug) => !created.has(slug));
const directory = resolve(".cache/species-games");
const mode = process.argv[2] ?? "--inspect";

async function main() {
  if (!["--inspect", "--publish", "--restore"].includes(mode))
    throw new Error("Use --inspect, --publish or --restore BACKUP_PATH");
  if (mode === "--restore") return restore(process.argv[3]);

  const db = getAdminDb();
  const backups: { path: string; before: unknown; published: unknown }[] = [];
  const backupPath = resolve(directory, `backup-${Date.now()}.json`);
  for (const slug of targets) {
    const ref = db.collection("animals").doc(slug);
    const snapshot = await ref.get();
    if (!snapshot.exists) throw new Error(`Missing ${ref.path}`);
    const before = snapshot.get("games");
    const games = before == null ? [] : parseGames(before);
    const additions = buildSpeciesGames(slug).filter(
      (game) => !games.some((entry) => entry.id === game.id),
    );
    additions.forEach(validateGameConfig);
    console.log(
      `${ref.path}: has [${games.map((game) => game.id).join(", ")}], adds [${additions.map((game) => game.id).join(", ")}]`,
    );
    if (mode === "--inspect" || !additions.length) continue;

    const published = [...games, ...additions];
    await db.runTransaction(async (transaction) => {
      const latest = await transaction.get(ref);
      if (!latest.updateTime?.isEqual(snapshot.updateTime!))
        throw new Error(`${ref.path} changed; retry to preserve edits`);
      transaction.update(ref, { games: published });
    });
    const verified = await ref.get();
    if (!isDeepStrictEqual(verified.get("games"), published))
      throw new Error(`${ref.path}: read-back verification failed`);
    // Saved after every write so a failure part-way can still be restored.
    backups.push({ path: ref.path, before: before ?? null, published });
    await mkdir(directory, { recursive: true });
    await writeFile(backupPath, JSON.stringify(backups, null, 2));
  }

  if (backups.length)
    console.log(`Published ${backups.length} species. Backup: ${backupPath}`);
}

async function restore(file: string | undefined) {
  const backupPath = resolve(file ?? "");
  if (dirname(backupPath) !== directory)
    throw new Error("Supply an exact backup file under .cache/species-games");
  const backups = JSON.parse(await readFile(backupPath, "utf8")) as {
    path: string;
    before: unknown;
    published: unknown;
  }[];
  const db = getAdminDb();
  for (const backup of backups) {
    const ref = db.doc(backup.path);
    const snapshot = await ref.get();
    if (!isDeepStrictEqual(snapshot.get("games"), backup.published))
      throw new Error(
        `${backup.path}: games changed after publication; edit them in FireCMS instead`,
      );
    await ref.update(
      { games: backup.before ?? FieldValue.delete() },
      { lastUpdateTime: snapshot.updateTime! },
    );
    console.log(`Restored ${backup.path}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Publish failed");
    process.exit(1);
  });
