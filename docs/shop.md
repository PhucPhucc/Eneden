# Cửa hàng (`/[locale]/shop`)

Trang trưng bày các sản phẩm vật lý của Eneden (bộ flashcard, móc khoá con vật, móc khoá switch + keycap) kèm giỏ hàng. **Không thanh toán online**: khách bấm "Đặt trước", điền họ tên, số điện thoại, email (tuỳ chọn), địa chỉ, ghi chú; server ghi đơn thành một dòng trong Google Sheet để nhóm theo dõi và liên hệ.

## Luồng dữ liệu

- `products/{slug}` trên Firestore là nguồn duy nhất; không có seed. Admin nhập qua FireCMS (`/cms/admin`, nhóm Content → "Sản phẩm / Shop").
- `src/lib/shop.ts` (`getProducts`, `getProductBySlug`) → `src/lib/shop-queries.ts` (`useProducts`, `useProduct`, key `productKeys`).
- `src/lib/products.ts` là logic thuần: `parseProduct` (bỏ doc draft/sai định dạng), `sortProducts`, `localizeProduct` (tiếng Anh chỉ dùng khi đủ cả tên, mô tả ngắn, mô tả), `variantPrice`, `formatPrice`, `validateProductDraft` (dùng ở CMS).
- `src/lib/cart.ts` là logic giỏ: `addToCart`, `setQuantity`, `removeLine`, `normalizeCartItems`, `cartSummary`. Giỏ **không lưu giá**; tiền được tính lại từ catalog lúc render nên đổi giá trong CMS áp dụng ngay.
- `src/store/cartStore.ts`: Zustand `persist`, key `eneden-cart-store`, version 1, chỉ lưu `items`. `useCartHydrated()` để badge không lệch SSR.
- Trang: `src/app/[locale]/shop/page.tsx` (danh sách) và `shop/[slug]/page.tsx` (chi tiết). `shop/layout.tsx` gắn `CartDock` (nút giỏ nổi + drawer) cho mọi trang trong `/shop`. Trang nằm ngoài `(engagement)`, không cần đăng nhập.
- UI: `src/components/features/shop/` theo design system sổ tay (`docs/design-system.md`).

## Document `products/{slug}`

| Trường                                 | Kiểu                | Ghi chú                                                          |
| -------------------------------------- | ------------------- | ---------------------------------------------------------------- |
| `slug`                                 | string              | = Document ID, slug không dấu                                    |
| `status`                               | `draft`/`published` | Khách chỉ đọc được `published`                                   |
| `nameVi`, `taglineVi`, `descriptionVi` | string              | Bắt buộc khi xuất bản; mô tả là markdown nhẹ                     |
| `nameEn`, `taglineEn`, `descriptionEn` | string?             | Tất cả hoặc không có; thiếu thì trang EN hiện bản VI + ghi chú   |
| `price`                                | number              | VND nguyên, ≥ 0                                                  |
| `images`                               | string[]            | URL Cloudinary, ≥ 1 khi xuất bản, tối đa 12; ảnh đầu là đại diện |
| `variantLabelVi`, `variantLabelEn`     | string?             | Nhãn nhóm chọn biến thể ("Chọn con vật")                         |
| `variants`                             | map[]?              | `{ id (slug, duy nhất), nameVi, nameEn?, image?, priceDelta? }`  |
| `inStock`                              | boolean             | `false` → dấu "Hết hàng", không thêm giỏ được                    |
| `sortOrder`                            | number              | Nhỏ đứng trước; hoà thì theo `nameVi`                            |
| `createdAt`, `updatedAt`               | timestamp           | CMS tự đặt                                                       |

## Rules

`firestore.rules`: đọc khi `published` hoặc admin; tạo/sửa/xoá chỉ admin, qua `validProduct(slug)` (danh sách key, slug, giá, số ảnh, timestamp, ảnh đầu phải là Cloudinary khi xuất bản). Rules không duyệt được từng biến thể nên `validateProductDraft` (CMS) và `parseProduct` (client) lo phần đó. Deploy bằng `npm run firebase:deploy:rules`. Test regex: `tests/lib/firestore-rules.test.ts`.

