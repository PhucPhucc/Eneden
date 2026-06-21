# Repository Guidelines

## Project Structure & Module Organization
This directory is the backend workspace for Eneden. Source code lives in `src/`:

- `src/app.ts` configures Express middleware and mounts API routes.
- `src/server.ts` loads environment variables and starts the server.
- `src/routes/` defines route modules such as `animals.routes.ts` and `admin.routes.ts`.
- `src/controllers/` contains request handlers.
- `src/middleware/` contains auth, validation, and error handling.
- `src/prisma/` contains `schema.prisma`, migrations, the Prisma client singleton, and `seed.ts`.

No test or asset directories are currently present. Keep new backend code under `src/` and follow the existing route/controller/middleware split.

## Build, Test, and Development Commands
Use npm in this workspace.

- `npm install` installs backend dependencies.
- `npm run dev` starts the API with `tsx watch src/server.ts`.
- `npm run build` runs `tsc` for TypeScript validation. The current `tsconfig.json` has `noEmit`, so this does not create `dist/`.
- `npm run start` runs `node dist/server.js`; only use it when compiled output exists.
- `npm run db:migrate` runs Prisma migrations in development.
- `npm run db:seed` seeds sample data via `src/prisma/seed.ts`.
- `npm run db:studio` opens Prisma Studio.

## Coding Style & Naming Conventions
Use strict TypeScript and avoid `any`. This project uses ESM with explicit `.ts` import extensions, as in `import app from './app.ts'`. Prefer two-space indentation, single quotes in TypeScript, and small functions with typed request/response boundaries. Name files by role: `*.routes.ts`, `*.controller.ts`, `*.middleware.ts`, and `*.schema.ts`. Validate request bodies and query parameters with Zod before controller logic.

## Testing Guidelines
No test runner is configured yet. Until one is added, run `npm run build` before handing off changes. When adding tests, prefer colocated backend tests such as `src/controllers/animals.controller.test.ts` or a dedicated `src/__tests__/` directory, and add an `npm test` script in the same change.

## Commit & Pull Request Guidelines
Recent commits are short, imperative messages, sometimes with a scope, for example `fix(be): correct SIGINT handler in server.ts` or `fix prisma client`. Use concise imperative subjects; add a scope like `be`, `prisma`, or `auth` when helpful.

Pull requests should include a summary, commands run, environment or migration notes, and screenshots only when API behavior is shown through tools such as Prisma Studio. Link related issues and call out breaking API or schema changes.

## Security & Configuration Tips
Keep secrets out of git. Required local variables include `DATABASE_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `JWT_SECRET`; `FRONTEND_URL` controls CORS origin.
