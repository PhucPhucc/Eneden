# Eneden Backend

Express + TypeScript API for the Eneden wildlife education site. This workspace owns the PostgreSQL data model, Prisma migrations, public animal/region endpoints, and JWT-protected admin CRUD APIs.

## Stack

- Node.js 22
- Express 5
- TypeScript strict mode
- Prisma 7 + PostgreSQL
- `dotenv` for local configuration
- `helmet` and `cors` for baseline HTTP security
- `express-jwt` / `jsonwebtoken` for admin auth
- `multer` and Cloudinary for planned media uploads

This repository uses npm workspaces. Use npm, not pnpm or yarn.

## Setup

From the repository root:

```bash
npm install
```

Or from this workspace:

```bash
cd BE
npm install
```

Create `BE/.env` before running the API:

```env
PORT=3001
FRONTEND_URL=http://localhost:3000

DATABASE_URL=postgresql://eneden:eneden@localhost:5432/eneden_db

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

JWT_SECRET=change-me-local-dev-secret
```

`BE/.env` is gitignored. Keep real database, Cloudinary, and JWT secrets out of git.

## Database

Prisma schema:

```text
src/prisma/schema.prisma
```

Migrations:

```text
src/prisma/migrations/
```

Run migrations and seed data from `BE/`:

```bash
npm run db:migrate
npm run db:seed
```

The seed currently creates one sample animal with slug `lu-ot`.

## Development

Run the API in watch mode:

```bash
cd BE
npm run dev
```

The server listens on `PORT` from `.env`, defaulting to `3001`.

Build/type-check:

```bash
npm run build
```

The build script runs `tsc`. The current `tsconfig.json` has `noEmit: true`, so it validates TypeScript but does not create `dist/`. Because of that, `npm run start` only works after compiled output exists.

Run integration tests:

```bash
npm test
```

Open Prisma Studio:

```bash
npm run db:studio
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start `tsx watch src/server.ts` |
| `npm run build` | Run TypeScript validation |
| `npm test` | Run Node integration tests through `tsx` |
| `npm run start` | Run `node dist/server.js` when compiled output exists |
| `npm run db:migrate` | Run Prisma development migrations |
| `npm run db:seed` | Seed sample data |
| `npm run db:studio` | Open Prisma Studio |

## Project Structure

```text
src/
  app.ts                  Express app, middleware, route mounting
  server.ts               dotenv load, listen, shutdown handler
  controllers/
    animals.controller.ts Public animal request handlers
    regions.controller.ts Public region request handlers
    admin.controller.ts   JWT-protected admin CRUD handlers
  middleware/
    auth.middleware.ts    JWT middleware factory
    errorHandler.middleware.ts
    validate.middleware.ts
  prisma/
    client.ts             Prisma singleton
    schema.prisma         PostgreSQL schema
    seed.ts               Development seed
  routes/
    animals.routes.ts
    regions.routes.ts
    admin.routes.ts
    upload.routes.ts
  schemas/
    animal.schema.ts
    region.schema.ts
tests/
  api.integration.test.ts
```

Use ESM imports with explicit `.ts` extensions, matching the existing source files.

## Current API

Public endpoints:

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/animals` | List animals. Supports `status` and `regionSlug` query filters. |
| `GET` | `/api/animals/:slug` | Fetch one animal by slug. Returns `404` when missing. |
| `GET` | `/api/regions` | List regions. |
| `GET` | `/api/regions/:slug` | Fetch one region by slug. Returns `404` when missing. |
| `GET` | `/api/regions/:slug/animals` | List animals linked to one region. Returns `404` when the region is missing. |

Admin endpoints require `Authorization: Bearer <jwt>` signed with `JWT_SECRET`:

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/admin/animals` | Create an animal. Optional `regionIds` links regions. |
| `PUT` | `/api/admin/animals/:id` | Update an animal. Optional `regionIds` replaces region links. |
| `DELETE` | `/api/admin/animals/:id` | Delete an animal and its region links. |
| `POST` | `/api/admin/regions` | Create a region. |
| `PUT` | `/api/admin/regions/:id` | Update a region. |

Example:

```bash
curl http://localhost:3001/api/animals
curl "http://localhost:3001/api/animals?status=CR"
curl http://localhost:3001/api/animals/lu-ot
curl http://localhost:3001/api/regions/dong-thap/animals
```

## Implementation Status

The backend skeleton is present and runnable once PostgreSQL and `.env` are configured.

Working today:

- Express app startup
- Global `helmet`, `cors`, JSON parsing, and error handler middleware
- Prisma client and schema
- Public animal list/detail controller
- Public region list/detail/animals controllers
- JWT-protected admin animal and region CRUD controllers
- Zod schemas for animal and region create/update payloads
- Integration tests for region animals and admin JWT routes
- Development seed for one sample animal

Still to implement:

- Real `upload.routes.ts` multer + Cloudinary upload handler

At the moment, `upload.routes.ts` is still a placeholder that mounts the same animal handlers as `animals.routes.ts`.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port. Defaults to `3001`. |
| `FRONTEND_URL` | No | CORS origin. Defaults to `*` when omitted. |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma. |
| `CLOUDINARY_CLOUD_NAME` | For uploads | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | For uploads | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | For uploads | Cloudinary API secret. |
| `JWT_SECRET` | For admin auth | JWT signing/verification secret. |

## Troubleshooting

If `npm run db:migrate` or `npm run dev` fails with a Prisma connection error, confirm PostgreSQL is running and `DATABASE_URL` points at an existing database.

If `npm run start` fails with a missing `dist/server.js`, use `npm run dev` for local development. The current TypeScript build validates only and does not emit compiled files.
