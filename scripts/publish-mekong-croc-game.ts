import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

import { FieldValue } from "firebase-admin/firestore";

import { buildMekongCrocGame } from "../src/data/mekong-croc-game";
import { parseGames, validateGameConfig } from "../src/lib/animal-games";
import { getAdminDb } from "../src/lib/firebase-admin";

const directory = resolve(".cache/mekong-croc-game");
const mode = process.argv[2] ?? "--inspect";

async function findCrocodile() {
  const db = getAdminDb();
  const result = await db
    .collection("animals")
    .where("scientificName", "==", "Crocodylus porosus")
    .limit(2)
    .get();
  if (result.size !== 1)
    throw new Error(
      `Expected exactly one Crocodylus porosus document, found ${result.size}`,
    );
  return result.docs[0].ref;
}

async function main() {
  const ref = await findCrocodile();
  const snapshot = await ref.get();
  if (!snapshot.exists) throw new Error("Crocodile document disappeared");

  if (mode === "--inspect") {
    console.log(
      JSON.stringify(
        {
          animal: ref.path,
          nameVi: snapshot.get("nameVi"),
          scientificName: snapshot.get("scientificName"),
          games: snapshot.get("games") ?? null,
        },
        null,
        2,
      ),
    );
    return;
  }

  await mkdir(directory, { recursive: true });
  if (mode === "--publish") {
    const game = buildMekongCrocGame();
    validateGameConfig(game);
    const existingValue = snapshot.get("games");
    const games =
      existingValue === undefined || existingValue === null
        ? []
        : parseGames(existingValue);
    if (games.some((entry) => entry.id === game.id))
      throw new Error(
        "Game already exists. Edit or disable it through FireCMS instead of overwriting it.",
      );
    const backupPath = resolve(directory, `backup-${Date.now()}.json`);
    await writeFile(
      backupPath,
      JSON.stringify(
        {
          path: ref.path,
          hadGames: existingValue !== undefined,
          games: existingValue ?? null,
        },
        null,
        2,
      ),
    );
    await getAdminDb().runTransaction(async (transaction) => {
      const current = await transaction.get(ref);
      if (!current.updateTime?.isEqual(snapshot.updateTime!))
        throw new Error(
          "Animal changed since inspection. Retry to preserve edits.",
        );
      transaction.update(ref, { games: [...games, game] });
    });
    console.log(`Published ${game.id} to ${ref.path}; backup: ${backupPath}`);
    return;
  }

  if (mode === "--restore") {
    const backupPath = resolve(process.argv[3] ?? "");
    if (dirname(backupPath) !== directory)
      throw new Error(
        "Supply an exact backup file under .cache/mekong-croc-game",
      );
    const backup = JSON.parse(await readFile(backupPath, "utf8")) as {
      path: string;
      hadGames: boolean;
      games: unknown;
    };
    if (backup.path !== ref.path)
      throw new Error("Backup targets another animal document");
    const current = parseGames(snapshot.get("games"));
    const remaining = current.filter(
      (entry) => entry.id !== "mekong-ecosystem-arcade",
    );
    if (JSON.stringify(remaining) !== JSON.stringify(backup.games ?? []))
      throw new Error(
        "Other games changed after publication. Use FireCMS to disable this game.",
      );
    await ref.update(
      { games: backup.hadGames ? backup.games : FieldValue.delete() },
      { lastUpdateTime: snapshot.updateTime! },
    );
    console.log(`Restored ${ref.path} from ${backupPath}`);
    return;
  }

  throw new Error("Use --inspect, --publish or --restore BACKUP_PATH");
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(
      error instanceof Error ? error.message : "Publication failed",
    );
    process.exit(1);
  });
