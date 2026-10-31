# Species research fields

The media team's research for 13 species (`docs/BẢNG THÔNG TIN LOÀI.md`) was imported into Firestore once, in October 2026. From now on, edit it in the CMS.

## Research fields on `animals/{slug}`

All fields are optional. The app parses them in `src/lib/animal-research.ts`, drops malformed rows, and the CMS rejects a save that would lose a row (`validateAnimalResearch`).

| Field                                                             | Shape                                                                                                         | Shown in                            |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `taxonomy`                                                        | `{ class, order, family }`, each `{ scientific, vi?, en? }`                                                   | Story margin note                   |
| `subspecies`                                                      | `{ scientific, nameVi?, nameEn? }`                                                                            | Story margin note                   |
| `identification`, `dietDetails`, `habitatDetails`, `reproduction` | `{ labelVi, labelEn, valueVi, valueEn }[]`                                                                    | Profile chapter (field guide cards) |
| `ecologicalRoles`                                                 | same rows (role → meaning)                                                                                    | "Role" chapter                      |
| `worldDistribution`                                               | same rows (region → countries)                                                                                | Regions chapter                     |
| `mekongDistribution`                                              | `{ regionSlug?, provinceVi, provinceEn, siteVi, siteEn }[]`                                                   | Regions chapter chips               |
| `protection`                                                      | `{ iucnYear?, vnRedBook?, vnRedBookEdition?, decreeGroup? (IB, IIB), cites? (I, II, III), noteVi?, noteEn? }` | "Protection" chapter                |
| `sources`                                                         | `{ label, url }[]` (https, no `utm_*`)                                                                        | Sources list                        |
| `imageCredits`                                                    | `{ imageUrl?, author, sourceUrl?, license? }[]`; no `imageUrl` = whole album                                  | Hero and gallery captions           |

`redListStatus` is the current global IUCN category. The Vietnam Red Data Book category goes in `protection.vnRedBook`. The chatbot gets both and is told to mention both when they differ.

The research chapters add no journal checklist tasks, because Passport validates journal events against `JOURNAL_TASK_IDS`.

## Keeping regions in sync

`src/lib/catalog.ts` hydrates each direction separately. When you add or remove a province for a species, update both:

- the animal's `regionSlugs`;
- the region's `animalSlugs`.

The map only draws the five post-merger provinces: `an-giang`, `ca-mau`, `can-tho`, `dong-thap` and `vinh-long`. A species listed only under a pre-merger province therefore needs its parent as well:

- kien-giang → an-giang
- bac-lieu → ca-mau
- soc-trang and hau-giang → can-tho
- tien-giang → dong-thap
- ben-tre and tra-vinh → vinh-long

`mekongDistribution[].regionSlug` is display data only. It does not update `regionSlugs`.

## Adding species and simple games by script

Both scripts take `--inspect` (dry run with validation), `--publish` and `--restore BACKUP_PATH`. Run them with `node --import tsx --env-file=.env.local scripts/<name>.ts`. Backups go to `.cache/`.

- `scripts/publish-new-species.ts` creates the animals in `scripts/data/new-species.ts` (Còng cọc, Gà lôi nước Ấn Độ and Trích cồ, added October 2026). It copies their Wikimedia Commons photos to Cloudinary, fills `imageCredits`, adds each slug to its regions' `animalSlugs`, and refuses to overwrite an existing animal.
- `scripts/publish-species-games.ts` adds a `species-quiz` and a `species-matching` game from `src/data/species-quiz-games.ts` to species that had no playable game. It skips game IDs that already exist and keeps every other game.

After publishing, Firestore is the source: edit or disable these species and games in FireCMS.

All games live in `games`. The legacy `miniGame` field and the unused `gameDrafts` list were moved into `games` and removed from Firestore and FireCMS in October 2026 (`scripts/migrate-legacy-mini-games.ts`, backup in `.cache/legacy-mini-games/`). Mini games hidden behind newer games were kept as disabled `legacy-quiz` entries (Sếu đầu đỏ, Rái cá lông mũi, Cá sấu hoa cà). The app no longer reads `miniGame`: an animal without `games` has no game.

## 3D model and "View in AR"

`model3dUrl` (a `.glb` on Cloudinary, `resource_type: raw`) powers the "3D magnifier" chapter and the hero's "View in AR" button (`src/components/features/details/sections/ActionSection.tsx`). AR goes through `@google/model-viewer` (`ar-modes="webxr scene-viewer quick-look"`): WebXR in Chrome, otherwise Android Scene Viewer via an `intent://` link, or Quick Look in iOS Safari.

That `intent://` link is a Chrome feature. Firefox for Android is skipped by the library and in-app browsers (Zalo, Facebook, Messenger, TikTok) tend to ignore it, so `useArLaunch` (`src/hooks/use-ar-launch.ts`) checks `canActivateAR`, listens for `ar-status: failed` and otherwise shows `ArFallbackNote` with the alternatives built in `src/lib/ar-launch.ts`: the Scene Viewer **App Link** (`https://arvr.google.com/scene-viewer/1.1?file=…`, claimed by the Google app from any browser), an intent that reopens the page in Chrome, and the page link to copy. iOS outside Safari gets a Safari hint because there is no `ios-src` (USDZ) for Quick Look.