## Giỏ hàng

- Mỗi dòng = sản phẩm + biến thể (`lineKey` = `slug::variantId`), số lượng 1–99.
- Sản phẩm bị ẩn/xoá hoặc biến thể không còn → dòng bị gỡ khỏi giỏ và drawer hiện ghi chú.
- Sản phẩm hết hàng vẫn nằm trong giỏ với nhãn "Tạm hết hàng".
- Nút "Đặt trước" chỉ bật khi mọi món còn hàng; form nằm ngay trong drawer (`PreorderForm.tsx`), gửi xong thì giỏ được xoá và hiện mã đơn.

## Đặt trước → Google Sheet

- Client POST `/api/preorder` với `{ name, phone, email?, address, note?, locale, items }` (`items` là nội dung giỏ, không có giá). Honeypot `website` như form liên hệ.
- `src/lib/preorder.ts` (thuần, có test): `validatePreorder`, `createOrderCode` (`EN-YYMMDD-XXXX`), `preorderSheetRow` + `PREORDER_SHEET_HEADER`.
- `src/app/api/preorder/route.ts`: giới hạn 16 KB, rate limit 5 đơn/giờ mỗi IP (`contact-rate-limit`), đọc lại sản phẩm bằng Admin SDK để tính giá từ Firestore (không tin giá phía client). Trả `409 CART_CHANGED` khi có món không còn bán, `409 OUT_OF_STOCK` khi hết hàng, `503 NOT_CONFIGURED` khi thiếu env.
- `src/lib/google-sheets.ts`: dùng `google-auth-library` với **chính service account Firebase Admin** để gọi Sheets REST API; ghi `RAW` nên nội dung không bao giờ thành công thức. Nếu ô A1 trống thì ghi dòng tiêu đề trước.
- Cột: Thời gian (ISO), Mã đơn, Họ tên, Điện thoại, Email, Địa chỉ, Ghi chú, Sản phẩm (mỗi món một dòng, tiếng Việt), Số món, Tạm tính (VND), Ngôn ngữ, Trạng thái (`new`; nhóm tự đổi tay).

Cài đặt một lần:
// 1u2gTk2c6EQs-ewZ3oHF8wSNKRKivEUFG_dXPAyrQj3M/

1. Tạo Google Sheet, lấy `spreadsheetId` từ URL (`/spreadsheets/d/<id>/edit`). Tab mặc định tên `Preorders` (hoặc đặt `PREORDER_SHEET_NAME`).
2. Chia sẻ sheet cho email service account (trường `client_email` trong `firebase-adminsdk.json`) với quyền **Editor**.
3. Bật **Google Sheets API** cho project Firebase tại Google Cloud Console (APIs & Services → Enable APIs).
4. Đặt `PREORDER_SHEET_ID` (và `PREORDER_SHEET_NAME` nếu cần) vào `.env.local` khi chạy local và `/opt/eneden/.env` trên VPS, rồi `docker compose up -d`.

## Checklist thêm sản phẩm

Lần đầu có thể chạy `npm run shop:seed` để tạo 3 sản phẩm mẫu (ảnh placeholder từ `public/` được tải lên Cloudinary); thêm `-- --force` để ghi đè lại mẫu. Sau đó sửa trong CMS.

1. Vào `/cms/admin` bằng tài khoản admin, mở "Sản phẩm / Shop", bấm thêm.
2. Document ID là slug (vd `bo-flashcard`, `moc-khoa-con-vat`, `moc-khoa-keycap`).
3. Điền tên, mô tả ngắn, mô tả, giá; kéo thả ảnh (tự lên Cloudinary).
4. Nếu có biến thể (chọn con vật), đặt nhãn và thêm từng biến thể với mã slug.
5. Đổi trạng thái sang Published và lưu.
