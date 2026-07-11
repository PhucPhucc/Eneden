# Eneden — Wildlife Website

> Đọc file này trước khi code bất cứ thứ gì. Đây là nguồn sự thật duy nhất cho dự án.

---

## Dự án là gì

Website song ngữ (Việt/Anh) giáo dục về 10–20 loài động vật bản địa ở Đồng bằng sông Cửu Long. Target: người trẻ Việt Nam. Phong cách: visual-first, scrollytelling, mobile-responsive.

---

## Stack — không bàn cãi

### Frontend

```text
Next.js 16 (App Router) + TypeScript strict
Tailwind CSS v4 — không viết CSS tay
Motion (package `motion`, import `motion/react`) — mọi animation & scrollytelling
next-intl (vi / en) — hỗ trợ đa ngôn ngữ
react-simple-maps — bản đồ SVG TopoJSON ĐBSCL
@tanstack/react-query — quản lý state và cache truy vấn dữ liệu
zustand — global state (map selection, game state, user stamps)
lucide-react — icons
Vercel AI SDK (@ai-sdk/react + @ai-sdk/google) — tích hợp AI Chatbot trực tiếp trên web
@google/model-viewer — nhúng mô hình 3D chọn lọc (Lightweight 3D)
html-to-image — xuất ảnh chia sẻ viral cho Quiz & Chứng nhận bảo tồn
```

> As-built: animation dùng package **`motion`** (Motion for React), không phải `framer-motion`. i18n dùng **`next-intl`**. Chỉ dùng **`html-to-image`** (không có `html2canvas`). `typesense` có trong `package.json` nhưng **chưa import** trong `src/`.

### Backend & Serverless Architecture

```text
Firebase Firestore — NoSQL Database (lưu catalog động vật, khu vực, huy hiệu user, shop, affiliate)
Firebase Auth — Google Login 1 chạm (cho hệ thống tem/badge/sponsorship) & Admin auth
Cloudinary — lưu & CDN media (ảnh hero/gallery, âm thanh soundscape, file 3D GLTF/GLB)
FireCMS v3 — CMS native cho Firestore dành cho content team quản lý nội dung song ngữ
Gemini 2.5 Flash / OpenAI API — LLM xử lý AI Chatbot sinh thái (đưa Eneden data vào System Prompt)
VietQR / PayOS API — tạo mã QR chuyển khoản ủng hộ từ 5.000đ & thanh toán Shop tự động
```

> **Không dùng Firebase Storage** — Firestore chỉ lưu URL string trỏ tới Cloudinary. Content team upload trên Cloudinary dashboard (hoặc API upload sau), rồi dán URL vào FireCMS.

### Deploy

```text
Frontend → Vercel
Database / Auth → Firebase (Firestore + Auth)
CMS → FireCMS embedded trong Next.js (`/cms/admin`)
Media → Cloudinary CDN
```

Firebase CLI config ở **root repo** (`firebase.json`, `firestore.rules`). Deploy Firestore rules: `firebase deploy --only firestore:rules` (không deploy Storage).

### Env vars

```env
# .env.local (root)

# Firebase client (public) — lấy từ Project settings → Your apps → Web app
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=   # vẫn có trong Firebase web config; app không upload lên Storage
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Cloudinary (media CDN)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=     # public — dùng cho URL transform nếu cần
CLOUDINARY_API_KEY=                    # server-only — upload API (Phase 2)
CLOUDINARY_API_SECRET=                 # server-only — never commit

# AI Chatbot (server-side only)
AI_MODEL_API_KEY=

# Firebase Admin — seed / claim scripts only (never commit)
# Cách 1 (khuyến nghị): lưu key thành firebase-adminsdk.json ở root
FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-adminsdk.json
# Cách 2 (thay thế): JSON inline 1 dòng
# FIREBASE_SERVICE_ACCOUNT_JSON=

# Sponsorship VietQR (optional — dev dùng placeholder)
NEXT_PUBLIC_VIETQR_BANK_ID=
NEXT_PUBLIC_VIETQR_ACCOUNT_NO=
NEXT_PUBLIC_VIETQR_ACCOUNT_NAME=

# Casso webhook — xác nhận CK tự động (server-only, không commit)
# Webhook URL: https://eneden.id.vn/api/webhook/casso
CASSO_WEBHOOK_SECRET=
```

> As-built: file mẫu thực tế là [`.env.local.example`](.env.local.example) — dùng `FIREBASE_SERVICE_ACCOUNT_PATH` (hoặc `_JSON`), bộ `NEXT_PUBLIC_VIETQR_*`, và `CASSO_WEBHOOK_SECRET` (Key bảo mật Webhook V2 trên Casso Dashboard).

