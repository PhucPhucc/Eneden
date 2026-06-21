# Eneden — Wildlife Website

> Đọc file này trước khi code bất cứ thứ gì. Đây là nguồn sự thật duy nhất cho dự án.

---

## Dự án là gì

Website song ngữ (Việt/Anh) giáo dục về 10–20 loài động vật bản địa ở Đồng bằng sông Cửu Long. Target: người trẻ Việt Nam. Phong cách: visual-first, scrollytelling, mobile-responsive.

---

## Stack — không bàn cãi

### Frontend

``` text
Next.js 16 (App Router) + TypeScript strict
Tailwind CSS — không viết CSS tay
Framer Motion — mọi animation
next-intl — i18n (vi / en)
react-simple-maps — bản đồ SVG TopoJSON
@tanstack/react-query — mọi API call, không dùng useEffect+fetch trực tiếp
zustand — global state (map selection, game state)
lucide-react — icons
```

### Backend

``` text
Express + TypeScript (ts-node / tsx watch)
Prisma ORM
PostgreSQL
Cloudinary — media (ảnh, video)
Payload CMS — admin panel cho content team
jsonwebtoken + express-jwt — auth admin
zod — validate request body/query
multer — nhận file upload trước khi đẩy lên Cloudinary
cors + helmet — security middleware
```

### Deploy

``` text
Frontend → Vercel
Backend + DB → Railway
Media → Cloudinary 
```

### Env vars

``` env
# frontend .env.local
NEXT_PUBLIC_API_URL=http://localhost:3001

# backend .env
DATABASE_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
JWT_SECRET=
```

---

## File/folder structure

``` text
# FRONTEND
app/
  [locale]/
    page.tsx                        ← Landing scrollytelling
    map/page.tsx                    ← Bản đồ tương tác
    area/[regionId]/page.tsx        ← Danh sách loài theo khu vực
    animal/[slug]/page.tsx          ← Chi tiết loài
    animal/[slug]/game/page.tsx     ← Mini game của loài

components/
  landing/
    HeroScene.tsx                   ← Full-screen hero video/image + text overlay
    ScrollSection.tsx               ← Wrapper cho mỗi act trong scrollytelling
    CounterStat.tsx                 ← Số liệu thống kê có counter animation
  map/
    VietnamMap.tsx                  ← react-simple-maps SVG, highlight ĐBSCL
    RegionPanel.tsx                 ← Side panel khi click khu vực
    LeaderLine.tsx                  ← SVG line nối region → info box
  animal/
    AnimalCard.tsx                  ← Card dùng ở listing (ảnh, tên, badge)
    AnimalHero.tsx                  ← Hero section trang detail
    FactGrid.tsx                    ← Grid fact cards có scroll animation
    ThreatList.tsx                  ← List mối đe dọa có icon
  games/
    GameRouter.tsx                  ← Đọc miniGame.type từ API → render đúng game
    MatchingGame.tsx
    PuzzleGame.tsx
    QuizGame.tsx
    SortGame.tsx
  ui/
    RedListBadge.tsx                ← Badge CR / EN / VU / NT với màu chuẩn
    LocaleSwitcher.tsx

lib/
  api.ts                            ← fetch wrapper, base URL từ env
  queries.ts                        ← tất cả TanStack Query query/mutation functions

store/
  mapStore.ts                       ← zustand: selectedRegionId

types/
  animal.ts
  region.ts

messages/
  vi.json                           ← UI strings only (button, nav, error, game instruction)
  en.json

# BACKEND
src/
  routes/
    animals.routes.ts               ← GET /api/animals, GET /api/animals/:slug
    regions.routes.ts               ← GET /api/regions, GET /api/regions/:slug
    admin.routes.ts                 ← CRUD animals/regions, yêu cầu JWT middleware
    upload.routes.ts                ← POST /api/admin/upload → Cloudinary → trả URL
  controllers/
    animals.controller.ts           ← logic xử lý request animals
    regions.controller.ts           ← logic xử lý request regions
    upload.controller.ts            ← nhận multer file → cloudinary.uploader.upload
  middleware/
    auth.middleware.ts              ← verify JWT, gắn req.user
    validate.middleware.ts          ← zod schema validation factory
    errorHandler.middleware.ts      ← global error handler
  schemas/
    animal.schema.ts                ← zod schemas cho create/update animal
    region.schema.ts
  prisma/
    client.ts                       ← export prisma singleton
    schema.prisma
    seed.ts                         ← seed 2-3 loài mẫu để dev
  app.ts                            ← khởi tạo express, gắn middleware, mount routes
  server.ts                         ← listen port, import app.ts
```

