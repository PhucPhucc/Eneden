# Danh mục Firestore sau khi bỏ dữ liệu mẫu

Ứng dụng không tự tạo hoặc nạp dữ liệu mẫu. Nếu các document dưới đây đã đầy đủ, bạn không cần chạy migration hay deploy rules chỉ vì thay đổi này. Phiên triển khai này không ghi dữ liệu lên Firebase và chưa xác minh nội dung database thực tế.

## Kiểm tra cấu hình và quyền đọc

- Điền Firebase Web App config trong `.env.local` và biến môi trường Vercel cho đúng project; khởi động lại dev server hoặc redeploy sau khi đổi biến môi trường.
- Các collection `animals`, `regions`, `parks`, `parkAnimalRecords` cần quyền đọc cho người xem web. Rules trong repo đã có phần này; chỉ deploy nếu rules đang chạy chưa khớp: `npm run firebase:deploy:rules`.
- Không bật Firebase Storage cho media nội dung. Upload lên Cloudinary rồi lưu URL vào Firestore.

## Document ID và quan hệ dữ liệu

Document ID là slug dùng trong URL. Giữ field `slug` trong CMS đồng nhất với ID; frontend dùng ID thật của document khi đọc. Không đổi ID của loài đang có chỉ để dọn dữ liệu, vì liên kết và tem passport tham chiếu ID này.

- `animals/{slug}`: kiểm tra `nameVi`, `nameEn`, `scientificName`, `redListStatus`, `heroImage`, nội dung song ngữ và `regionSlugs`. `facts` dùng `{titleVi, titleEn, contentVi, contentEn}`. Cấu hình `miniGame` trong CMS nếu muốn bật game cho loài.
- `regions/{slug}`: kiểm tra tên/nội dung song ngữ, `province`, `lat`, `lng`, `heroImage` và `animalSlugs`. Những slug tỉnh hiện bản đồ dùng là `can-tho`, `vinh-long`, `dong-thap`, `an-giang`, `ca-mau`.
- Cập nhật cả `animals.regionSlugs` và `regions.animalSlugs` cho mỗi liên kết tỉnh–loài. JSON hình học bản đồ không thay thế các document nội dung tỉnh.
- `parks/{slug}`: kiểm tra tên/nội dung song ngữ, `type`, `partnerOrgName`, `regionSlug`, `lat`, `lng`, `heroImage`, `animalSlugs`, `zones`, `visitorInfo`, `onlineInteraction`, `ecoTours`, `status`. Không có document thì không có vườn/pin mẫu.
- `parkAnimalRecords/{parkSlug}_{animalSlug}`: điền `parkSlug`, `animalSlug`, `populationCount`, `healthStatus`, `lastUpdatedBy`, `lastUpdatedAt`; để xuất hiện marker cần `markerLat`, `markerLng` hợp lệ. `zoneId` nên khớp một `parks.zones[].id`; chưa có zone vẫn hiển thị nhãn “Chưa xác định khu vực”. Không cần lưu thêm field `id` trùng Document ID.

## Ảnh, 3D và quiz tính cách

- URL ảnh phải thuộc host được cho phép trong `next.config.ts`. Ưu tiên Cloudinary; việc URL nằm trong Firestore không tự cho phép mọi host ảnh.
- Muốn hiển thị 3D, điền `animals/{slug}.model3dUrl`. Không có URL sẽ không tự gắn model mẫu. Các file sẵn trong `public/model3d/` vẫn có thể được dùng bằng URL `/model3d/cooc.glb` hoặc `/model3d/saudaudo.glb` nếu bạn chủ động điền field này.
- Quiz tính cách hiện ánh xạ kết quả tới các ID `rai-ca`, `ran-ho-mang`, `seu-dau-do`. Nếu giữ quiz hiện tại, cần document thực tương ứng; nếu danh mục không có những loài đó, cần đổi cấu hình ánh xạ kết quả cho phù hợp. Không tạo document giả để đủ danh sách. Kết quả thiếu dữ liệu sẽ không cấp tem.

## Passport và kiểm tra sau cập nhật

- Không cần migration `users`. Tem, mã giảm giá và thành tích cũ được giữ; ID tem cũ dùng dấu gạch dưới vẫn có chuyển đổi tương thích.
- Loài mới dùng slug chữ thường, số và dấu gạch ngang, ví dụ `loai-moi`. Không cần thêm loài vào whitelist trong source. Đây là định dạng ID, không phải cơ chế xác thực phần thưởng phía server.
- Kiểm tra `/vi/map`, một trang loài và một trang vườn; lặp lại với `/en`. Collection rỗng phải hiển thị trạng thái rỗng; document không tồn tại phải hiển thị không tìm thấy; lỗi quyền hoặc mạng phải có thông báo thử lại.
- `src/data/` chỉ giữ hình học/bố cục bản đồ, cấu hình huy hiệu và kịch bản mô phỏng. Kịch bản trò chơi là nội dung biên soạn cố định, không phải số liệu vận hành từ Firestore.