### Media workflow (Cloudinary)

```text
1. Upload file lên Cloudinary (dashboard hoặc Media Library)
   — Ảnh: folder eneden/animals/{slug}/, eneden/regions/{slug}/
   — 3D/audio: resource type "raw" ( .glb, .mp3 )
2. Copy secure/public URL (https://res.cloudinary.com/{cloud_name}/...)
3. Dán URL vào field tương ứng trong FireCMS (heroImage, model3dUrl, galleryImages, …)
4. Firestore lưu URL; frontend đọc URL — không qua Firebase Storage
```

Static assets cố định (logo, member photos) → `public/` trên Vercel, không cần Cloudinary.

---

## File/folder structure

```text
# REPO ROOT — single Next.js app (source trong src/, không dùng FE/ hay BE/)
Eneden/
├── src/
│   ├── app/
│   │   ├── [locale]/                 # Trang public (vi, en)
│   │   │   ├── page.tsx              # Landing scrollytelling
│   │   │   ├── map/page.tsx          # Bản đồ ĐBSCL
│   │   │   ├── animal/[slug]/        # Chi tiết loài + Sponsorship + 3D
│   │   │   │   └── game/page.tsx     # Mini game quiz
│   │   │   ├── park/[slug]/          # Vườn đối tác — bản đồ minh hoạ + khu vực loài (Giai đoạn 3)
│   │   │   ├── quiz-personality/     # Viral quiz tính cách
│   │   │   ├── passport/             # Explorer Passport (đã có — Giai đoạn 2, PARTIAL)
│   │   │   ├── about-us/
│   │   │   └── details/[slug]/       # Legacy redirect → /animal/[slug]
│   │   ├── (cms)/cms/admin/          # FireCMS v3
│   │   ├── api/chat/route.ts         # AI Chatbot streaming (runtime nodejs)
│   │   └── api/webhook/casso/route.ts # Webhook xác nhận thanh toán Sponsorship
│   ├── components/
│   │   ├── features/
│   │   │   ├── landing/              # hero, scroll-story, nav, footer…
│   │   │   ├── map/                  # VietnamMap, RegionSheet, MapView, ParkPin, ParkSheet
│   │   │   ├── details/              # AnimalDetailView → AnimalStaticDetail (UX chính), sections/*, AnimalGameView
│   │   │   ├── park/                 # ParkDetailView, ParkAnimalManagementCard (Giai đoạn 3 — đã có)
│   │   │   ├── quiz/                 # PersonalityQuizContent
│   │   │   ├── passport/             # PassportContent (Giai đoạn 2 — đã có)
│   │   │   └── about/
│   │   ├── animal/                   # ModelViewer3D (chưa wire vào trang loài live), SponsorshipModal
│   │   ├── games/                    # GameRouter, QuizGame, MatchingGame
│   │   ├── gamification/             # UnlockFeedback (toast tem/badge)
│   │   ├── chat/                     # AiChatbot
│   │   ├── providers/                # query, auth, gamification, app-providers
│   │   └── ui/                       # button, sheet, RedListBadge…
│   ├── cms/                          # FireCMSApp + collections (animals, regions, products, parks, parkAnimalRecords)
│   ├── data/                         # seed-data, Seed/*.json (Animal, Region), seed-parks, gamification, map geo
│   ├── i18n/                         # config, request
│   ├── lib/                          # firebase, firestore, queries, ai
│   ├── messages/                     # vi/*.ts + en/*.ts (tách module, gộp qua index.ts)
│   ├── store/                        # mapStore, userStore
│   └── types/                        # animal, region, shop, user, gamification, park, parkAnimalRecord
├── public/
├── scripts/set-admin-claim.ts, set-partner-claim.ts   # seed-firestore.ts được npm script tham chiếu nhưng CHƯA có trong repo
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── .env.local.example
├── package.json
├── AGENTS.md
├── BACKLOG.md
└── README.md

# Đã có (Giai đoạn 2 — PARTIAL)
src/app/[locale]/passport/                    # Explorer Passport (page + auth + sync)
src/components/features/passport/, src/components/gamification/
src/components/providers/auth-provider.tsx    # Google sign-in

# Chưa có (Giai đoạn 2 — NOT STARTED)
src/app/[locale]/shop/
src/components/shop/
src/components/features/map/EcoTourPin.tsx    # planned

# Đã có (Giai đoạn 3 — Vườn đối tác, xem BACKLOG.md Epic 11–12)
src/types/park.ts, src/types/parkAnimalRecord.ts
src/data/seed-parks.ts                        # Vườn Quốc gia Tràm Chim mẫu
src/app/[locale]/park/[slug]/page.tsx
src/components/features/park/
src/cms/collections/parks-collection.ts, park-animal-records-collection.ts
scripts/set-partner-claim.ts                  # custom claim partnerParkSlug cho tổ chức đối tác
```