---

## Database schema (Prisma)

```prisma
model Animal {
  id                String         @id @default(cuid())
  slug              String         @unique
  nameVi            String
  nameEn            String
  scientificName    String
  redListStatus     RedListStatus
  heroImage         String
  galleryImages     String[]
  descriptionVi     String         @db.Text
  descriptionEn     String         @db.Text
  storyVi           String         @db.Text
  storyEn           String         @db.Text
  threats           String[]
  facts             Json           // [{ vi: string, en: string }]
  miniGame          Json           // { type: 'matching'|'puzzle'|'quiz'|'sort', config: {...} }
  conservationTrend String?
  population        String?
  regions           RegionAnimal[]
  createdAt         DateTime       @default(now())
  updatedAt         DateTime       @updatedAt
}

model Region {
  id            String         @id @default(cuid())
  slug          String         @unique
  nameVi        String
  nameEn        String
  province      String
  lat           Float
  lng           Float
  heroImage     String
  descriptionVi String         @db.Text
  descriptionEn String         @db.Text
  animals       RegionAnimal[]
}

model RegionAnimal {
  animalId  String
  regionId  String
  animal    Animal  @relation(fields: [animalId], references: [id])
  region    Region  @relation(fields: [regionId], references: [id])
  @@id([animalId, regionId])
}

enum RedListStatus { EX EW CR EN VU NT LC }
```

---

## API endpoints

``` text
# Public
GET  /api/animals                     ?status=CR&regionSlug=dong-thap
GET  /api/animals/:slug
GET  /api/regions
GET  /api/regions/:slug
GET  /api/regions/:slug/animals

# Admin — yêu cầu Bearer JWT
POST   /api/admin/animals
PUT    /api/admin/animals/:id
DELETE /api/admin/animals/:id
POST   /api/admin/regions
PUT    /api/admin/regions/:id
POST   /api/admin/upload              → { url: string } (Cloudinary URL)
```

---

## TypeScript types (frontend)

```typescript
// types/animal.ts
export type RedListStatus = 'EX' | 'EW' | 'CR' | 'EN' | 'VU' | 'NT' | 'LC';

export interface Animal {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  scientificName: string;
  redListStatus: RedListStatus;
  heroImage: string;
  galleryImages: string[];
  descriptionVi: string;
  descriptionEn: string;
  storyVi: string;
  storyEn: string;
  threats: string[];
  facts: { vi: string; en: string }[];
  miniGame: { type: 'matching' | 'puzzle' | 'quiz' | 'sort'; config: Record<string, unknown> };
  regions: Region[];
}

// types/region.ts
export interface Region {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  province: string;
  lat: number;
  lng: number;
  heroImage: string;
  descriptionVi: string;
  descriptionEn: string;
  animals?: Animal[];
  totalRedListCount?: number;
}
```

---

## Từng trang — làm gì, dùng gì

### `/` — Landing scrollytelling

- Framer Motion `useScroll` + `useTransform` cho parallax
- Mỗi section scroll = 1 act (ví dụ: cảnh báo → số liệu → kêu gọi hành động)
- Counter animation dùng `IntersectionObserver` khi scroll đến số liệu
- Hero: full-screen video (team truyền thông cung cấp) + text overlay
- CTA cuối trang → `/map`
- Không gọi API, content tĩnh

### `/map` — Bản đồ tương tác

- `react-simple-maps` + TopoJSON Việt Nam chia theo tỉnh
- Highlight 13 tỉnh ĐBSCL, phần còn lại mờ
- Click tỉnh → zustand `setSelectedRegion(regionId)` → `RegionPanel` mở ra
- `RegionPanel` hiện: tên khu vực, số loài, thumbnail 3–5 loài, nút → `/area/:regionId`
- API: `GET /api/regions` (load 1 lần, cache bằng TanStack Query)

### `/area/:regionId` — Danh sách loài

- Header: ảnh khu vực, tên, mô tả ngắn
- Grid: `AnimalCard` (2 col mobile / 4 col desktop)
- Filter client-side theo `redListStatus`
- API: `GET /api/regions/:slug/animals`

### `/animal/:slug` — Chi tiết loài

Thứ tự section từ trên xuống:

1. `AnimalHero` — ảnh full-width, tên Việt/Latin, `RedListBadge`
2. Story — narrative text + ảnh minh họa (cuộn xen kẽ)
3. `FactGrid` — scroll-triggered animation từng card
4. `ThreatList` — icon + text từng mối đe dọa
5. Gallery — lightbox ảnh
6. CTA → `/animal/:slug/game`
  
