# Typing game — gõ chữ cùng cò ốc

Typing uses the existing journal components, colour tokens and typography from
the animal pages, Passport and Quiz. No additional runtime dependencies are added.

## Play

Read falling words, type a suitable word, then press Enter or Send. Accents and
case are ignored. Input is submitted only after IME composition finishes.
Letters leave the companion at the bottom one by one and travel to the reserved
card. The target stops falling while letters arrive. Other words keep moving;
the next word can be typed immediately.

Correct words earn 10 points. Unsuitable words lose 5, with a floor of zero.
Unmatched input costs nothing. Missing a suitable word resets the streak;
letting a distractor pass has no penalty. Streaks do not multiply points.
Defaults are 60 seconds and a target of 50 points. Final in-flight submissions
settle before the result appears. Tab hiding pauses time and animation; Resume
is explicit. Reduced-motion users see the reserved target and letter completion
without travelling letters. The introduction has a single Start button.

## CMS and compatibility

In CMS, open the Asian openbill (cò ốc) record and add a `games` entry with stable `id`, `type: "typing"`, `version: 1`, bilingual
title/description, and `enabled`. The route ism tắt đơn hàng
`/{locale}/animal/{slug}/game/{id}`. Existing `miniGame.type: "typing"` still uses
the shared legacy adapter when `games` is absent. `games: []` still disables games.

The config contains:

- `durationSeconds`: integer 15–300, default 60.
- `fallSpeed`: integer 1–20, default 5, percentage of arena height per second; constant throughout the round.
- `spawnIntervalMs`: integer 500–10000, default 2400; up to three visible cards.
- Set `isValidForAnimal` to true for correct words and false for distractors. Save and reload the animal game route to apply changes. The development `/typing-preview` uses sample content rather than CMS.
- `targetScore`: positive integer 10–10000, default 50; choose a reachable target
  and playtest it with the intended duration and vocabulary.
- `typingWords`: 1–100 entries, with at least one suitable word. Each entry has
  optional stable `id`, `word` (VI), `wordEn`, `category` (`habitat`, `food`,
  `behavior`, `threat`, `misc`), boolean `isValidForAnimal`, and non-empty
  `factVi`/`factEn` explaining the answer. `sourceUrl` is optional HTTPS.
- `companionImageUrl`: optional HTTPS Cloudinary image. Prefer a transparent
  PNG/WebP, square canvas with padding and feet near the bottom. The UI uses a
  journal paw sticker until an image is configured. Image generation is deferred.

Words are limited to 40 characters and must be unique after accent-insensitive
normalization in **both** languages. Old CMS array encodings (JSON or numeric
maps) are accepted; invalid booleans, non-finite numbers and unsafe URLs are not.
Old typing content without bilingual explanation text needs updating before it
can be enabled. No content seed, publication or Firebase write runs automatically.

Only `GameRouter` records completion via `game:<animalSlug>:<gameId>`. Replays are
deduplicated by the existing Passport store. Typing does not use matching stamps
or the old `hasStamp` API. Progress is local; existing authentication/sync handles
cloud persistence.

## Checks

Tests in `src/lib/typing-game.test.ts` cover normalization, reserved targets,
one-time scoring, pause, end-of-round flights, practice, penalties, missed cards,
new rounds, letter trajectory, config validation, catalog and Passport wiring.
They are registered in `npm test`.

Before release, verify VI/EN on desktop and portrait mobile with the software
keyboard open: enter a full phrase, compose Vietnamese text, submit twice,
pause during flight, switch tabs, win, lose, replay, and inspect Passport.
Check reduced motion and missing/invalid CMS data. Use actual species facts
reviewed by the content team, not preview data.
