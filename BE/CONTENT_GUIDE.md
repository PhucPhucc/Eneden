# 📘 Hướng Dẫn Payload CMS — Eneden Content Team

> **Dành cho:** Team Truyền thông nhập nội dung loài động vật  
> **Admin panel:** http://localhost:3000/cms/admin (dev) hoặc https://eneden.vercel.app/cms/admin (production)

---

## 1. Cách đăng nhập

1. Mở trình duyệt, vào địa chỉ **http://localhost:3000/cms/admin**
2. Nhập email và mật khẩu được cấp bởi Admin (Long/Hải)
3. Nếu lần đầu, yêu cầu Admin tạo tài khoản cho bạn ở mục **Users**

---

## 2. Nhập nội dung loài động vật

### Bước 1 — Chuẩn bị tài liệu

Mỗi loài cần có sẵn:
- [ ] Tên tiếng Việt, tên tiếng Anh, tên khoa học
- [ ] Tình trạng Red List (CR / EN / VU / NT / LC)
- [ ] URL ảnh hero (upload bằng Adminer hoặc nhờ Long upload lên Cloudinary)
- [ ] Mô tả ngắn (~100 từ) — cả VI và EN
- [ ] Câu chuyện dài (~400 từ) — cả VI và EN
- [ ] Danh sách 3–5 mối đe dọa chính
- [ ] 3–5 facts thú vị — cả VI và EN
- [ ] Config quiz game (xem mẫu bên dưới)

### Bước 2 — Tạo bản ghi mới

1. Vào **Các loài động vật** trong sidebar trái
2. Bấm nút **+ Tạo mới**
3. Điền lần lượt từng trường:

#### Trường bắt buộc:

| Trường | Ví dụ | Ghi chú |
|--------|-------|---------|
| `slug` | `ca-sau-nuoc-ngot` | Chỉ dùng chữ thường, số, và `-`. **Không thay đổi sau khi publish** |
| Tên tiếng Việt | Cá sấu nước ngọt | |
| Tên tiếng Anh | Siamese Crocodile | |
| Tên khoa học | *Crocodylus siamensis* | |
| Tình trạng IUCN | CR — Cực kỳ nguy cấp | Chọn từ dropdown |
| Ảnh hero | `https://res.cloudinary.com/eneden/...` | Nhờ Long upload |

#### Mô tả (tab 🇻🇳 và 🇬🇧):
- **Mô tả ngắn**: Hiển thị ở trang listing và card. ~100 từ.
- **Câu chuyện dài**: Hiển thị ở trang detail, cuộn xen kẽ ảnh. ~400 từ.

#### Mối đe dọa (Threats):
Bấm **+ Thêm** cho từng mối đe dọa. Ví dụ:
- `Mất môi trường sống do đô thị hóa`
- `Săn bắt và buôn bán trái phép`

#### Facts thú vị:
Mỗi fact gồm tiêu đề và nội dung, điền cả tiếng Việt và tiếng Anh:

| Trường | Ví dụ (VI) | Ví dụ (EN) |
|--------|------------|------------|
| Tiêu đề | `Thời gian nhịn ăn` | `Fasting duration` |
| Nội dung | `Cá sấu có thể nhịn ăn lên đến 3 tháng` | `Crocodiles can go without food for up to 3 months` |

#### Cấu hình Mini Game (Quiz):
Copy đoạn JSON mẫu bên dưới vào ô **Config JSON**, rồi thay nội dung câu hỏi:

```json
{
  "questions": [
    {
      "questionVi": "Tình trạng bảo tồn của cá sấu nước ngọt là gì?",
      "questionEn": "What is the conservation status of the Siamese Crocodile?",
      "options": [
        { "vi": "Ít lo ngại (LC)", "en": "Least Concern (LC)" },
        { "vi": "Cực kỳ nguy cấp (CR)", "en": "Critically Endangered (CR)" },
        { "vi": "Tuyệt chủng (EX)", "en": "Extinct (EX)" },
        { "vi": "Nguy cấp (EN)", "en": "Endangered (EN)" }
      ],
      "correctIndex": 1,
      "explanationVi": "Cá sấu nước ngọt được IUCN đánh giá là Cực kỳ nguy cấp (CR) với dưới 1000 cá thể còn lại trong tự nhiên.",
      "explanationEn": "The Siamese Crocodile is classified as Critically Endangered (CR) by the IUCN, with fewer than 1,000 individuals remaining in the wild."
    }
  ]
}
```