---

## Database schema (Firebase Firestore NoSQL structure)

Do sử dụng NoSQL Firestore, dữ liệu được thiết kế theo hướng **Document/Collection Read-heavy**:

```json
// Collection: animals/{slug}
{
  "slug": "seu-dau-do",
  "nameVi": "Sếu Đầu Đỏ",
  "nameEn": "Sarus Crane",
  "scientificName": "Antigone antigone",
  "redListStatus": "CR",
  "heroImage": "https://res.cloudinary.com/{cloud}/image/upload/v1/eneden/animals/seu-dau-do/hero.jpg",
  "model3dUrl": "https://res.cloudinary.com/{cloud}/raw/upload/v1/eneden/animals/seu-dau-do/model.glb", // Optional — resource type raw
  "soundscapeUrl": "https://res.cloudinary.com/{cloud}/video/upload/v1/eneden/animals/seu-dau-do/call.mp3",
  "galleryImages": ["url1", "url2"],
  "descriptionVi": "...",
  "descriptionEn": "...",
  "storyVi": "...",
  "storyEn": "...",
  "threats": ["Mất vùng đất ngập nước", "Thuốc trừ sâu"],
  "facts": [{ "titleVi": "Cao tới 1.8m", "titleEn": "Up to 1.8m tall", "contentVi": "thông tin chi tiết", "contentEn": "Content..."}],
  "miniGame": { "type": "quiz", "config": { ... } },
  "regionSlugs": ["dong-thap", "kieng-giang"],
  "greenEnergyScore": 1250 // Tích lũy từ lượt share của cộng đồng
}

// Collection: regions/{slug}
{
  "slug": "dong-thap",
  "nameVi": "Đồng Tháp",
  "nameEn": "Dong Thap",
  "province": "Đồng Tháp",
  "lat": 10.45,
  "lng": 105.63,
  "heroImage": "url...",
  "descriptionVi": "...",
  "descriptionEn": "...",
  "animalSlugs": ["seu-dau-do", "lu-ot"],
  "ecoTours": [
    {
      "name": "Tour Trải Nghiệm Vườn Quốc Gia Tràm Chim",
      "partner": "Tram Chim Eco Tour",
      "affiliateUrl": "https://booking.com/...",
      "discountInfo": "Giảm 10% khi có Eneden Passport"
    }
  ]
}

// Collection: users/{uid}
{
  "uid": "user_123",
  "email": "user@gmail.com",
  "displayName": "Nhà Bảo Tồn Trẻ",
  "stamps": ["quiz_seu_dau_do", "game_lu_ot", "tarot_done"],
  "discountCodes": ["ECOHERO-15-XYZ"], // Nhận được khi đủ 5 stamps
  "createdAt": "TIMESTAMP"
}

// Collection: sponsorships/{id}
{
  "userId": "user_123",
  "userName": "Phúc",
  "animalSlug": "seu-dau-do",
  "amount": 50000,
  "certificateCode": "END-2026-8899",
  "message": "Chúc Sếu sớm về lại Tràm Chim!",
  "createdAt": "TIMESTAMP"
}

// Collection: products/{slug}
{
  "slug": "tote-bag-seu-dau-do",
  "nameVi": "Tote Bag Vải Bố Sếu Đầu Đỏ",
  "price": 149000,
  "images": ["url..."],
  "inStock": true,
  "category": "tote"
}

// Collection: parks/{slug} — Giai đoạn 3, vườn quốc gia / khu bảo tồn đối tác
{
  "slug": "tram-chim",
  "nameVi": "Vườn Quốc gia Tràm Chim",
  "nameEn": "Tram Chim National Park",
  "type": "national_park", // national_park | sanctuary | rescue_center | eco_reserve
  "partnerOrgName": "Ban Quản lý Vườn Quốc gia Tràm Chim",
  "regionSlug": "dong-thap",
  "lat": 10.7167, "lng": 105.5667,
  "heroImage": "https://res.cloudinary.com/{cloud}/image/upload/v1/eneden/parks/tram-chim/hero.jpg",
  "illustratedMapImage": "https://res.cloudinary.com/{cloud}/image/upload/v1/eneden/parks/tram-chim/map.jpg", // ảnh minh hoạ isometric tĩnh
  "descriptionVi": "...",
  "zones": [
    {
      "id": "khu-a1",
      "nameVi": "Khu A1 — Đồng cỏ ngập nước",
      "hotspot": { "xPct": 32, "yPct": 62 },
      "habitatDescriptionVi": "...",
      "animalSlugs": ["seu-dau-do"]
    }
  ],
  "animalSlugs": ["seu-dau-do", "giang-sen", "co-oc", "bo-nong-chan-xam"],
  "visitorInfo": { "openHours": "6:00–17:00", "estimatedMonthlyVisitors": 3200 },
  "onlineInteraction": { "virtualTourEnabled": false, "liveChatContext": "..." },
  "ecoTours": [{ "name": "Tour thuyền ngắm Sếu", "partner": "...", "affiliateUrl": "..." }],
  "status": "active"
}

// Collection: parkAnimalRecords/{parkSlug}_{animalSlug} — hồ sơ quản lý vận hành, cập nhật định kỳ bởi đối tác
{
  "parkSlug": "tram-chim",
  "animalSlug": "seu-dau-do",
  "zoneId": "khu-a1",
  "populationCount": 18,
  "populationHistory": [{ "date": "2026-01-15", "count": 18 }],
  "growthBreakdown": { "adult": 15, "juvenile": 2, "newborn": 1 },
  "healthStatus": "monitoring", // healthy | monitoring | needs_rescue | rescued
  "healthNotesVi": "...",
  "localThreats": ["Mực nước điều tiết chưa tối ưu", "Cháy đồng cỏ mùa khô"],
  "feedingProgram": null, // chỉ áp dụng cho rescue_center/sanctuary có can thiệp nuôi dưỡng
  "habitatNotesVi": "...",
  "lastUpdatedBy": "Phòng Khoa học & Bảo tồn",
  "lastUpdatedAt": "2026-06-20T08:00:00+07:00"
}

// Sub-collection: parkAnimalRecords/{id}/sightings/{sightingId} — camera bẫy, xác nhận thủ công (không real-time)
{
  "dateObserved": "2026-06-18",
  "zoneId": "khu-a1",
  "photoUrl": "https://res.cloudinary.com/{cloud}/image/upload/v1/eneden/parks/tram-chim/sightings/...",
  "confirmedBy": "Kiểm lâm Nguyễn Văn A",
  "status": "confirmed", // confirmed | not_found | injured
  "noteVi": "Ghi nhận 6 cá thể kiếm ăn tại Đồng A1 lúc 6h sáng."
}
```

