# Eneden — Wildlife Website

Website song ngữ (Việt/Anh) giáo dục về động vật bản địa Đồng bằng sông Cửu Long.

**Stack:** Next.js 16 · React 19 · Tailwind v4 · Firebase (Firestore, Auth, Storage) · FireCMS v3 · Gemini AI

> Đọc [`AGENTS.md`](./AGENTS.md) trước khi code — nguồn sự thật duy nhất về architecture và quy tắc.

---

## Yêu cầu

| Công cụ      | Phiên bản                   |
| ------------ | --------------------------- |
| Node.js      | 22+                         |
| npm          | 10+                         |
| Firebase CLI | (tuỳ chọn, để deploy rules) |

---

## Lần đầu setup

```bash
git clone <repo-url> && cd Eneden
npm install

cp .env.local.example .env.local
# Điền Firebase config + AI_MODEL_API_KEY (xem .env.local.example)

npm run dev
```

Mở http://localhost:3000 — mặc định redirect sang `/vi`.

**Không có Firebase env?** App vẫn chạy với dữ liệu mẫu trong `src/data/seed-data.ts`.

**Seed lên Firestore** (cần `FIREBASE_SERVICE_ACCOUNT_JSON`):

```bash
npm run seed:firestore
```

---

## Scripts

| Lệnh                            | Mô tả                            |
| ------------------------------- | -------------------------------- |
| `npm run dev`                   | Dev server (Turbopack)           |
| `npm run build`                 | Production build                 |
| `npm run start`                 | Chạy bản build                   |
| `npm run lint`                  | ESLint                           |
| `npm run typecheck`             | TypeScript check                 |
| `npm run format`                | Prettier format                  |
| `npm run format:check`          | Kiểm tra format Prettier         |
| `npm run seed:firestore`        | Push seed data lên Firestore     |
| `npm run firebase:deploy:rules` | Deploy Firestore + Storage rules |

---

## Cấu trúc dự án

```text
Eneden/
├── src/
│   ├── app/
│   │   ├── [locale]/           # Trang public (vi, en)
│   │   │   ├── page.tsx        # Landing scrollytelling
│   │   │   ├── map/
│   │   │   ├── animal/[slug]/  # Chi tiết + /game
│   │   │   ├── quiz-personality/
│   │   │   ├── about-us/
│   │   │   └── details/[slug]/ # Redirect legacy → /animal/[slug]
│   │   ├── (cms)/cms/admin/    # FireCMS v3
│   │   └── api/chat/           # AI Chatbot streaming
│   ├── components/
│   │   ├── features/           # landing, map, details, quiz, about
│   │   ├── animal/             # ModelViewer3D, SponsorshipModal
│   │   ├── games/              # GameRouter, QuizGame
│   │   ├── chat/               # AiChatbot
│   │   └── ui/
│   ├── cms/                    # FireCMS collections config
│   ├── data/seed-data.ts       # Fallback + seed script source
│   ├── lib/                    # firebase, firestore, queries, ai
│   ├── messages/               # i18n (vi, en)
│   ├── store/                  # zustand (mapStore, userStore)
│   └── types/
├── public/
├── scripts/
│   └── seed-firestore.ts
├── firebase.json
├── firestore.rules
├── storage.rules
├── firestore.indexes.json
├── .env.local.example
├── package.json
├── AGENTS.md
└── BACKLOG.md
```

> **Lưu ý:** Nếu còn thư mục `FE/` hoặc `BE/` — đó là bản sao cũ trước khi flatten repo. Chỉ làm việc với `src/` ở root.

---

## Routes chính

| URL                     | Mô tả                            |
| ----------------------- | -------------------------------- |
| `/vi`                   | Trang chủ                        |
| `/vi/map`               | Bản đồ ĐBSCL tương tác           |
| `/vi/animal/:slug`      | Chi tiết loài + 3D + Sponsorship |
| `/vi/animal/:slug/game` | Mini game quiz                   |
| `/vi/quiz-personality`  | Viral quiz tính cách             |
| `/vi/about-us`          | Giới thiệu dự án                 |
| `/cms/admin`            | FireCMS (content team)           |

Locale: `vi` (mặc định), `en`. `/details/:slug` redirect sang `/animal/:slug`.

---

## Firebase & CMS

- Config CLI: `firebase.json`, `firestore.rules`, `storage.rules` ở **root repo**
- Client SDK: `src/lib/firebase.ts`
- CMS: FireCMS tại `/cms/admin` — collections `animals`, `regions`, `products`
- Deploy rules: `npm run firebase:deploy:rules` (cần `firebase login` trước)

---

## Deploy

- **Frontend:** Vercel (root = Next.js app).
- **Database / Auth / Storage:** Firebase.
- **CMS:** FireCMS embedded trong Next.js hoặc Firebase Hosting.
