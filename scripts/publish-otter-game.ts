import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { FieldValue } from "firebase-admin/firestore";

import {
  getAnimalGames,
  parseGames,
  validateGameConfig,
} from "../src/lib/animal-games";
import { getAdminDb } from "../src/lib/firebase-admin";
import type { Animal } from "../src/types/animal";
import { buildOtterGame } from "./content/otter-game";

const directory = resolve(".cache/otter-game");
const mode = process.argv[2] ?? "--inspect";
async function main() {
  if (!["--inspect", "--stage", "--publish", "--restore"].includes(mode))
    throw new Error(
      "Use --inspect, --stage, --publish --app-ready or --restore BACKUP_PATH",
    );
  const ref = getAdminDb().collection("animals").doc("rai-ca-long-mui");
  const snapshot = await ref.get();
  if (
    !snapshot.exists ||
    snapshot.get("slug") !== "rai-ca-long-mui" ||
    snapshot.get("scientificName") !== "Lutra sumatrana"
  )
    throw new Error("Expected the existing hairy-nosed otter document");
  const existing: unknown = snapshot.get("games");
  if (mode === "--inspect") {
    console.log(
      JSON.stringify(
        {
          path: ref.path,
          name: snapshot.get("nameVi"),
          scientificName: snapshot.get("scientificName"),
          games: existing ?? null,
          gameDrafts: snapshot.get("gameDrafts") ?? null,
          miniGameType: snapshot.get("miniGame.type"),
        },
        null,
        2,
      ),
    );
    return;
  }
  if (mode === "--restore") {
    if (!process.argv[3]) throw new Error("Supply backup path");
    const file = resolve(process.argv[3]);
    if (!file.startsWith(directory + "/backup-"))
      throw new Error("Backup must be under .cache/otter-game");
    const backup = JSON.parse(await readFile(file, "utf8")) as {
      path: string;
      hadGames: boolean;
      games: unknown;
      published: unknown;
      field?: "games" | "gameDrafts";
    };
    const field = backup.field ?? "games";
    if (
      (field !== "games" && field !== "gameDrafts") ||
      backup.path !== ref.path ||
      !isDeepStrictEqual(snapshot.get(field), backup.published)
    )
      throw new Error(
        "Document games changed; disable the runner in CMS instead",
      );
    await ref.update(
      { [field]: backup.hadGames ? backup.games : FieldValue.delete() },
      { lastUpdateTime: snapshot.updateTime! },
    );
    console.log(
      "Restored games; miniGame and all other animal fields preserved.",
    );
    return;
  }
  if (mode === "--publish" && !process.argv.includes("--app-ready"))
    throw new Error(
      "Deploy and verify river-runner support first, then use --publish --app-ready. Use --stage for old applications.",
    );
  const field = mode === "--stage" ? "gameDrafts" : "games";
  const prior: unknown = snapshot.get(field);
  const draft =
    field === "games" && snapshot.get("gameDrafts") != null
      ? parseGames(snapshot.get("gameDrafts")).find(
          (entry) => entry.id === "otter-river-runner",
        )
      : undefined;
  const game = { ...(draft ?? buildOtterGame()), enabled: false };
  validateGameConfig(game);
  let games = prior === undefined || prior === null ? [] : parseGames(prior);
  if (games.some((g) => g.id === game.id))
    throw new Error("Runner already exists; edit through CMS");
  if (field === "games" && (prior === undefined || prior === null)) {
    const old = getAnimalGames({
      ...snapshot.data(),
      slug: "rai-ca-long-mui",
    } as Animal);
    games = old.map(({ legacy: _legacy, ...entry }) => ({
      ...entry,
      titleVi: "Đố vui về rái cá lông mũi",
      titleEn: "Hairy-nosed otter quiz",
      descriptionVi: "Khám phá kiến thức về rái cá lông mũi.",
      descriptionEn: "Discover facts about the hairy-nosed otter.",
    }));
  }
  const published = [...games, game];
  published.forEach(validateGameConfig);
  await mkdir(directory, { recursive: true });
  const backupPath = resolve(directory, `backup-${Date.now()}.json`);
  await writeFile(
    backupPath,
    JSON.stringify(
      {
        path: ref.path,
        field,
        hadGames: prior !== undefined,
        games: prior ?? null,
        published,
      },
      null,
      2,
    ),
  );
  await getAdminDb().runTransaction(async (transaction) => {
    const current = await transaction.get(ref);
    if (!current.updateTime?.isEqual(snapshot.updateTime!))
      throw new Error("Animal changed; retry to preserve concurrent edits");
    transaction.update(ref, { [field]: published });
  });
  const verified = await ref.get();
  if (!isDeepStrictEqual(verified.get(field), published))
    throw new Error("Read-back verification failed");
  console.log(
    `Saved disabled ${game.id} in ${field}; preserved legacy quiz. Backup: ${backupPath}`,
  );
}
main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(
      error instanceof Error ? error.message : "Publication failed",
    );
    process.exit(1);
  });