---

## TypeScript types (frontend)

```typescript
// types/region.ts — RedListStatus export ở đây, animal.ts import lại
export type RedListStatus = "EX" | "EW" | "CR" | "EN" | "VU" | "NT" | "LC";

// types/animal.ts
export interface AnimalFact {
  titleVi: string;
  titleEn: string;
  contentVi: string;
  contentEn: string;
}

export interface Animal {
  slug: string;
  nameVi: string;
  nameEn: string;
  scientificName: string;
  redListStatus: RedListStatus;
  heroImage: string;
  model3dUrl?: string;
  soundscapeUrl?: string;
  galleryImages: string[];
  descriptionVi: string;
  descriptionEn: string;
  storyVi: string;
  storyEn: string;
  threats: string[];
  facts: AnimalFact[]; // { titleVi, titleEn, contentVi, contentEn }, KHÔNG phải { vi, en }
  miniGame: {
    type: "matching" | "puzzle" | "quiz" | "sort";
    config: Record<string, unknown>;
  };
  regionSlugs: string[];
  greenEnergyScore?: number;
}

// types/region.ts
export interface EcoTour {
  name: string;
  partner: string;
  affiliateUrl: string;
  discountInfo?: string;
}

export interface Region {
  slug: string;
  nameVi: string;
  nameEn: string;
  province: string;
  lat: number;
  lng: number;
  heroImage: string;
  descriptionVi: string;
  descriptionEn: string;
  animalSlugs: string[];
  ecoTours?: EcoTour[];
}

// types/park.ts — Giai đoạn 3
export type ParkType =
  "national_park" | "sanctuary" | "rescue_center" | "eco_reserve";

export interface ParkZone {
  id: string;
  nameVi: string;
  nameEn: string;
  hotspot: { xPct: number; yPct: number }; // toạ độ % trên illustratedMapImage
  habitatDescriptionVi: string;
  habitatDescriptionEn: string;
  animalSlugs: string[];
}

export interface Park {
  slug: string;
  nameVi: string;
  nameEn: string;
  type: ParkType;
  partnerOrgName: string;
  regionSlug: string; // liên kết ngược về Region hiện có
  lat: number;
  lng: number;
  heroImage: string;
  illustratedMapImage: string; // ảnh bản đồ isometric/3D tĩnh
  descriptionVi: string;
  descriptionEn: string;
  zones: ParkZone[];
  animalSlugs: string[];
  visitorInfo: {
    openHours?: string;
    estimatedMonthlyVisitors?: number; /* ... */
  };
  onlineInteraction: { virtualTourEnabled: boolean; liveChatContext?: string };
  ecoTours: EcoTour[];
  status: "active" | "coming_soon";
}

// types/parkAnimalRecord.ts — Giai đoạn 3, dữ liệu vận hành theo từng vườn (khác Animal toàn cầu)
export type HealthStatus =
  "healthy" | "monitoring" | "needs_rescue" | "rescued";

export interface ParkAnimalRecord {
  id: string; // `${parkSlug}_${animalSlug}`
  parkSlug: string;
  animalSlug: string;
  zoneId?: string;
  populationCount: number;
  populationHistory: { date: string; count: number }[];
  growthBreakdown?: { adult: number; juvenile: number; newborn: number };
  healthStatus: HealthStatus;
  healthNotesVi?: string;
  localThreats: string[]; // đe dọa CỤ THỂ tại vườn này, khác Animal.threats toàn loài
  feedingProgram?: {
    dietVi: string;
    scheduleVi?: string;
    foodSourceVi?: string;
  };
  habitatNotesVi?: string;
  lastUpdatedBy: string;
  lastUpdatedAt: string;
}

// Sub-collection: parkAnimalRecords/{id}/sightings
export interface SightingLog {
  id: string;
  dateObserved: string;
  zoneId?: string;
  photoUrl: string; // ảnh camera bẫy, upload thủ công qua Cloudinary
  confirmedBy: string;
  status: "confirmed" | "not_found" | "injured";
  noteVi?: string;
}
```

