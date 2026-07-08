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
Tailwind CSS v4 — không viết CSS tay
Framer Motion — mọi animation & scrollytelling
i18n (vi / en) — hỗ trợ đa ngôn ngữ
react-simple-maps — bản đồ SVG TopoJSON ĐBSCL
@tanstack/react-query — quản lý state và cache truy vấn dữ liệu
zustand — global state (map selection, game state, user stamps)
lucide-react — icons
Vercel AI SDK (@ai-sdk/react) — tích hợp AI Chatbot trực tiếp trên web
@google/model-viewer hoặc Spline — nhúng mô hình 3D chọn lọc (Lightweight 3D)
html-to-image / html2canvas — xuất ảnh chia sẻ viral cho Quiz & Chứng nhận bảo tồn
```

### Backend & Serverless Architecture

``` text
Firebase Firestore — NoSQL Database (lưu catalog động vật, khu vực, huy hiệu user, shop, affiliate)
Firebase Auth — Google Login 1 chạm (cho hệ thống tem/badge/sponsorship) & Admin auth
Cloudinary — lưu & CDN media (ảnh hero/gallery, âm thanh soundscape, file 3D GLTF/GLB)
FireCMS v3 — CMS native cho Firestore dành cho content team quản lý nội dung song ngữ
Gemini 2.5 Flash / OpenAI API — LLM xử lý AI Chatbot sinh thái (đưa Eneden data vào System Prompt)
VietQR / PayOS API — tạo mã QR chuyển khoản ủng hộ từ 5.000đ & thanh toán Shop tự động
```

> **Không dùng Firebase Storage** — Firestore chỉ lưu URL string trỏ tới Cloudinary. Content team upload trên Cloudinary dashboard (hoặc API upload sau), rồi dán URL vào FireCMS.

### Deploy

``` text
Frontend → Vercel
Database / Auth → Firebase (Firestore + Auth)
CMS → FireCMS embedded trong Next.js (`/cms/admin`)
Media → Cloudinary CDN
```

Firebase CLI config ở **root repo** (`firebase.json`, `firestore.rules`). Deploy Firestore rules: `firebase deploy --only firestore:rules` (không deploy Storage).

### Env vars

``` env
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

# Firebase Admin — seed script only (never commit)
FIREBASE_SERVICE_ACCOUNT_JSON=
```

### Media workflow (Cloudinary)

``` text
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