- API: `GET /api/animals/:slug`

### `/animal/:slug/game` — Mini game

- `GameRouter` đọc `animal.miniGame.type` → render đúng component
- Framer Motion cho drag, drop, animation transition
- State lưu local (không cần persist)
- Kết quả: score screen + nút chơi lại

| type | Component | Cơ chế |
| `matching` | `MatchingGame` | Kéo thẻ ảnh nối với thẻ text |
| `puzzle` | `PuzzleGame` | Ghép mảnh ảnh bị cắt |
| `quiz` | `QuizGame` | 3–5 câu trắc nghiệm |
| `sort` | `SortGame` | Drag-drop sắp xếp timeline |

---

## Quy tắc code — không ngoại lệ

``` text
TypeScript strict — không dùng `any`
Tailwind only — không inline style, không CSS module
Mobile-first — class base trước, sm: md: lg: sau
Images — next/image + Cloudinary loader, priority cho ảnh hero
API calls — TanStack Query, không useEffect+fetch
UI strings — useTranslations() của next-intl, không hardcode text
Content dài — lấy từ API field nameVi/nameEn/storyVi/storyEn
Animation — useReducedMotion() để tắt khi người dùng yêu cầu
Game config — đọc từ props, không hardcode bên trong component
```

---

## Thứ tự build

``` text
BACKEND (làm trước, unblock frontend)
1. Express boilerplate: app.ts + server.ts + cors + helmet + global errorHandler
2. Prisma connect PostgreSQL, chạy migrate, viết seed 3 loài mẫu (lu-ot, ca-sau, ran-ho-mang)
3. animals.routes + regions.routes — public GET endpoints
4. auth.middleware JWT + admin.routes — CRUD endpoints có guard
5. upload.routes + multer + Cloudinary integration
6. Payload CMS setup + hướng dẫn content team
7. Deploy Railway

FRONTEND (dùng mock data cho đến khi backend sẵn)
1. Next.js setup + tất cả packages
2. types/ + lib/api.ts + lib/queries.ts
3. /animal/:slug page
4. /area/:regionId page
5. /map page
6. / landing page
7. /animal/:slug/game — QuizGame trước, rồi MatchingGame
8. Swap mock data → API thật
9. i18n: vi.json + en.json đầy đủ
```

---

# *Team: 3 truyền thông · 1 fullstack · 2 backend — Phase 1: ĐBSCL, 10–20 loài*

---

## Cursor Cloud specific instructions

> The blueprint above is aspirational. These notes describe how the repository **actually** runs today.

### Repo layout & package manager

- This is an **npm workspaces** monorepo (root `package.json` lists workspaces `FE` and `BE`). Both have `package-lock.json` → use **npm**, not pnpm/yarn. `FE/README.md` mentions `pnpm` but that is incorrect for this repo.
- Install everything from the repo root with `npm install` (the update script already does this). This installs both workspaces.
- Node 22 works fine. `FE/.husky/pre-commit` hardcodes a Node v24 path and calls `npm run type-check` (the real script is `typecheck`), but git hooks are not active in this environment, so commits are not blocked.

### FE (`/workspace/FE`) — the runnable product

- "Eneden — Vanishing Canopies": Next.js 16 + React 19 + Tailwind v4 immersive storytelling site. This is the only currently runnable app.
- Run/check from `FE/` (scripts in `FE/package.json`): `npm run dev` (Turbopack, `http://localhost:3000`), `npm run build`, `npm run lint`, `npm run typecheck`, `npm run format:check`.
- No env vars are needed for FE dev.
- Routing: `/` redirects (307) to the default locale `/vi`. Locales are `vi` (default), `en`, `zh` (`src/i18n/config.ts`). Locale-routed pages live under `src/app/[lang]`.
- `/[lang]/map` and `/[lang]/details` are intentional **stubs** — the map page shows only a loading cube / blank area. This is expected, not a bug.
- The Next.js build/dev prints a harmless "multiple lockfiles / inferred workspace root" warning because of the root + `FE` lockfiles. Safe to ignore.

### BE (`/workspace/BE`) — incomplete skeleton, not runnable

- `BE/server.js` imports `./src/app.js`, but `BE/src/` does not exist yet, so `npm run dev` (`node --watch server.js`) fails with `ERR_MODULE_NOT_FOUND`. `server.js` also references `mongoose` which is not a dependency. Do not expect the backend to start until `src/app.js` (and related code) is implemented.
