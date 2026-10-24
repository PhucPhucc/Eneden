# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Source of truth:** [`AGENTS.md`](./AGENTS.md) holds the coding style, testing, commit, and security rules. Read it first; this file adds only commands and cross-file architecture notes.

Eneden is a bilingual (vi/en) educational site about Mekong Delta wildlife: a single Next.js 16 / React 19 app at the repo root, source in `src/`.

**Do not use:** pnpm/yarn or the old Express/Prisma backend (the legacy `FE/`/`BE/` copies have been removed).

## Commands

Run everything from the repo root with npm (Node 22+). Keep the `.npmrc` peer-dependency settings.

Run a single test file with `node --import tsx --test src/lib/gamification.test.ts`.

`npm test` runs only the files listed in the `test` script. A new `*.test.ts(x)` file must be added to that list.

Before reporting work done, run tests, lint, typecheck, format:check, and build. Say which checks were blocked and why.

Deploy: Docker image on a VPS behind Caddy, built and shipped by `.github/workflows/ci.yml` (CI on every PR/push, CD on green `main`). CI runs `next build` on the runner and the `Dockerfile` only packages `.next/standalone`; `NEXT_PUBLIC_*` are inlined at that build step, so changing one needs a rebuild. See `docs/deploy-vps.md`.

Admin scripts: `npm run cms:set-admin` / `cms:set-partner` set FireCMS custom claims. `npm run firebase:deploy:rules` deploys only the Firestore rules. `npm run shop:seed` creates the three sample shop products (admin SDK + Cloudinary upload).

## Architecture

- **Routing and i18n:** `src/proxy.ts` is the Next 16 replacement for middleware. It runs next-intl locale routing and skips `api` and `cms`. Locales (`vi` default, `en`) are defined in `src/i18n/config.ts`. Translations are TS modules per namespace in `src/messages/{vi,en}/`, aggregated by `index.ts`. Game copy is grouped under `src/messages/{vi,en}/game/` (mini-games `game`, `matching`, `ranger`, and the story game `soTay`, whose chapter files use the line ids from `docs/so-tay-cua-ngoai-chuong-1.md`). Every namespace must exist in both locales. ESLint rejects literal JSX text.
- **Pages:** `src/app/[locale]/page.tsx` is the scrollytelling landing page. `[locale]/(engagement)/` groups the interactive routes (map, animal (species library), animal/[slug], park/[slug], passport) under `engagement-providers.tsx`. `[locale]/(event)/chuyen-xe` is the one-off "Chuyến xe Eneden" event game and TV wall (same providers, no chat widget); all its data lives under `busTrip/{eventCode}` so it can be purged after the event (`docs/chuyen-xe-eneden.md`). `[locale]/(game)/kiem-lam` is "Kiểm Lâm Mê Kông", a 2.5D canvas game (Passport providers, no chat widget; `docs/ranger-game.md`). `(game)/so-tay` is the story game "Sổ Tay Của Ngoại" (dev-only for now): beats in `src/data/so-tay/world.ts` drive dialogue scenes from `src/data/so-tay/chuong-1.ts`, reusing the ranger tile engine (`docs/so-tay-cua-ngoai-chuong-1.md` §9). `[locale]/shop` and `shop/[slug]` are the product showroom with a local cart; they sit outside `(engagement)` (no auth, no chat) and `shop/layout.tsx` mounts the cart dock (`docs/shop.md`).
- **Data flow:** Firestore is the only catalog source; there is no seed data and no fallback. The flow is `src/lib/firebase.ts` (client SDK) → `src/lib/firestore.ts` (raw getters) → `src/lib/catalog.ts` (hydrating animal↔region relations) → `src/lib/queries.ts` (TanStack Query hooks with key factories). UI must handle empty, not-found, and error states (`src/components/ui/catalog-feedback`). Shop products follow the same shape outside `firestore.ts`: `src/lib/shop.ts` (getters) → `src/lib/shop-queries.ts` (hooks), with pure parsing/pricing in `src/lib/products.ts`, combo pricing (`bundles/{slug}`, applied automatically in the cart) in `src/lib/bundles.ts` and cart math in `src/lib/cart.ts`. Server-only code uses `src/lib/firebase-admin.ts`. Fixtures in `tests/fixtures/` must never be imported into app code.
- **CMS:** FireCMS v3 is embedded at `src/app/(cms)/cms/admin`. Collection configs live in `src/cms/collections/`, and admin/partner access is based on custom claims. Media goes to Cloudinary, and only URLs are stored in Firestore. Research fields on animals (taxonomy, field-guide rows, distribution, `protection`, sources, image credits) are parsed in `src/lib/animal-research.ts`; `docs/species-research.md` describes their shapes.
- **API routes (`src/app/api/`):** `chat` streams the Gemini chatbot, with its system prompt built from Red List animals in `src/lib/ai.ts`. `contact` is rate-limited. `visitors` serves the visitor counter. `preorder` validates a cart + contact details, reprices them with the admin SDK and appends a row to a Google Sheet (`src/lib/google-sheets.ts`, env `PREORDER_SHEET_ID`). There is no online payment or donation flow; sponsorship was removed.
- **Analytics:** `AnalyticsTracker` (locale layout) and `trackFeature()` (`src/lib/analytics-client.ts`) post feature-usage events to `api/analytics`, stored in the server-only `analyticsEvents` collection. `[locale]/admin/analytics` is the admin-claim dashboard with Gemini insights (`api/admin/analytics`, `docs/analytics.md`).
- **Shared helpers:** reuse `src/lib/guards.ts` (runtime type guards, slug check), `locale-text.ts` (`localize(entry, "name", locale)` for `*Vi`/`*En` fields), `math.ts` (`clamp`/`lerp`/`smoothstep`) and `seeded-random.ts` instead of re-implementing them. Media-query hooks live in `src/hooks/use-media-query.ts`.
- **Client state:** Zustand stores live in `src/store/`: `userStore` holds Passport progress (including map pin discoveries), `mapStore` holds map selection state, `cartStore` holds the shop cart (persisted as `eneden-cart-store`, items only, no prices), `orderStore` keeps the visitor's pre-order receipts and remembered contact details (`eneden-orders-store`, device-local only). Progress sync to Firestore goes through `src/lib/user-progress-sync.ts` and `progress-save-queue.ts`.
- **Passport:** progress is one set of event strings (schema v3, `users/{uid}.events`). `src/lib/gamification.ts` builds and validates events and derives catalog-free achievements (so unlock toasts work on any page); `src/lib/passport-dashboard.ts` combines events with the Firestore catalog into species pages, park/province visas, completion rank and catalog milestones. Achievements are defined in `src/data/gamification.ts`, with copy in `messages/*/gamification.ts`. The landing page's closing notebook (`landing/notebook/`) records `pledge:<id>` events (`PLEDGE_IDS`), which earn achievements but no stamp.
- **Field-journal design system:** the animal page's look (kraft paper, tape, ink, stamps) lives in `src/components/ui/journal/` (`JournalPage`, `JournalSection`, `ChapterHeading`, `PaperCard`, `StickerButton`, `Polaroid`, …) with tokens in `globals.css`. Use it rather than hand-writing ink shadows; see `docs/design-system.md`. The landing page is `.dark`; add the `light` class to re-open the light theme (and stop `dark:` variants) for paper pieces inside it.
- **Games:** `src/components/features/games/` (GameRouter, quiz, matching, crane-flight, otter-river, ecosystem-arcade) keeps pure game logic in matching `src/lib/*.ts` modules, which carry the tests. Static game and story config lives in `src/data/`. See `docs/animal-games.md`.