``` text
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
│   │   │   ├── about-us/
│   │   │   └── details/[slug]/       # Legacy redirect → /animal/[slug]
│   │   ├── (cms)/cms/admin/          # FireCMS v3
│   │   └── api/chat/route.ts         # AI Chatbot streaming (Edge)
│   ├── components/
│   │   ├── features/
│   │   │   ├── landing/              # hero, scroll-story, nav, footer…
│   │   │   ├── map/                  # VietnamMap, RegionSheet, MapView, ParkPin, ParkSheet
│   │   │   ├── details/              # AnimalDetailView, AnimalGameView
│   │   │   ├── park/                 # ParkDetailView, ParkAnimalManagementCard (Giai đoạn 3)
│   │   │   ├── quiz/                 # PersonalityQuizContent
│   │   │   └── about/
│   │   ├── animal/                   # ModelViewer3D, SponsorshipModal
│   │   ├── games/                    # GameRouter, QuizGame
│   │   ├── chat/                     # AiChatbot
│   │   ├── providers/                # query-provider
│   │   └── ui/                       # button, sheet, RedListBadge…
│   ├── cms/                          # FireCMSApp + collections (animals, regions, products, parks, parkAnimalRecords)
│   ├── data/                         # seed-data, seed-parks, map geo, provinces
│   ├── i18n/                         # config, request
│   ├── lib/                          # firebase, firestore, queries, ai
│   ├── messages/                     # vi.json, en.json
│   ├── store/                        # mapStore, userStore
│   └── types/                        # animal, region, shop, user, park, parkAnimalRecord
├── public/
├── scripts/seed-firestore.ts, set-admin-claim.ts, set-partner-claim.ts
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── .env.local.example
├── package.json
├── AGENTS.md
├── BACKLOG.md
└── README.md

# Chưa có (Giai đoạn 2)
src/app/[locale]/passport/
src/app/[locale]/shop/
src/components/shop/
src/components/features/map/EcoTourPin.tsx   # planned

# Giai đoạn 3 — Vườn đối tác (xem BACKLOG.md Epic 11–12)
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
// types/animal.ts
export type RedListStatus = 'EX' | 'EW' | 'CR' | 'EN' | 'VU' | 'NT' | 'LC';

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
  facts: { vi: string; en: string }[];
  miniGame: { type: 'matching' | 'puzzle' | 'quiz' | 'sort'; config: Record<string, unknown> };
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
export type ParkType = 'national_park' | 'sanctuary' | 'rescue_center' | 'eco_reserve';

export interface ParkZone {
  id: string;
  nameVi: string;
  nameEn: string;
  hotspot: { xPct: number; yPct: number };   // toạ độ % trên illustratedMapImage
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
  regionSlug: string;               // liên kết ngược về Region hiện có
  lat: number;
  lng: number;
  heroImage: string;
  illustratedMapImage: string;      // ảnh bản đồ isometric/3D tĩnh
  descriptionVi: string;
  descriptionEn: string;
  zones: ParkZone[];
  animalSlugs: string[];
  visitorInfo: { openHours?: string; estimatedMonthlyVisitors?: number; /* ... */ };
  onlineInteraction: { virtualTourEnabled: boolean; liveChatContext?: string };
  ecoTours: EcoTour[];
  status: 'active' | 'coming_soon';
}

// types/parkAnimalRecord.ts — Giai đoạn 3, dữ liệu vận hành theo từng vườn (khác Animal toàn cầu)
export type HealthStatus = 'healthy' | 'monitoring' | 'needs_rescue' | 'rescued';

export interface ParkAnimalRecord {
  id: string;                       // `${parkSlug}_${animalSlug}`
  parkSlug: string;
  animalSlug: string;
  zoneId?: string;
  populationCount: number;
  populationHistory: { date: string; count: number }[];
  growthBreakdown?: { adult: number; juvenile: number; newborn: number };
  healthStatus: HealthStatus;
  healthNotesVi?: string;
  localThreats: string[];           // đe dọa CỤ THỂ tại vườn này, khác Animal.threats toàn loài
  feedingProgram?: { dietVi: string; scheduleVi?: string; foodSourceVi?: string };
  habitatNotesVi?: string;
  lastUpdatedBy: string;
  lastUpdatedAt: string;
}

// Sub-collection: parkAnimalRecords/{id}/sightings
export interface SightingLog {
  id: string;
  dateObserved: string;
  zoneId?: string;
  photoUrl: string;                 // ảnh camera bẫy, upload thủ công qua Cloudinary
  confirmedBy: string;
  status: 'confirmed' | 'not_found' | 'injured';
  noteVi?: string;
}
```

---

## Từng trang & Tính năng cốt lõi — Làm gì, dùng gì

### `/` — Landing scrollytelling

- Parallax & animation bằng Framer Motion. Hero video/image chất lượng cao.
- Có widget **AI Chatbot Trợ lý sinh thái** ở góc dưới màn hình sẵn sàng trả lời mọi thắc mắc về ĐBSCL.

### `/map` — Bản đồ tương tác & Affiliate Eco-Tours

- `react-simple-maps` SVG TopoJSON ĐBSCL. Click tỉnh mở `RegionPanel`.
- Hiển thị danh sách loài động vật thuộc tỉnh + **Các điểm đến sinh thái / Homestay bảo tồn gắn link Affiliate** để tạo doanh thu bền vững.

### `/animal/:slug` — Chi tiết loài + 3D Model + Sponsorship

- Sections: Hero (kèm nút toggle **Lightweight 3D Model** nếu là loài flagship) → Story → FactGrid → ThreatList → Gallery.
- **Tính năng Sponsorship (Ủng hộ từ 5k)**: Modal tích hợp VietQR tạo mã chuyển khoản tự động → Tạo **Digital Certificate (Chứng nhận bảo tồn số)** tải về máy.
- **Cơ chế Share tích điểm**: Nút chia sẻ mạng xã hội. Mỗi lượt chia sẻ cộng 10 điểm vào `greenEnergyScore`. Khi đạt mốc (ví dụ 10.000 điểm), Quỹ đối tác sẽ tài trợ thực tế cho trạm cứu hộ (thay vì founder tự bỏ tiền túi $1/share).