---

## Từng trang & Tính năng cốt lõi — Làm gì, dùng gì

### `/` — Landing scrollytelling

- Parallax & animation bằng Framer Motion. Hero video/image chất lượng cao.
- Có widget **AI Chatbot Trợ lý sinh thái** ở góc dưới màn hình sẵn sàng trả lời mọi thắc mắc về ĐBSCL.

### `/map` — Bản đồ tương tác & Affiliate Eco-Tours

- `react-simple-maps` SVG TopoJSON ĐBSCL. Click tỉnh mở `RegionSheet`.
- Hiển thị danh sách loài động vật thuộc tỉnh + **Các điểm đến sinh thái / Homestay bảo tồn gắn link Affiliate** để tạo doanh thu bền vững.
- As-built: `RegionSheet` hiện chỉ liệt kê loài; CTA Eco-Tour affiliate **chưa** hiển thị ở tỉnh (đã có ở trang `/park`). `EcoTourPin.tsx` chưa tồn tại.

### `/animal/:slug` — Chi tiết loài + 3D Model + Sponsorship

- Sections: Hero (kèm nút toggle **Lightweight 3D Model** nếu là loài flagship) → Story → FactGrid → ThreatList → Gallery.
- **Tính năng Sponsorship (Ủng hộ từ 5k)**: Modal tích hợp VietQR tạo mã chuyển khoản tự động → Tạo **Digital Certificate (Chứng nhận bảo tồn số)** tải về máy.
- **Cơ chế Share tích điểm**: Nút chia sẻ mạng xã hội. Mỗi lượt chia sẻ cộng 10 điểm vào `greenEnergyScore`. Khi đạt mốc (ví dụ 10.000 điểm), Quỹ đối tác sẽ tài trợ thực tế cho trạm cứu hộ (thay vì founder tự bỏ tiền túi $1/share).
- As-built: UX chính là `AnimalStaticDetail` (các `sections/*`), **không** phải `AnimalScrollytelling` (file tồn tại nhưng chưa wire). Toggle 3D **chưa** có trên trang loài live (`ModelViewer3D` chỉ tham chiếu trong scrollytelling). Share hiện chỉ track tem passport; `greenEnergyScore` **chưa** được increment trên Firestore. Sponsorship: VietQR tạo QR → user CK → Casso gọi `https://eneden.id.vn/api/webhook/casso` → Firestore `status=paid` → modal tự chuyển sang chứng nhận qua `onSnapshot`.

