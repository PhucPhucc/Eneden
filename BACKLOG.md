# Eneden - Product Backlog & Task Breakdown

Tài liệu này phân rã chi tiết các công việc cần làm dựa trên phạm vi dự án đã được định nghĩa trong `AGENTS.md`.
Đánh dấu `[ ]` (chưa làm), `[/]` (đang làm), `[x]` (hoàn thành).

> **Cấu trúc repo:** Single Next.js app tại root. Source: `src/`, env: `.env.local`, Firebase config: `firebase.json` (root).

---

## GIAI ĐOẠN 1: MVP (MINIMUM VIABLE PRODUCT)

### Epic 1: Cấu trúc hạ tầng & Firebase (Foundation)

- [x] **Khởi tạo Firebase Project**: Setup Firestore, Storage, Auth trên Firebase Console (thao tác thủ công).
- [x] **Setup biến môi trường (Env)**: Copy `.env.local.example` → `.env.local`, điền Firebase + `AI_MODEL_API_KEY`.
- [x] **Tạo file `src/lib/firebase.ts`**: Khởi tạo app Firebase client-side.
- [x] **Cài đặt & Cấu hình FireCMS v3**: CMS tại `/cms/admin`, collections trong `src/cms/`.
- [ ] **Viết script Seed data**: `scripts/seed-firestore.ts` — npm script đã tham chiếu nhưng file CHƯA có trong repo (dev fallback qua `src/data/seed-data.ts` + `Seed/*.json`).
- [x] **Firebase rules**: `firestore.rules`, `storage.rules` tại root.

### Epic 2: UI/UX Cơ bản (Landing, Bản đồ, Chi tiết)

- [x] **Dọn dẹp code rác**: Xóa Express/Prisma/Postgres, flatten repo về root `src/`.
- [x] **Xóa thư mục legacy**: `FE/` và `BE/` đã được xóa khỏi disk.
- [x] **UI - Landing Page (`/`)**: Scrollytelling với Framer Motion.
- [x] **UI - Map Page (`/map`)**: Bản đồ ĐBSCL, click tỉnh mở RegionSheet.
- [x] **UI - Animal Detail Page (`/animal/:slug`)**: Story, Facts, Threats, Gallery, CTA.
- [x] **Data Fetching**: TanStack Query hooks trong `src/lib/queries.ts` → Firestore.

### Epic 3: Trải nghiệm 3D Flagship (Lightweight 3D)

- [ ] **Chuẩn bị model**: Upload file `.glb` thật lên Firebase Storage (hiện dùng model demo).
- [x] **Component `ModelViewer3D.tsx`**: `<model-viewer>` web component.
- [/] **Tích hợp vào trang chi tiết**: Toggle 2D/3D mới chỉ nằm trong `AnimalScrollytelling` (chưa wire); trang loài live (`AnimalStaticDetail`) CHƯA có toggle.

### Epic 4: Game Quiz Kiến thức Động vật

- [x] **Thiết kế data config**: `animal.miniGame` JSON trong Firestore / seed-data.
- [x] **Component `QuizGame.tsx`**: UI câu hỏi A/B/C/D.
- [x] **Logic & Animation**: Chấm điểm, Framer Motion, score screen tại `/animal/:slug/game`.

### Epic 5: AI Chatbot (Trợ lý sinh thái)

- [x] **Setup Vercel AI SDK**: `@ai-sdk/react` + `@ai-sdk/google`.
- [x] **System Prompt Context**: `src/lib/ai.ts` — gom data động vật làm knowledge base.
- [x] **Component `AiChatbot.tsx`**: Widget góc phải màn hình.
- [x] **Streaming API Route**: `src/app/api/chat/route.ts` (`runtime = "nodejs"`).

### Epic 6: Viral Quiz ("Bạn là loài động vật nào ở ĐBSCL?")

- [x] **Bộ câu hỏi trắc nghiệm tâm lý**: 5 câu tại `/quiz-personality`.
- [x] **Tính toán kết quả**: Map đáp án → 1 loài.
- [ ] **Thiết kế Card tĩnh**: Ảnh Figma 9:16 chuyên nghiệp (hiện dùng layout HTML động).
- [x] **Kết quả & Tải ảnh**: `html-to-image` export PNG.

### Epic 7: Quyên góp bảo tồn (Sponsorship)

- [x] **Thiết kế UI Modal**: `SponsorshipModal.tsx`.
- [x] **Tích hợp VietQR**: QR động qua `img.vietqr.io` (cần env bank/account).
- [x] **Digital Certificate**: Layout HTML chứng nhận số.
- [x] **Tải Chứng Nhận**: Export PNG bằng `html-to-image`.