### `/park/:slug` — Vườn đối tác: Bản đồ vườn + Quản lý minh bạch (Giai đoạn 3)

- Chồng `ParkPin` lên bản đồ tỉnh ở `/map` (không thay thế bản đồ tỉnh) — click pin mở `ParkSheet` xem nhanh → CTA "Xem bản đồ vườn".
- Trang riêng hiển thị `illustratedMapImage` (ảnh minh hoạ isometric/3D tĩnh do đối tác/thiết kế cung cấp) với hotspot % đánh dấu từng `ParkZone`; click hotspot → danh sách loài trong khu.
- Mỗi loài trong khu hiển thị **Panel quản lý minh bạch** (`ParkAnimalManagementCard`): số lượng, sức khỏe, sinh trưởng, đe dọa cục bộ, thức ăn (nếu là rescue_center/sanctuary), nơi ở, lần ghi nhận camera bẫy gần nhất — dữ liệu từ `ParkAnimalRecord` + `SightingLog`, do đối tác cập nhật thủ công qua CMS (không phải camera IoT real-time).
- Component panel này được tái sử dụng ở chapter mới trong `AnimalScrollytelling.tsx` để tổng hợp dữ liệu quản lý của loài đó tại mọi vườn đối tác.

### `/quiz-personality` — Viral Quiz "Bạn là loài động vật nào ở ĐBSCL?"

- Bộ 5–7 câu hỏi trắc nghiệm tính cách nhẹ nhàng (Tarot/MBTI sinh thái).
- Trả về kết quả card dọc tỷ lệ 9:16 thiết kế tuyệt đẹp. Dùng `html-to-image` để user bấm 1 nút tải ảnh về đăng Story Instagram/Threads kéo traffic tự nhiên.

### `/passport` — Sổ tay Explorer Passport & Gamification

- Khi hoàn thành các Mini-game ở `/animal/:slug/game` hoặc làm xong Viral Quiz, user được nhận **Tem/Badge**.
- Tích lũy đủ **5 Tem** → Hệ thống tự động cấp Mã giảm giá 10–15% áp dụng tại trang Shop.

### `/shop` — Cửa hàng Eco-Merch (Print-on-Demand)

- Trưng bày các sản phẩm quà lưu niệm sinh thái (Móc khóa, Tote bag, Áo thun organic).
- Đặt hàng nhanh chóng, thanh toán VietQR tiện lợi.

---

## Quy tắc code — không ngoại lệ

``` text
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

``` text
GIAI ĐOẠN 1: MVP (Làm trước để launch)
1. Setup Firebase (Firestore, Auth) + Cloudinary media + FireCMS v3 cho content team.
2. Thiết lập UI/UX cơ bản (Next.js, Tailwind, Framer Motion) cho Trang chủ, Bản đồ (hiển thị tĩnh), và Chi tiết loài.
3. Nhúng thử nghiệm 1 mô hình 3D (ví dụ: Sếu Đầu Đỏ) bằng <model-viewer> hoặc Spline ở trang chi tiết.
4. Xây dựng Game Quiz (trắc nghiệm kiến thức) ở trang chi tiết của các loài.
5. Tích hợp AI Chatbot `AiChatbot.tsx` (Vercel AI SDK + Gemini Flash) làm trợ lý ảo sinh thái.
6. Xây dựng trang Viral Quiz "Bạn là loài động vật nào ở ĐBSCL?" (Dùng ảnh tĩnh tạo sẵn cho kết quả để làm nhanh).
7. Tích hợp Quỹ quyên góp từ thiện từ 5k (Sponsorship Modal dùng VietQR) + HTML2Canvas xuất Chứng nhận số in tên người ủng hộ.