### Bước 3 — Lưu bản ghi

Bấm **Lưu lại** (Save) ở góc trên phải.

> ⚠️ Dữ liệu trong CMS **chưa tự động đồng bộ** sang main API. Sau khi content được review, Long/Hải sẽ copy sang database chính.

---

## 3. Nhập nội dung khu vực (Regions)

Tương tự quy trình trên, vào **Các khu vực** và điền:
- `slug`: ví dụ `dong-thap`, `an-giang`, `ca-mau`
- Tên VI/EN, tên tỉnh
- Tọa độ `lat`/`lng` (xem bảng bên dưới)
- Ảnh hero, mô tả ~50 từ VI và EN

### Tọa độ 13 tỉnh ĐBSCL

| Tỉnh | Slug | Lat | Lng |
|------|------|-----|-----|
| Long An | `long-an` | 10.6956 | 106.2431 |
| Tiền Giang | `tien-giang` | 10.3600 | 106.3599 |
| Bến Tre | `ben-tre` | 10.2417 | 106.3756 |
| Trà Vinh | `tra-vinh` | 9.9477 | 106.3421 |
| Vĩnh Long | `vinh-long` | 10.2536 | 105.9722 |
| Đồng Tháp | `dong-thap` | 10.4932 | 105.6881 |
| An Giang | `an-giang` | 10.5216 | 105.1259 |
| Kiên Giang | `kien-giang` | 10.0125 | 105.0809 |
| Cần Thơ | `can-tho` | 10.0341 | 105.7878 |
| Hậu Giang | `hau-giang` | 9.7580 | 105.6413 |
| Sóc Trăng | `soc-trang` | 9.6025 | 105.9739 |
| Bạc Liêu | `bac-lieu` | 9.2941 | 105.7218 |
| Cà Mau | `ca-mau` | 9.1769 | 105.1500 |

---

## 4. Upload ảnh lên Cloudinary

> Hiện tại tính năng upload trực tiếp trên CMS chưa sẵn sàng (Sprint 2).

**Cách tạm thời:**
1. Vào [cloudinary.com](https://cloudinary.com) → đăng nhập bằng tài khoản nhóm
2. Upload ảnh ở mục **Media Library**
3. Copy URL và dán vào trường **Ảnh hero** trên CMS

**Naming convention cho ảnh:**
```
animals/{slug}-hero.jpg       ← ảnh chính
animals/{slug}-gallery-1.jpg  ← ảnh gallery
regions/{slug}-hero.jpg       ← ảnh khu vực
```

---

## 5. Chuẩn chất lượng ảnh

| Loại ảnh | Kích thước tối thiểu | Format | Ghi chú |
|----------|---------------------|--------|---------|
| Hero animal | 1920×1080px | JPEG/WebP | Không có watermark |
| Gallery | 1280×720px | JPEG/WebP | Tối đa 10 ảnh/loài |
| Hero region | 1920×600px | JPEG/WebP | Landscape |

**Nguồn ảnh hợp lệ:**
- [iNaturalist](https://www.inaturalist.org) — licence CC
- [Wikimedia Commons](https://commons.wikimedia.org) — CC BY / CC BY-SA
- Ảnh tự chụp (tốt nhất)

---

## 6. Quy trình review

```
Content Team điền CMS
        ↓
Trưởng nhóm review nội dung (Ngân)
        ↓
Dev review slug/config/ảnh (Long)
        ↓
Dev copy sang main database
        ↓
✅ Hiển thị trên website
```

---

## 7. Các lỗi thường gặp

| Lỗi | Nguyên nhân | Cách sửa |
|-----|------------|---------|
| Không lưu được | Thiếu trường bắt buộc | Scroll lên xem trường nào đỏ |
| Ảnh không hiện | URL sai hoặc Cloudinary chưa public | Kiểm tra URL trên trình duyệt |
| Slug bị trùng | Slug đã tồn tại | Thêm hậu tố, ví dụ `ca-sau-2` |
| Config JSON lỗi | JSON không hợp lệ | Validate tại [jsonlint.com](https://jsonlint.com) |

---

> 💬 Hỏi thêm: Ping **Long** trên Discord nhóm hoặc tạo issue trên GitHub với nhãn `content`.
