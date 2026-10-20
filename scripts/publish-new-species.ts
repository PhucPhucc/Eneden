/**
 * Creates the October 2026 birds (`scripts/data/new-species.ts`) in Firestore
 * with their quiz and matching games, and links them from their regions.
 *
 * Usage:
 *   node --import tsx --env-file=.env.local scripts/publish-new-species.ts --inspect
 *   node --import tsx --env-file=.env.local scripts/publish-new-species.ts --publish
 *   node --import tsx --env-file=.env.local scripts/publish-new-species.ts --restore BACKUP_PATH
 *
 * --publish copies the Wikimedia Commons photos to Cloudinary (unsigned preset,
 * folder eneden/animals/{slug}) and refuses to overwrite an existing animal.
 * --restore deletes the created animals and puts the regions' animalSlugs back.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

import { FieldValue } from "firebase-admin/firestore";

import { buildSpeciesGames } from "../src/data/species-quiz-games";
import { parseGames, validateGameConfig } from "../src/lib/animal-games";
import { validateAnimalResearch } from "../src/lib/animal-research";
import { getAdminDb } from "../src/lib/firebase-admin";
import { isSlug } from "../src/lib/guards";
import type { Animal, AnimalImageCredit } from "../src/types/animal";
import {
  type CommonsPhoto,
  NEW_SPECIES,
  type NewSpecies,
} from "./data/new-species";

type AnimalDoc = Omit<Animal, "regions">;

const directory = resolve(".cache/new-species");
const mode = process.argv[2] ?? "--inspect";

const CLOUD_NAME = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "").trim();
const UPLOAD_PRESET = (
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "eneden_unsigned"
).trim();
/** Wikimedia rejects requests without a descriptive User-Agent. */
const USER_AGENT = "EnedenSpeciesImport/1.0 (one-off species photo import)";

function buildDoc(species: NewSpecies, images: string[]): AnimalDoc {
  const imageCredits: AnimalImageCredit[] = species.photos.map(
    (photo, index) => ({
      imageUrl: images[index],
      author: photo.author,
      sourceUrl: photo.pageUrl,
      license: photo.license,
    }),
  );
  const doc: AnimalDoc = {
    ...species.animal,
    heroImage: images[0],
    galleryImages: images,
    imageCredits,
    games: buildSpeciesGames(species.animal.slug),
  };
  validate(doc);
  return doc;
}

function validate(doc: AnimalDoc) {
  if (!isSlug(doc.slug)) throw new Error(`${doc.slug}: invalid slug`);
  for (const region of doc.regionSlugs)
    if (!isSlug(region)) throw new Error(`${doc.slug}: bad region ${region}`);
  validateAnimalResearch(doc as unknown as Record<string, unknown>);
  for (const game of parseGames(doc.games)) validateGameConfig(game);
}

async function uploadPhoto(photo: CommonsPhoto, slug: string) {
  if (!CLOUD_NAME)
    throw new Error("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is missing");
  const download = await fetch(photo.fileUrl, {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!download.ok)
    throw new Error(`Download failed (${download.status}): ${photo.fileUrl}`);
  const name = decodeURIComponent(photo.pageUrl.split("File:")[1] ?? "photo");
  const form = new FormData();
  form.append("file", new Blob([await download.arrayBuffer()]), name);
  form.append("upload_preset", UPLOAD_PRESET);
  form.append("folder", `eneden/animals/${slug}`);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: form },
  );
  const body = (await response.json()) as {
    secure_url?: string;
    error?: { message?: string };
  };
  if (!response.ok || !body.secure_url)
    throw new Error(
      `Cloudinary upload failed for ${name}: ${body.error?.message ?? response.status}`,
    );
  return body.secure_url;
}

async function main() {
  if (!["--inspect", "--publish", "--restore"].includes(mode))
    throw new Error("Use --inspect, --publish or --restore BACKUP_PATH");
  if (mode === "--restore") return restore(process.argv[3]);

  const db = getAdminDb();
  const regionSlugs = [
    ...new Set(NEW_SPECIES.flatMap(({ animal }) => animal.regionSlugs)),
  ];
  const regions = await Promise.all(
    regionSlugs.map((slug) => db.collection("regions").doc(slug).get()),
  );
  for (const region of regions)
    if (!region.exists) throw new Error(`Missing region ${region.ref.path}`);
  for (const { animal } of NEW_SPECIES) {
    const existing = await db.collection("animals").doc(animal.slug).get();
    if (existing.exists)
      throw new Error(
        `animals/${animal.slug} already exists. Edit it in FireCMS instead.`,
      );
  }

  if (mode === "--inspect") {
    for (const species of NEW_SPECIES) {
      const doc = buildDoc(
        species,
        species.photos.map((photo) => photo.fileUrl),
      );
      console.log(
        JSON.stringify(
          {
            path: `animals/${doc.slug}`,
            nameVi: doc.nameVi,
            regionSlugs: doc.regionSlugs,
            photos: species.photos.map((photo) => photo.pageUrl),
            games: parseGames(doc.games).map((game) => game.id),
          },
          null,
          2,
        ),
      );
    }
    console.log("Validation passed. Run --publish to write.");
    return;
  }

  await mkdir(directory, { recursive: true });
  const backupPath = resolve(directory, `backup-${Date.now()}.json`);
  await writeFile(
    backupPath,
    JSON.stringify(
      {
        animals: NEW_SPECIES.map(({ animal }) => animal.slug),
        regions: regions.map((region) => ({
          id: region.id,
          animalSlugs: region.get("animalSlugs") ?? [],
        })),
      },
      null,
      2,
    ),
  );

  for (const species of NEW_SPECIES) {
    const { slug } = species.animal;
    const images: string[] = [];
    for (const photo of species.photos)
      images.push(await uploadPhoto(photo, slug));
    const doc = buildDoc(species, images);
    await db.collection("animals").doc(slug).create(doc);
    for (const region of doc.regionSlugs)
      await db
        .collection("regions")
        .doc(region)
        .update({ animalSlugs: FieldValue.arrayUnion(slug) });
    console.log(`✓ animals/${slug} (${images.length} photos)`);
  }
  console.log(`Backup: ${backupPath}`);
}

async function restore(file: string | undefined) {
  const backupPath = resolve(file ?? "");
  if (dirname(backupPath) !== directory)
    throw new Error("Supply an exact backup file under .cache/new-species");
  const backup = JSON.parse(await readFile(backupPath, "utf8")) as {
    animals: string[];
    regions: { id: string; animalSlugs: string[] }[];
  };
  const db = getAdminDb();
  for (const region of backup.regions)
    await db
      .collection("regions")
      .doc(region.id)
      .update({ animalSlugs: region.animalSlugs });
  for (const slug of backup.animals)
    await db.collection("animals").doc(slug).delete();
  console.log(`Restored from ${backupPath}`);
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Publish failed");
    process.exit(1);
  });