---

## GIAI ĐOẠN 2: MỞ RỘNG (PHASE 2)

### Epic 8: Hệ thống Gamification (Passport & Stamps)

- [x] **Auth Setup**: Firebase Google Auth (`auth-provider.tsx`).
- [x] **Passport Page (`/passport`)**: UI sổ tay hiển thị các tem/badge (`PassportContent`).
- [/] **Logic cấp Tem**: `userStore` + stamp + sync Firestore `users/{uid}` (`user-progress-sync`) đã có; CHƯA auto sinh mã giảm giá khi đủ 5 tem.

### Epic 9: Eco-Merch Shop

- [ ] **Shop Catalog (`/shop`)**: Hiển thị sản phẩm từ Firestore `products`.
- [ ] **Order Modal**: Form đặt hàng + VietQR.
- [ ] **Thanh toán & Đơn hàng**: Lưu đơn vào Firestore, apply mã giảm giá Passport.

### Epic 10: Affiliate Eco-Tours

- [/] **Bổ sung Data**: `ecoTours[]` trong seed regions (một số tỉnh đã có).
- [ ] **Map UI Update**: Component `EcoTourPin.tsx` trên bản đồ.
- [ ] **Affiliate CTA**: Nút đặt Tour trong RegionPanel.

---

## GIAI ĐOẠN 3: HỢP TÁC VƯỜN ĐỐI TÁC (PHASE 3)

> Xem tài liệu thiết kế đầy đủ: `.cursor/plans/vườn_đối_tác_&_quản_lý_động_vật_77296843.plan.md`. Nguyên tắc: mọi dữ liệu quản lý (số lượng, sức khỏe, sinh trưởng, đe dọa, thức ăn, nơi ở) đều có mặt hiển thị công khai trên frontend ("Quản lý → Tương tác").

### Epic 11: Vườn đối tác & Bản đồ vườn

- [x] **Data model**: `Park`, `ParkZone` (`src/types/park.ts`).
- [x] **Seed data mẫu**: Vườn Quốc gia Tràm Chim + 2 khu vực (`src/data/seed-parks.ts`).
- [x] **Data layer**: `getParks`, `getParkBySlug` — Firestore + fallback seed (`src/lib/firestore.ts`, `src/lib/queries.ts`).
- [x] **Map UI**: `ParkPin` chồng lên bản đồ tỉnh ĐBSCL + `ParkSheet` xem nhanh (đối tác, ảnh, CTA).
- [x] **Trang `/park/[slug]`**: ảnh minh hoạ isometric tĩnh + hotspot khu vực + danh sách loài theo khu.
- [x] **CMS collection `parks`**: FireCMS, media qua Cloudinary.
- [ ] **Ảnh minh hoạ isometric thật**: hiện dùng ảnh placeholder Unsplash — cần thiết kế ảnh bản đồ vườn thật cho từng vườn đối tác.

### Epic 12: Quản lý động vật theo vườn (Minh bạch hoá bảo tồn)

- [x] **Data model**: `ParkAnimalRecord`, `SightingLog` (`src/types/parkAnimalRecord.ts`) — số lượng, sức khỏe, sinh trưởng, đe dọa cục bộ, thức ăn (rescue/sanctuary), nơi ở.
- [x] **Seed data mẫu**: hồ sơ quản lý cho 4 loài tại Tràm Chim, kèm lịch sử ghi nhận camera bẫy thủ công.
- [x] **Data layer**: `getParkAnimalRecords`, `getParkAnimalRecordsByAnimalSlug`, `getSightingLogs` (`src/lib/firestore.ts`).
- [x] **UI "Panel quản lý minh bạch"**: `ParkAnimalManagementCard` — dùng lại ở trang vườn (theo khu) và chapter mới trong `AnimalScrollytelling.tsx`.
- [x] **CMS collection `parkAnimalRecords`**: form nhập liệu định kỳ cho đối tác.
- [x] **Phân quyền đối tác**: custom claim `partnerParkSlug`, giới hạn CMS + `firestore.rules` chỉ sửa được dữ liệu vườn của mình (`scripts/set-partner-claim.ts`).
- [ ] **Tích hợp Sponsorship**: hiển thị tình trạng loài đã tài trợ ngay trong `SponsorshipModal`/chứng nhận số (chưa làm — cần bàn thêm UX).
- [ ] **Camera IoT/AI tự động** (Giai đoạn 4, để ngỏ): kiến trúc `SightingLog` đã tách nguồn ghi để không cần đổi schema khi có đối tác camera thật.
