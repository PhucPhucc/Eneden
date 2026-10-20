/**
 * Manages one "Chuyến xe Eneden" event in Firestore (busTrip/{eventCode}).
 * See docs/chuyen-xe-eneden.md, section 4a.
 *
 *   npm run bus-trip -- --inspect [code]   validate the event and species, check them against animals/{slug}
 *   npm run bus-trip -- --export  [code]   save everything under busTrip/{code} to JSON
 *   npm run bus-trip -- --reset   <code> --confirm <code>
 *                                          export, then delete only the completions and the
 *                                          ticket counter (test runs, rehearsals); the event
 *                                          and species stay, so numbering restarts at 1
 *   npm run bus-trip -- --purge   <code> --confirm <code>
 *                                          delete busTrip/{code} and all its subcollections;
 *                                          refuses unless an export of that code exists
 *
 * Requires FIREBASE_SERVICE_ACCOUNT_PATH or FIREBASE_SERVICE_ACCOUNT_JSON in .env.local.
 */
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { config as loadEnv } from "dotenv";

import { BUS_TRIP_DEFAULT_EVENT_CODE } from "../src/data/bus-trip";
import {
  correctRegionSlugs,
  parseBusTripEvent,
  parseBusTripSpecies,
} from "../src/lib/bus-trip";
import { getAdminDb } from "../src/lib/firebase-admin";
import { isSlug } from "../src/lib/guards";

loadEnv({ path: ".env.local" });

const directory = resolve(".cache/bus-trip");
const [mode = "--inspect", codeArg] = process.argv.slice(2);
const eventCode =
  codeArg && !codeArg.startsWith("--") ? codeArg : BUS_TRIP_DEFAULT_EVENT_CODE;

const stamp = () => new Date().toISOString().replace(/[:.]/g, "-");

async function dump(code: string) {
  const db = getAdminDb();
  const ref = db.collection("busTrip").doc(code);
  const event = await ref.get();
  const collections: Record<string, Record<string, unknown>> = {};
  for (const collection of await ref.listCollections()) {
    const snapshot = await collection.get();
    collections[collection.id] = Object.fromEntries(
      snapshot.docs.map((doc) => [doc.id, doc.data()]),
    );
  }
  return { ref, event: event.exists ? event.data() : null, collections };
}

async function save(name: string, data: unknown) {
  await mkdir(directory, { recursive: true });
  const path = resolve(directory, name);
  await writeFile(path, JSON.stringify(data, null, 2));
  return path;
}

async function inspect() {
  const { ref, event, collections } = await dump(eventCode);
  console.log(`${ref.path}: ${event ? "exists" : "missing"}`);
  if (event) parseBusTripEvent(event, eventCode);
  const species = collections.species ?? {};
  const completions = Object.keys(collections.completions ?? {}).length;
  console.log(
    `species in Firestore: ${Object.keys(species).join(", ") || "none"}; completions: ${completions}; count: ${JSON.stringify(collections.stats?.tickets ?? null)}`,
  );
  // Each species against its live animal document.
  const db = getAdminDb();
  for (const [slug, doc] of Object.entries(species)) {
    let parsed: ReturnType<typeof parseBusTripSpecies>;
    try {
      parsed = parseBusTripSpecies(doc, slug);
    } catch (error: unknown) {
      console.log(
        `- ${slug}: INVALID (${error instanceof Error ? error.message : error})`,
      );
      continue;
    }
    const animal = await db.collection("animals").doc(slug).get();
    if (!animal.exists) {
      console.log(`- ${slug}: NO animals/${slug} document`);
      continue;
    }
    const regionSlugs =
      (animal.get("regionSlugs") as string[] | undefined) ?? [];
    const diet = (
      (animal.get("dietDetails") as { valueVi?: string }[] | undefined) ?? []
    )
      .map((row) => row.valueVi)
      .join(" | ");
    console.log(`- ${slug}${parsed.enabled ? "" : " (disabled)"}`);
    console.log(
      `  correct routes: ${correctRegionSlugs({ regionSlugs }).join(", ") || "NONE"}`,
    );
    console.log(`  dietDetails: ${diet || "(none)"}`);
    for (const kind of ["food", "wrong-food", "trash", "obstacle"] as const)
      console.log(
        `  ${kind}: ${parsed.items
          .filter((item) => item.kind === kind)
          .map((item) => item.nameVi)
          .join(", ")}`,
      );
  }
}

async function exportEvent(code: string) {
  const { ref, event, collections } = await dump(code);
  const completions = Object.values(collections.completions ?? {}) as {
    via?: string;
    score?: number;
    pledge?: unknown;
  }[];
  const scores = completions.flatMap((c) =>
    typeof c.score === "number" ? [c.score] : [],
  );
  const summary = {
    completions: completions.length,
    viaGame: completions.filter((c) => c.via === "game").length,
    viaField: completions.filter((c) => c.via === "field").length,
    pledges: completions.filter((c) => c.pledge).length,
    averageScore: scores.length
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : null,
  };
  const path = await save(`export-${code}-${stamp()}.json`, {
    path: ref.path,
    exportedAt: new Date().toISOString(),
    summary,
    event,
    collections,
  });
  console.log(JSON.stringify(summary), `→ ${path}`);
  return path;
}

function requireConfirm(code: string, action: string) {
  const confirm = process.argv[process.argv.indexOf("--confirm") + 1];
  if (!process.argv.includes("--confirm") || confirm !== code)
    throw new Error(`Add --confirm ${code} to ${action}`);
}

async function reset(code: string) {
  requireConfirm(code, `reset busTrip/${code}`);
  // Always keep a copy first: rehearsal numbers may still be wanted later.
  const backup = await exportEvent(code);
  const ref = getAdminDb().collection("busTrip").doc(code);
  for (const name of ["completions", "stats"])
    await getAdminDb().recursiveDelete(ref.collection(name));
  console.log(
    `Cleared ${ref.path}/completions and the ticket counter; the next ticket is no. 1. Copy: ${backup}`,
  );
}

async function purge(code: string) {
  requireConfirm(code, `delete busTrip/${code}`);
  const exports = (await readdir(directory).catch(() => [])).filter((name) =>
    name.startsWith(`export-${code}-`),
  );
  if (!exports.length)
    throw new Error(
      `Run --export ${code} first; nothing is deleted without a copy`,
    );
  const ref = getAdminDb().collection("busTrip").doc(code);
  await getAdminDb().recursiveDelete(ref);
  console.log(
    `Deleted ${ref.path} and its subcollections. Latest export: ${exports.sort().at(-1)}`,
  );
}

async function main() {
  if (!isSlug(eventCode)) throw new Error(`Invalid event code: ${eventCode}`);
  if (mode === "--inspect") return inspect();
  if (mode === "--export") return exportEvent(eventCode);
  if (mode === "--reset" || mode === "--purge") {
    if (!codeArg || codeArg.startsWith("--"))
      throw new Error(`${mode} needs an explicit event code`);
    return mode === "--reset" ? reset(eventCode) : purge(eventCode);
  }
  throw new Error("Use --inspect, --export, --reset or --purge");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
