# Repository Guidelines

## Project Structure & Module Organization

Eneden is a Vietnamese/English Mekong Delta wildlife website using Next.js 16 and React 19. Use Node.js 22+ and npm from the repository root.

- `src/app/[locale]/`: localized pages; `(engagement)/` groups map, animal, park, and passport routes.
- `src/app/api/`: server endpoints; `src/app/(cms)/`: embedded FireCMS.
- `src/components/features/`: feature UI; `src/components/ui/`: shared primitives.
- `src/lib/`: Firebase, queries, and domain logic; `src/store/`: Zustand state.
- `src/messages/`, `src/i18n/`: translations and locale configuration.
- `src/types/`, `src/data/`: shared models, map geometry, and experience configuration; `public/`: static assets. Test-only catalog fixtures live in `tests/fixtures/`.
- Tests live in `tests/` as `*.test.ts(x)`, mirroring the `src/` tree (`tests/lib/`, `tests/components/`, …); `scripts/` contains administrative utilities.

## Build, Test, and Development Commands

- `npm install`: install dependencies; preserve `.npmrc` peer-dependency settings.
- `npm run dev`: start webpack development server at `localhost:3000`.
- `npm run build` / `npm start`: build and serve production output.
- `npm run lint` / `npm run typecheck`: check ESLint rules and TypeScript.
- `npm test`: run every `tests/**/*.test.ts(x)`.
- `npm run format:check`: check Prettier formatting; `npm run format` rewrites files repository-wide.

## Coding Style & Naming Conventions

Use strict TypeScript without `any` and `@/` imports for `src/`. Prettier specifies two-space indentation, double quotes, semicolons, and trailing commas. ESLint enforces sorted imports and rejects untranslated JSX text.

Use PascalCase component names, camelCase functions, and existing neighboring filename conventions. Build mobile-first layouts with Tailwind v4; avoid handwritten CSS and inline styles. Use `motion/react` for animation and `next-intl` for all UI text in both locales. Wrap Firestore queries with TanStack Query; use Zustand for global client state.

## Testing Guidelines

Tests use `node:test` and `node:assert/strict` through `tsx`. Put regression tests under `tests/`, at the path mirroring the source they cover; `npm test` picks them up by glob. Import app code through `@/`. Translation checks for all namespaces live in `tests/messages.test.ts`. No coverage threshold is configured. Run tests, lint, typecheck, formatting checks, and production build; report blocked checks.

## Commit & Pull Request Guidelines

Recent commits commonly use `feat:`, `fix:`, and `refactor:` prefixes. Keep commits focused. PRs should describe behavior changes, link relevant issues, record validation, and include screenshots for UI changes in both locales and mobile layouts.

## Security & Configuration

Copy `.env.local.example` to `.env.local`; never commit credentials. Keep secrets server-side. Store media on Cloudinary and URLs in Firestore. Use `npm run firebase:deploy:rules` for Firestore rules; the broader script includes Storage. Manage content through FireCMS. Firestore is the only catalog source: preserve empty, not-found, and error states. Never import test fixtures into application code. Optional 3D requires `model3dUrl` in Firestore.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
