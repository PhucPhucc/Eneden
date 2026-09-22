import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { FieldValue } from "firebase-admin/firestore";

import { parseGames, validateGameConfig } from "../src/lib/animal-games";
import { getAdminDb } from "../src/lib/firebase-admin";
import { buildSarusGame } from "./content/sarus-game";

const directory = resolve(".cache/sarus-game");
const manifestPath = resolve(directory, "manifest.json");
const mode = process.argv[2] ?? "--inspect";

async function upload(file: string, publicId: string): Promise<string> {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !preset)
    throw new Error("Missing Cloudinary cloud name or upload preset");
  const body = new FormData();
  body.set(
    "file",
    new Blob([await readFile(file)], { type: "image/png" }),
    publicId + ".png",
  );
  body.set("upload_preset", preset);
  body.set("folder", "eneden/games/sarus");
  // Unique publication suffix: never overwrite earlier media.
  body.set("public_id", `${publicId}-${Date.now()}`);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    { method: "POST", body, signal: AbortSignal.timeout(60000) },
  );
  if (!response.ok)
    throw new Error(`Cloudinary upload failed: HTTP ${response.status}`);
  const result = (await response.json()) as { secure_url?: string };
  if (!result.secure_url) throw new Error("Cloudinary response missing URL");
  return result.secure_url;
}

async function main() {
  const db = getAdminDb();
  const ref = db.collection("animals").doc("seu-dau-do");
  const snapshot = await ref.get();
  if (!snapshot.exists || snapshot.get("slug") !== "seu-dau-do")
    throw new Error("Expected existing animals/seu-dau-do");
  if (mode === "--inspect") {
    console.log(
      JSON.stringify(
        {
          animal: ref.path,
          miniGameType: snapshot.get("miniGame.type"),
          games: snapshot.get("games") ?? null,
        },
        null,
        2,
      ),
    );
    return;
  }
  await mkdir(directory, { recursive: true });
  if (mode === "--prepare") {
    const backgroundUrl = await upload(
      "assets/games/sarus/wetland-map.png",
      "wetland-map",
    );
    const spriteUrl = await upload(
      "assets/games/sarus/sarus-atlas.png",
      "sarus-atlas",
    );
    const game = buildSarusGame(backgroundUrl, spriteUrl);
    validateGameConfig(game);
    await writeFile(manifestPath, JSON.stringify(game, null, 2));
    console.log(
      `Prepared assets and validated game: ${manifestPath}. Firestore unchanged.`,
    );
    return;
  }
  if (mode === "--publish") {
    const [game] = parseGames([
      JSON.parse(await readFile(manifestPath, "utf8")),
    ]);
    validateGameConfig(game);
    const existing = snapshot.get("games");
    const games =
      existing === undefined || existing === null ? [] : parseGames(existing);
    if (games.some((entry) => entry.id === game.id))
      throw new Error(
        "Game already exists; edit it through CMS instead of overwriting",
      );
    const backupPath = resolve(directory, `backup-${Date.now()}.json`);
    await writeFile(
      backupPath,
      JSON.stringify(
        {
          path: ref.path,
          hadGames: existing !== undefined,
          games: existing ?? null,
        },
        null,
        2,
      ),
    );
    await db.runTransaction(async (transaction) => {
      const current = await transaction.get(ref);
      if (!current.updateTime?.isEqual(snapshot.updateTime!))
        throw new Error(
          "Animal changed since inspection; retry to preserve edits",
        );
      transaction.update(ref, { games: [...games, game] });
    });
    console.log(`Published ${game.id}; backup: ${backupPath}`);
    return;
  }
  if (mode === "--restore") {
    const path = resolve(process.argv[3] ?? "");
    if (!path.startsWith(directory + "/backup-"))
      throw new Error("Supply the exact backup path under .cache/sarus-game");
    const backup = JSON.parse(await readFile(path, "utf8")) as {
      path: string;
      hadGames: boolean;
      games: unknown;
    };
    if (backup.path !== ref.path)
      throw new Error("Backup targets another document");
    // Restore only if removing this game reproduces the prior configuration.
    const current = parseGames(snapshot.get("games"));
    const remaining = current.filter((g) => g.id !== "sarus-photo-safari");
    if (JSON.stringify(remaining) !== JSON.stringify(backup.games ?? []))
      throw new Error(
        "Other games changed; use CMS to disable the safari instead",
      );
    await ref.update(
      { games: backup.hadGames ? backup.games : FieldValue.delete() },
      { lastUpdateTime: snapshot.updateTime! },
    );
    console.log(
      "Restored only the animal games field; media and other fields preserved.",
    );
    return;
  }
  throw new Error(
    "Use --inspect, --prepare, --publish or --restore BACKUP_PATH",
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
