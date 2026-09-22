# Hướng dẫn Upload Media (Ảnh, 3D, Âm thanh) cho Team Content

Tài liệu này hướng dẫn cách upload tài nguyên lên Cloudinary và lấy link gắn vào FireCMS của dự án Eneden.

## 1. Đăng nhập Cloudinary

1. Truy cập [Cloudinary Console](https://console.cloudinary.com)
2. Đăng nhập bằng tài khoản team đã cung cấp.
3. Click vào mục **Media Library** (Thư viện media) ở cột bên trái.

## 2. Quy tắc Đặt tên & Thư mục

Để dễ quản lý, hãy tạo thư mục theo tên động vật (slug) trước khi upload.
Ví dụ với Sếu Đầu Đỏ (slug: `seu-dau-do`):

- Tạo thư mục: `eneden/animals/seu-dau-do/`
- Upload tất cả ảnh, file 3D, âm thanh của Sếu Đầu Đỏ vào thư mục này.

---

## 3. Cách Upload Từng Loại File & Lấy Link

### A. Upload Ảnh (JPG / PNG / WebP)

Dành cho ảnh Hero (ảnh chính) và Gallery.

1. Vào đúng thư mục của con vật.
2. Kéo thả file ảnh vào (hoặc bấm **Upload**).
3. Sau khi upload xong, bấm vào icon `</>` (Copy URL) trên ảnh đó.
4. Bạn sẽ nhận được link dạng:
   `https://res.cloudinary.com/eneden/image/upload/.../hero.jpg`

### B. Upload File 3D (.glb) - ⚠️ RẤT QUAN TRỌNG

Cloudinary mặc định sẽ không nhận diện đúng file `.glb`. Bạn **PHẢI** làm theo các bước sau:

1. Bấm nút **Upload** (không kéo thả).
2. Trước khi chọn file, bấm vào **Advanced options** (Tùy chọn nâng cao).
3. Ở mục **Resource type** (Loại tài nguyên), chuyển từ `Auto` sang **`Raw`**.
4. Chọn file `.glb` để tải lên.
5. Copy URL, link đúng sẽ có chữ `/raw/` (thay vì `/image/`):
   `https://res.cloudinary.com/eneden/raw/upload/.../model.glb`

### C. Upload Âm Thanh (.mp3)

1. Tải lên bình thường như ảnh. Cloudinary sẽ tự nhận diện là Video.
2. Copy URL, link sẽ có chữ `/video/`:
   `https://res.cloudinary.com/eneden/video/upload/.../call.mp3`

---

## 4. Dán Link vào FireCMS

Sau khi đã có link Cloudinary, bạn làm như sau:

1. Mở trang quản trị CMS.
2. Vào phần tạo/sửa thông tin Động vật (Animals).
3. Dán link vừa copy vào đúng ô tương ứng:
   - **Hero image URL**: Dán link ảnh (có `/image/upload/...`)
   - **Gallery URLs**: Dán link ảnh (có `/image/upload/...`)
   - **3D model URL**: Dán link file GLB (có **`/raw/upload/...`**)
   - **Soundscape audio URL**: Dán link file MP3 (có `/video/upload/...`)
4. Bấm **Save** là hoàn tất!

_(Nếu bạn dán đúng link ảnh, hệ thống sẽ hiện preview ảnh nhỏ ngay bên dưới ô nhập link)_