### `/park/:slug` — Vườn đối tác: Bản đồ vườn + Quản lý minh bạch (Giai đoạn 3)

- Chồng `ParkPin` lên bản đồ tỉnh ở `/map` (không thay thế bản đồ tỉnh) — click pin mở `ParkSheet` xem nhanh → CTA "Xem bản đồ vườn".
- Trang riêng hiển thị `illustratedMapImage` (ảnh minh hoạ isometric/3D tĩnh do đối tác/thiết kế cung cấp) với hotspot % đánh dấu từng `ParkZone`; click hotspot → danh sách loài trong khu.
- Mỗi loài trong khu hiển thị **Panel quản lý minh bạch** (`ParkAnimalManagementCard`): số lượng, sức khỏe, sinh trưởng, đe dọa cục bộ, thức ăn (nếu là rescue_center/sanctuary), nơi ở, lần ghi nhận camera bẫy gần nhất — dữ liệu từ `ParkAnimalRecord` + `SightingLog`, do đối tác cập nhật thủ công qua CMS (không phải camera IoT real-time).
- Component panel này được tái sử dụng ở chapter mới trong `AnimalScrollytelling.tsx` để tổng hợp dữ liệu quản lý của loài đó tại mọi vườn đối tác.

### `/quiz-personality` — Viral Quiz "Bạn là loài động vật nào ở ĐBSCL?"

- Bộ 5–7 câu hỏi trắc nghiệm tính cách nhẹ nhàng (Tarot/MBTI sinh thái).
- Trả về kết quả card dọc tỷ lệ 9:16 thiết kế tuyệt đẹp. Dùng `html-to-image` để user bấm 1 nút tải ảnh về đăng Story Instagram/Threads kéo traffic tự nhiên.

### `/animal/:slug/game` — Mini-game kiến thức

- As-built: `GameRouter` hỗ trợ **quiz** và **matching**; `puzzle`/`sort` hiện là "coming soon". Thắng game cấp tem passport.

### `/passport` — Sổ tay Explorer Passport & Gamification (PARTIAL)

- Khi hoàn thành các Mini-game ở `/animal/:slug/game` hoặc làm xong Viral Quiz, user được nhận **Tem/Badge**.
- Tích lũy đủ **5 Tem** → Hệ thống tự động cấp Mã giảm giá 10–15% áp dụng tại trang Shop.
- As-built: page + Google Auth + đồng bộ Firestore `users/{uid}` **đã có** (`PassportContent`, `auth-provider`, `user-progress-sync`). **Chưa** có logic tự động sinh mã giảm giá khi đủ 5 tem (`addDiscountCode` hiện thủ công).

### `/shop` — Cửa hàng Eco-Merch (Print-on-Demand) (NOT STARTED)

- Trưng bày các sản phẩm quà lưu niệm sinh thái (Móc khóa, Tote bag, Áo thun organic).
- Đặt hàng nhanh chóng, thanh toán VietQR tiện lợi.
- As-built: chưa có route/UI/query; mới có type `shop.ts` + CMS collection `products` + seed rỗng.

---

## Quy tắc code — không ngoại lệ

```text
TypeScript strict — không dùng `any`
Tailwind v4 only — không inline style, không CSS module
Mobile-first — class base trước, sm: md: lg: sau
Images / 3D — next/image ưu tiên tối ưu; URL media từ Cloudinary (`res.cloudinary.com`); model 3D load lazy (<model-viewer>)
Media fields — Firestore chỉ lưu URL string; không upload qua Firebase Storage
Firebase queries — sử dụng TanStack Query bọc Firestore SDK để cache mượt mà
UI strings — sử dụng i18n chuẩn, không hardcode text
AI Chatbot — đưa toàn bộ dữ liệu động vật vào System Prompt để tránh hallucination
```

---

## Thứ tự build

