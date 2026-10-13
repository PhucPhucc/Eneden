# Cửa hàng (`/[locale]/shop`)

Trang trưng bày các sản phẩm vật lý của Eneden (bộ flashcard, móc khoá con vật, móc khoá switch + keycap) kèm giỏ hàng. **Chưa có thanh toán**: nút "Thanh toán — sắp ra mắt" bị khoá, giỏ hàng lưu trên trình duyệt để phase sau nối checkout.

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

`firestore.rules`: đọc khi `published` hoặc admin; tạo/sửa/xoá chỉ admin, qua `validProduct(slug)` (danh sách key, slug, giá, số ảnh, timestamp, ảnh đầu phải là Cloudinary khi xuất bản). Rules không duyệt được từng biến thể nên `validateProductDraft` (CMS) và `parseProduct` (client) lo phần đó. Deploy bằng `npm run firebase:deploy:rules`. Test regex: `src/lib/firestore-rules.test.ts`.

## Giỏ hàng

- Mỗi dòng = sản phẩm + biến thể (`lineKey` = `slug::variantId`), số lượng 1–99.
- Sản phẩm bị ẩn/xoá hoặc biến thể không còn → dòng bị gỡ khỏi giỏ và drawer hiện ghi chú.
- Sản phẩm hết hàng vẫn nằm trong giỏ với nhãn "Tạm hết hàng".
- Phase 2: nối nút thanh toán (`CartDrawer.tsx`) với luồng đặt hàng.

## Checklist thêm sản phẩm

Lần đầu có thể chạy `npm run shop:seed` để tạo 3 sản phẩm mẫu (ảnh placeholder từ `public/` được tải lên Cloudinary); thêm `-- --force` để ghi đè lại mẫu. Sau đó sửa trong CMS.

1. Vào `/cms/admin` bằng tài khoản admin, mở "Sản phẩm / Shop", bấm thêm.
2. Document ID là slug (vd `bo-flashcard`, `moc-khoa-con-vat`, `moc-khoa-keycap`).
3. Điền tên, mô tả ngắn, mô tả, giá; kéo thả ảnh (tự lên Cloudinary).
4. Nếu có biến thể (chọn con vật), đặt nhãn và thêm từng biến thể với mã slug.
5. Đổi trạng thái sang Published và lưu.
