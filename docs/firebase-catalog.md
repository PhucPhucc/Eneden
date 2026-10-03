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

## Trường tùy chọn cho trang "Sổ tay thám hiểm"

Trang `/[locale]/animal/[slug]` hiển thị theo chương. Mọi trường dưới đây đều tùy chọn: chương nào thiếu dữ liệu sẽ tự ẩn, document cũ vẫn hiển thị bình thường. Giá trị sai kiểu bị bỏ qua khi đọc (`src/lib/animal-journal.ts`).

- `taglineVi`, `taglineEn`: một câu giới thiệu vui dưới tên loài.
- `profile`: map gồm `lengthCm`, `weightKg`, `lifespanYears` (số dương), `dietType` (`carnivore` | `herbivore` | `omnivore` | `piscivore` | `insectivore`), `dietVi`/`dietEn`, `activity` (`diurnal` | `nocturnal` | `crepuscular` | `cathemeral`), `habitatVi`/`habitatEn`. Có `lengthCm` thì trang hiện thêm phần so kích thước.
- `threatCards`: mảng `{kind, titleVi, titleEn, descriptionVi?, descriptionEn?, actionVi?, actionEn?}`; `kind` là `habitat-loss` | `hunting` | `pollution` | `climate` | `trade` | `other`. Nếu trống, trang dùng mảng `threats` cũ (chatbot vẫn đọc `threats`).
- `quickQuiz`: 1–3 câu `{questionVi, questionEn, options[{textVi, textEn, correct}], explanationVi?, explanationEn?}`, mỗi câu 2–4 đáp án và đúng một đáp án đúng (CMS chặn lưu nếu sai). Nếu trống, trang lấy 3 câu đầu của game quiz đang bật.

## Ảnh, 3D và quiz tính cách

- URL ảnh phải thuộc host được cho phép trong `next.config.ts`. Ưu tiên Cloudinary; việc URL nằm trong Firestore không tự cho phép mọi host ảnh.
- Muốn hiển thị 3D, điền `animals/{slug}.model3dUrl`. Không có URL sẽ không tự gắn model mẫu. Các file sẵn trong `public/model3d/` vẫn có thể được dùng bằng URL `/model3d/cooc.glb` hoặc `/model3d/saudaudo.glb` nếu bạn chủ động điền field này.
- Quiz tính cách hiện ánh xạ kết quả tới các ID `rai-ca`, `ran-ho-mang`, `seu-dau-do`. Nếu giữ quiz hiện tại, cần document thực tương ứng; nếu danh mục không có những loài đó, cần đổi cấu hình ánh xạ kết quả cho phù hợp. Không tạo document giả để đủ danh sách. Kết quả thiếu dữ liệu sẽ không cấp tem.

## Passport và kiểm tra sau cập nhật

- Passport dùng schema v3: `users/{uid}` chỉ gồm `uid`, `email`, `displayName`, `photoURL`, `schemaVersion: 3`, `events` (danh sách chuỗi sự kiện, ví dụ `discover:<loài>:<tỉnh>`, `journal:<loài>`, `game:<loài>:<gameId>`, `park:<vườn>`), `createdAt`, `updatedAt`. Client ghi đè cả document; tiến độ trước v3 (tem, thành tích, mã giảm giá, `trackedActions`) bị bỏ, người dùng bắt đầu lại từ đầu. Deploy `firestore.rules` (`npm run firebase:deploy:rules`) cùng lúc với bản web mới, vì rules cũ từ chối document v3 và ngược lại.
- Trang Passport đọc `animals`, `regions` và `parks` để dựng trang theo loài và visa. Tỉnh chỉ tính nếu có trên bản đồ; vườn `coming_soon` hiển thị nhưng không tính vào phần trăm hoàn thành.
- Loài mới dùng slug chữ thường, số và dấu gạch ngang, ví dụ `loai-moi`. Không cần thêm loài vào whitelist trong source. Đây là định dạng ID, không phải cơ chế xác thực phần thưởng phía server.
- Kiểm tra `/vi/map`, một trang loài và một trang vườn; lặp lại với `/en`. Collection rỗng phải hiển thị trạng thái rỗng; document không tồn tại phải hiển thị không tìm thấy; lỗi quyền hoặc mạng phải có thông báo thử lại.
- `src/data/` chỉ giữ hình học/bố cục bản đồ, cấu hình huy hiệu và kịch bản mô phỏng. Kịch bản trò chơi là nội dung biên soạn cố định, không phải số liệu vận hành từ Firestore.