```text
GIAI ĐOẠN 1: MVP (Làm trước để launch)
1. [x] Setup Firebase (Firestore, Auth) + Cloudinary media + FireCMS v3 cho content team.
2. [x] Thiết lập UI/UX cơ bản (Next.js, Tailwind, Motion) cho Trang chủ, Bản đồ, và Chi tiết loài.
3. [/] Nhúng 3D (ModelViewer3D đã có) — nhưng CHƯA wire vào trang loài live; cần model .glb + toggle.
4. [x] Xây dựng Game Quiz (trắc nghiệm kiến thức) ở trang chi tiết + thêm Matching.
5. [x] Tích hợp AI Chatbot `AiChatbot.tsx` (Vercel AI SDK + Gemini 2.5 Flash) — API runtime nodejs.
6. [x] Xây dựng trang Viral Quiz "Bạn là loài động vật nào ở ĐBSCL?" (layout HTML động + html-to-image).
7. [x] Tích hợp Quỹ quyên góp từ 5k (Sponsorship Modal VietQR) + html-to-image xuất Chứng nhận số.

GIAI ĐOẠN 2: MỞ RỘNG (Ưu tiên sau khi Launch)
8. [/] Hệ thống Tem/Badge `Explorer Passport` — page + Auth + sync xong; CHƯA auto mã giảm giá.
9. [ ] Thêm trang Cửa hàng `/shop` (Merch, POD) áp dụng mã giảm giá từ Passport.
10. [/] Affiliate Eco-Tours — data/CMS field có; CHƯA có UI trên `RegionSheet` + `EcoTourPin.tsx`.

GIAI ĐOẠN 3: HỢP TÁC VƯỜN ĐỐI TÁC (xem BACKLOG.md Epic 11–12)
11. [x] Data model `Park`/`ParkZone` + `ParkPin` chồng lên bản đồ tỉnh + trang `/park/:slug` (ảnh isometric hiện là placeholder).
12. [x] Data model `ParkAnimalRecord`/`SightingLog` (CMS thủ công) + Panel quản lý minh bạch + phân quyền `partnerParkSlug`.
```

---

## Firebase Console — checklist setup

Chỉ cần **Firestore + Auth**. **Không bật Storage.**

| #   | Mục                         | Đường dẫn Console                                              | Việc cần làm                                                                                                          |
| --- | --------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 1   | Project                     | Đã tạo                                                         | Giữ nguyên project hiện tại                                                                                           |
| 2   | Web app config              | ⚙️ Project settings → General → Your apps                      | Copy `apiKey`, `authDomain`, `projectId`, … vào `.env.local`                                                          |
| 3   | Firestore                   | Build → Firestore Database → Create database                   | Chọn region `asia-southeast1` (Singapore), **Production mode**                                                        |
| 4   | Authentication              | Build → Authentication → Get started                           | Bật **Google** sign-in provider                                                                                       |
| 5   | Authorized domains          | Authentication → **Settings** (tab) → Authorized domains       | `localhost` có sẵn; thêm domain Vercel khi deploy                                                                     |
| 6   | Service account             | Project settings → Service accounts → Generate new private key | Dùng cho `npm run seed:firestore` — **không commit**                                                                  |
| 7   | Admin claim                 | Không có trên Console — chạy script Admin SDK 1 lần            | Set `admin: true` custom claim cho email CMS (FireCMS ghi Firestore)                                                  |
| —   | **Storage**                 | —                                                              | **Bỏ qua — không bật**                                                                                                |
| 8   | Deploy rules (local)        | Terminal                                                       | `firebase login` → `firebase use --add` → `firebase deploy --only firestore:rules`                                    |
| 9   | Seed data (local)           | Terminal                                                       | `npm run seed:firestore` sau khi có service account JSON — LƯU Ý: `scripts/seed-firestore.ts` hiện chưa có trong repo |
| 10  | Partner claim (Giai đoạn 3) | Terminal                                                       | `npm run cms:set-partner` — set `partnerParkSlug` cho tổ chức đối tác                                                 |

**Cloudinary** (tách khỏi Firebase): tạo account → lấy `cloud_name` → điền `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` → upload media → dán URL vào FireCMS.

---

> The blueprint above is aspirational. These notes describe how the repository **actually** runs today.

### Trạng thái triển khai (Implementation Status)

> Blueprint ở trên là mục tiêu. Bảng dưới là thực tế trong `src/` hôm nay. Đọc bảng này trước khi giả định một tính năng đã xong.

