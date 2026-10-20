/**
 * Moves every animal's legacy `miniGame` into `games` and removes the
 * `miniGame` and `gameDrafts` fields, so FireCMS has a single games list.
 *
 * - No `games` yet: the mini game becomes an enabled `legacy-quiz` /
 *   `legacy-matching` entry, the same ID the app already used, so players see
 *   no change and keep their Passport progress.
 * - `games` already has a game of that type: the mini game was superseded and
 *   is only kept in the backup.
 * - Otherwise (it was hidden behind newer games): added with `enabled: false`.
 *
 * Usage:
 *   node --import tsx --env-file=.env.local scripts/migrate-legacy-mini-games.ts --inspect
 *   node --import tsx --env-file=.env.local scripts/migrate-legacy-mini-games.ts --publish
 *   node --import tsx --env-file=.env.local scripts/migrate-legacy-mini-games.ts --restore BACKUP_PATH
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

import { type DocumentSnapshot, FieldValue } from "firebase-admin/firestore";

import {
  configArray,
  parseGames,
  validateGameConfig,
} from "../src/lib/animal-games";
import { getAdminDb } from "../src/lib/firebase-admin";
import { isRecord } from "../src/lib/guards";
import type { AnimalGame } from "../src/types/game";

const directory = resolve(".cache/legacy-mini-games");
const mode = process.argv[2] ?? "--inspect";
const fields = ["games", "miniGame", "gameDrafts"] as const;

/** Old content prefixed options with "A. ", but the quiz already letters them. */
const stripLetter = (text: unknown) =>
  String(text ?? "")
    .trim()
    .replace(/^[A-D]\.\s+/, "");

function cleanQuestions(value: unknown) {
  return configArray(value).map((entry) => {
    const question = isRecord(entry) ? entry : {};
    return {
      ...question,
      options: configArray(question.options).map((option) =>
        isRecord(option)
          ? {
              ...option,
              textVi: stripLetter(option.textVi),
              textEn: stripLetter(option.textEn),
            }
          : option,
      ),
    };
  });
}

/** The mini game as a `games` entry, or null when it holds no content. */
function legacyGame(snapshot: DocumentSnapshot): AnimalGame | null {
  const mini = snapshot.get("miniGame") as unknown;
  if (!isRecord(mini) || !isRecord(mini.config)) return null;
  const questions = configArray(mini.config.questions);
  const pairs = configArray(mini.config.pairs);
  const type =
    mini.type === "quiz" || mini.type === "matching"
      ? mini.type
      : questions.length
        ? "quiz"
        : pairs.length
          ? "matching"
          : null;
  if (!type || (type === "quiz" ? !questions.length : !pairs.length))
    return null;
  const nameVi = String(snapshot.get("nameVi"));
  const nameEn = String(snapshot.get("nameEn"));
  const game: AnimalGame =
    type === "quiz"
      ? {
          id: "legacy-quiz",
          type,
          version: 1,
          enabled: true,
          titleVi: `Đố vui: ${nameVi}`,
          titleEn: `${nameEn} quiz`,
          descriptionVi: `${questions.length} câu hỏi về ${nameVi}.`,
          descriptionEn: `${questions.length} questions about the ${nameEn}.`,
          config: { questions: cleanQuestions(questions) },
        }
      : {
          id: "legacy-matching",
          type,
          version: 1,
          enabled: true,
          titleVi: `Ghép cặp: ${nameVi}`,
          titleEn: `${nameEn} matching`,
          descriptionVi: `Nối ${pairs.length} đặc điểm của ${nameVi} với ý nghĩa của chúng.`,
          descriptionEn: `Match ${pairs.length} traits of the ${nameEn} to what they do.`,
          config: { pairs },
        };
  validateGameConfig(game);
  return game;
}

async function main() {
  if (!["--inspect", "--publish", "--restore"].includes(mode))
    throw new Error("Use --inspect, --publish or --restore BACKUP_PATH");
  if (mode === "--restore") return restore(process.argv[3]);

  const db = getAdminDb();
  const snapshots = (await db.collection("animals").get()).docs;
  const backupPath = resolve(directory, `backup-${Date.now()}.json`);
  const backups: { path: string; before: Record<string, unknown> }[] = [];

  for (const snapshot of snapshots) {
    const drafts = snapshot.get("gameDrafts") as unknown;
    if (Array.isArray(drafts) && drafts.length)
      throw new Error(
        `${snapshot.ref.path} has game drafts; move them into games first`,
      );
    if (fields.slice(1).every((field) => snapshot.get(field) === undefined))
      continue;

    const current = snapshot.get("games") as unknown;
    const games = current == null ? null : parseGames(current);
    const legacy = legacyGame(snapshot);
    let next = games;
    let action = "no content";
    if (legacy && !games) {
      next = [legacy];
      action = `adds ${legacy.id} (enabled)`;
    } else if (legacy && games?.some((game) => game.type === legacy.type)) {
      action = `drops ${legacy.id}: superseded by ${games.find((game) => game.type === legacy.type)?.id}`;
    } else if (legacy && games) {
      next = [...games, { ...legacy, enabled: false }];
      action = `adds ${legacy.id} (disabled)`;
    }
    console.log(
      `${snapshot.ref.path}: ${action}; removes ${fields
        .slice(1)
        .filter((field) => snapshot.get(field) !== undefined)
        .join(", ")}`,
    );
    if (mode === "--inspect") continue;

    const update: Record<string, unknown> = {
      miniGame: FieldValue.delete(),
      gameDrafts: FieldValue.delete(),
    };
    if (next !== games) update.games = next;
    backups.push({
      path: snapshot.ref.path,
      before: Object.fromEntries(
        fields.map((field) => [field, snapshot.get(field) ?? null]),
      ),
    });
    // Saved before every write so a failure part-way can still be restored.
    await mkdir(directory, { recursive: true });
    await writeFile(backupPath, JSON.stringify(backups, null, 2));
    await snapshot.ref.update(update, {
      lastUpdateTime: snapshot.updateTime!,
    });
  }
  if (backups.length)
    console.log(`Migrated ${backups.length} animals. Backup: ${backupPath}`);
}

async function restore(file: string | undefined) {
  const backupPath = resolve(file ?? "");
  if (dirname(backupPath) !== directory)
    throw new Error(
      "Supply an exact backup file under .cache/legacy-mini-games",
    );
  const backups = JSON.parse(await readFile(backupPath, "utf8")) as {
    path: string;
    before: Record<string, unknown>;
  }[];
  const db = getAdminDb();
  for (const backup of backups) {
    await db
      .doc(backup.path)
      .update(
        Object.fromEntries(
          fields.map((field) => [
            field,
            backup.before[field] ?? FieldValue.delete(),
          ]),
        ),
      );
    console.log(`Restored ${backup.path}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Migration failed");
    process.exit(1);
  });
