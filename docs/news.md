# Tin tức và Bản tin Nhịp sống hoang dã

Trang `/[locale]/news` có hai phần, cả hai đọc từ collection Firestore `news`:

1. **Bản tin tuần "Nhịp sống hoang dã"** (`kind: "bulletin"`): banner `public/banner.jpg`, kỳ mới nhất và tối đa 3 kỳ trước. Trang lưu trữ đầy đủ nằm ở `/[locale]/news/weekly`.
2. **Tin tức** (`kind: "news"`): lưới tin có phân trang như trước.

Cả hai loại dùng chung trang chi tiết `/[locale]/news/[slug]`. Với bản tin, trang chi tiết hiện thêm nhãn "Bản tin Nhịp sống hoang dã" và số kỳ.

## Đăng một kỳ bản tin

1. Vào CMS → **Tin tức / News** → tạo bài mới. Document ID nên có dạng `ban-tin-ky-12`. Slug `weekly` đã được dành cho trang lưu trữ.
2. Ở **Loại bài**, chọn _Bản tin tuần — Nhịp sống hoang dã_, rồi điền **Số kỳ bản tin** (số nguyên ≥ 1).
3. Điền tiêu đề, mô tả, ảnh bìa và nội dung giống một bài tin thường. Chọn _Published_ để đăng.

Kỳ mới nhất là bài có `publishedAt` gần nhất, không phải bài có số kỳ lớn nhất, nên hãy đăng các kỳ theo đúng thứ tự.

## Dữ liệu

- `kind`: `"news" | "bulletin"`. Bài cũ không có trường này được coi là `"news"` khi đọc (`src/lib/news.ts`). Tuy vậy, truy vấn công khai lọc theo `kind`, nên cần chạy backfill một lần.
- `issue`: số nguyên ≥ 1 chỉ dành cho bản tin, `null` với tin thường. Kiểm tra trong `validateNewsPublication` (`src/lib/news-content.ts`) và trong `validNews` (`firestore.rules`).

## Triển khai

```bash
npm run firebase:deploy:news   # rules + index (status, kind, publishedAt, __name__)
npm run news:backfill-kind     # một lần: gán kind = "news" cho bài cũ
```

Chờ index tạo xong (xem Firebase Console → Firestore → Indexes) rồi mới deploy web. Nếu index chưa sẵn sàng, cả hai danh sách sẽ báo lỗi tải.

Kiểm thử rules bằng emulator: `npm run test:news:rules`.
