# Eneden — Wildlife Website

Website song ngữ (Việt/Anh) giáo dục về động vật bản địa Đồng bằng sông Cửu Long.

**Stack:** Next.js 16 · React 19 · Tailwind v4 · Firebase (Firestore, Auth) · Cloudinary · FireCMS v3 · Gemini AI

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

**Cần cấu hình Firebase:** nội dung động vật, tỉnh, vườn và hồ sơ loài chỉ đọc từ Firestore. Thiếu cấu hình hoặc lỗi kết nối sẽ hiển thị thông báo và nút thử lại; collection rỗng không được thay bằng dữ liệu mẫu.

Repo không cung cấp lệnh seed database. Quản lý nội dung Firestore qua FireCMS tại `/cms/admin`. Dữ liệu giả dùng cho test được tách riêng trong `tests/fixtures/`, không được import vào ứng dụng.

Xem [checklist dữ liệu Firebase](docs/firebase-catalog.md) để kiểm tra Document ID, quan hệ tỉnh–loài, marker vườn, model 3D và quiz tính cách.

---

## Scripts

| Lệnh                            | Mô tả                      |
| ------------------------------- | -------------------------- |
| `npm run dev`                   | Dev server (webpack)       |
| `npm run build`                 | Production build           |
| `npm run start`                 | Chạy bản build             |
| `npm run lint`                  | ESLint                     |
| `npm run typecheck`             | TypeScript check           |
| `npm test`                      | Node test runner qua tsx   |
| `npm run format`                | Prettier format            |
| `npm run format:check`          | Kiểm tra format Prettier   |
| `npm run firebase:deploy:rules` | Chỉ deploy Firestore rules |

---

## Cấu trúc dự án

```text
Eneden/
├── src/
│   ├── app/
│   │   ├── [locale]/           # Trang public (vi, en)
│   │   │   ├── page.tsx        # Landing scrollytelling
│   │   │   ├── (engagement)/  # map, animal/[slug], park/[slug], passport, quiz-personality, spatial-animal
│   │   │   ├── about-us/
│   │   │   └── details/[slug]/ # Redirect legacy → /animal/[slug]
│   │   ├── (cms)/cms/admin/    # FireCMS v3
│   │   └── api/chat/           # AI Chatbot streaming
│   ├── components/
│   │   ├── features/           # landing, map, details, park, animal, games, chat…
│   │   ├── providers/          # query, auth, gamification
│   │   └── ui/
│   ├── cms/                    # FireCMS collections config
│   ├── data/                  # Map geometry, game/story configuration, badge definitions
│   ├── lib/                    # firebase, firestore, queries, ai
│   ├── messages/               # i18n (vi, en)
│   ├── store/                  # zustand (mapStore, userStore)
│   └── types/
├── public/
├── tests/fixtures/             # Synthetic test data only
├── scripts/
│   ├── set-admin-claim.ts
│   └── set-partner-claim.ts
├── firebase.json
├── firestore.rules
├── storage.rules
├── firestore.indexes.json
├── .env.local.example
├── package.json
└── AGENTS.md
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
- CMS: FireCMS tại `/cms/admin` — collections `animals`, `regions`, `products`, `parks`, `parkAnimalRecords`, `contactSubmissions`
- Deploy rules: `npm run firebase:deploy:rules` (cần `firebase login` trước)
- Media nội dung: upload lên Cloudinary và lưu URL trong Firestore. Script `firebase:deploy` tổng quát vẫn gồm Storage; không dùng script đó khi chỉ muốn deploy Firestore rules.
- `ParkAnimalManagementCard` được giữ cho đợt phát triển sau, chưa nối vào UI. Bản đồ vườn hiện chỉ tải hồ sơ loài, không tải lịch sử sightings.

---

## Deploy

- **Frontend:** Vercel (root = Next.js app).
- **Database / Auth:** Firebase.
- **Media:** Cloudinary.
- **CMS:** FireCMS embedded trong Next.js tại `/cms/admin`.