| Tính năng                          | Trạng thái     | Ghi chú                                                                                                                                     |
| ---------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Landing scrollytelling + AiChatbot | ✅ IMPLEMENTED | `src/app/[locale]/page.tsx`, widget trong `layout.tsx`                                                                                      |
| Map + RegionSheet                  | ✅ IMPLEMENTED | `MapView.tsx`, `VietnamMap.tsx`                                                                                                             |
| Animal detail (static sections)    | ✅ IMPLEMENTED | `AnimalStaticDetail.tsx` — **không** phải `AnimalScrollytelling`                                                                            |
| Mini-game (quiz + matching)        | ✅ IMPLEMENTED | `GameRouter.tsx`; `puzzle`/`sort` là "coming soon"                                                                                          |
| AI Chatbot (Gemini 2.5 Flash)      | ✅ IMPLEMENTED | `api/chat/route.ts` (`runtime = "nodejs"`, không phải Edge)                                                                                 |
| Viral personality quiz             | ✅ IMPLEMENTED | `PersonalityQuizContent.tsx`, export PNG bằng `html-to-image`                                                                               |
| Sponsorship VietQR + certificate   | ✅ IMPLEMENTED | `SponsorshipModal.tsx` + Casso webhook `api/webhook/casso/route.ts`                                                                         |
| CMS FireCMS + Cloudinary           | ✅ IMPLEMENTED | `src/cms/`, `cloudinary-storage-source.ts`                                                                                                  |
| Vườn đối tác (Giai đoạn 3)         | ✅ IMPLEMENTED | `park/[slug]`, `ParkPin`, `ParkAnimalManagementCard`, partner claim                                                                         |
| Passport / Gamification / Auth     | 🟡 PARTIAL     | Page + Google Auth + Firestore sync **đã có**; auto mã giảm giá khi đủ 5 tem **chưa**                                                       |
| 3D model trên trang loài           | 🟡 PARTIAL     | `ModelViewer3D.tsx` chỉ wired trong `AnimalScrollytelling` (chưa dùng); trang loài live không có toggle 3D                                  |
| Eco-Tour affiliate                 | 🟡 PARTIAL     | Hiển thị ở trang `/park`; `RegionSheet` chưa có CTA tour; thiếu `EcoTourPin.tsx`                                                            |
| Share → `greenEnergyScore`         | 🟡 PARTIAL     | Chỉ track tem passport; chưa increment `greenEnergyScore` trên Firestore                                                                    |
| Shop `/shop`                       | 🔴 NOT STARTED | Chưa có route/UI/query; chỉ có type + CMS collection + seed rỗng                                                                            |
| `scripts/seed-firestore.ts`        | 🔴 MISSING     | `npm run seed:firestore` reference file này nhưng **chưa có trong repo**; dev fallback qua `src/data/seed-data.ts` + `src/data/Seed/*.json` |

### Repo layout & package manager

- **Single Next.js app** tại root repo — source chính trong `src/`. Thư mục `FE/` và `BE/` legacy **đã được xóa** khỏi disk (BACKLOG vẫn ghi todo — bỏ qua).
- Dùng **npm** (không dùng pnpm/yarn). Cài dependencies: `npm install` từ root.
- File `.npmrc` có `legacy-peer-deps=true` (peer conflict `react-simple-maps` + React 19).
- Node 22+ hoạt động tốt.
- **Storage**: blueprint nói "không bật Storage" (media qua Cloudinary — đúng cho content team). Nhưng repo vẫn có `storage.rules`, `firebase.json` khai báo storage, và `firebase:deploy` script deploy cả storage — chỉ là hạ tầng, app không upload media loài/vườn qua Firebase Storage.

### Chạy & kiểm tra

- `npm run dev` → http://localhost:3000 (dùng `--webpack`, không phải Turbopack)
- `npm run build` (webpack) · `npm run lint` · `npm run typecheck` · `npm run format:check`
- `npm test` — unit tests (gamification, passport sync, firestore rules shape, chat UI state…)
- **Firebase env**: Copy `.env.local.example` → `.env.local`. Không có env → fallback `src/data/seed-data.ts` + `src/data/Seed/*.json` (hiện có 4 loài, 13 tỉnh; mục tiêu 10–20 loài).
- **Seed Firestore**: `npm run seed:firestore` — LƯU Ý: `scripts/seed-firestore.ts` **chưa có trong repo**, script sẽ fail cho tới khi được tạo lại.
- **Deploy rules**: `firebase deploy --only firestore:rules` (media dùng Cloudinary, không upload lên Storage)
- **Media**: Cloudinary — upload file, dán URL vào FireCMS
- **CMS**: FireCMS v3 tại `/cms/admin`
- **Không commit**: `.env.local`, service account JSON.

### Routing

- `/` redirect → `/vi`
- Locale routing qua `src/proxy.ts` (Next 16, thay cho `middleware.ts`)
- Locales: `vi` (default), `en` (`src/i18n/config.ts`)
- Chi tiết loài: `/[locale]/animal/[slug]` (`/details/[slug]` redirect sang đây)
- Vườn đối tác (Giai đoạn 3): `/[locale]/park/[slug]` — không thay thế `/map` (bản đồ tỉnh), chỉ chồng thêm `ParkPin`