GIAI ĐOẠN 2: MỞ RỘNG (Ưu tiên sau khi Launch)
8. Hoàn thiện hệ thống Tem/Badge `Explorer Passport` (Gamification).
9. Thêm trang Cửa hàng `/shop` (Merch, POD) áp dụng mã giảm giá từ Passport.
10. Thêm tính năng Affiliate Eco-Tours lên `RegionPanel` ở trang Bản đồ `/map`.

GIAI ĐOẠN 3: HỢP TÁC VƯỜN ĐỐI TÁC (xem BACKLOG.md Epic 11–12)
11. Data model `Park`/`ParkZone` + `ParkPin` chồng lên bản đồ tỉnh + trang `/park/:slug` với ảnh minh hoạ isometric.
12. Data model `ParkAnimalRecord`/`SightingLog` (quản lý thủ công qua CMS) + Panel quản lý minh bạch trên trang vườn & trang loài + phân quyền `partnerParkSlug` cho tổ chức đối tác.
```

---

## Firebase Console — checklist setup

Chỉ cần **Firestore + Auth**. **Không bật Storage.**

| # | Mục | Đường dẫn Console | Việc cần làm |
|---|-----|-------------------|--------------|
| 1 | Project | Đã tạo | Giữ nguyên project hiện tại |
| 2 | Web app config | ⚙️ Project settings → General → Your apps | Copy `apiKey`, `authDomain`, `projectId`, … vào `.env.local` |
| 3 | Firestore | Build → Firestore Database → Create database | Chọn region `asia-southeast1` (Singapore), **Production mode** |
| 4 | Authentication | Build → Authentication → Get started | Bật **Google** sign-in provider |
| 5 | Authorized domains | Authentication → **Settings** (tab) → Authorized domains | `localhost` có sẵn; thêm domain Vercel khi deploy |
| 6 | Service account | Project settings → Service accounts → Generate new private key | Dùng cho `npm run seed:firestore` — **không commit** |
| 7 | Admin claim | Không có trên Console — chạy script Admin SDK 1 lần | Set `admin: true` custom claim cho email CMS (FireCMS ghi Firestore) |
| — | **Storage** | — | **Bỏ qua — không bật** |
| 8 | Deploy rules (local) | Terminal | `firebase login` → `firebase use --add` → `firebase deploy --only firestore:rules` |
| 9 | Seed data (local) | Terminal | `npm run seed:firestore` sau khi có service account JSON |

**Cloudinary** (tách khỏi Firebase): tạo account → lấy `cloud_name` → điền `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` → upload media → dán URL vào FireCMS.

---

> The blueprint above is aspirational. These notes describe how the repository **actually** runs today.

### Repo layout & package manager

- **Single Next.js app** tại root repo — source chính trong `src/`. Thư mục `FE/` và `BE/` (nếu còn) là bản sao cũ, **không dùng** — chỉ làm việc với `src/` ở root.
- Dùng **npm** (không dùng pnpm/yarn). Cài dependencies: `npm install` từ root.
- File `.npmrc` có `legacy-peer-deps=true` (peer conflict `react-simple-maps` + React 19).
- Node 22+ hoạt động tốt.

### Chạy & kiểm tra

- `npm run dev` → http://localhost:3000 (Turbopack)
- `npm run build` · `npm run lint` · `npm run typecheck` · `npm run format:check`
- **Firebase env**: Copy `.env.local.example` → `.env.local`. Không có env → fallback `src/data/seed-data.ts`.
- **Seed Firestore**: `npm run seed:firestore` (cần `FIREBASE_SERVICE_ACCOUNT_JSON`)
- **Deploy rules**: `firebase deploy --only firestore:rules` (không cần bật Firebase Storage)
- **Media**: Cloudinary — upload file, dán URL vào FireCMS
- **CMS**: FireCMS v3 tại `/cms/admin`

### Routing

- `/` redirect 307 → `/vi`
- Locales: `vi` (default), `en` (`src/i18n/config.ts`)
- Chi tiết loài: `/[locale]/animal/[slug]` (`/details/[slug]` redirect sang đây)
- Vườn đối tác (Giai đoạn 3): `/[locale]/park/[slug]` — không thay thế `/map` (bản đồ tỉnh), chỉ chồng thêm `ParkPin`
