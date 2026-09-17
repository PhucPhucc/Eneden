# Quản lý Tin tức Eneden

## Chuẩn bị (người quản trị)

1. Cài dependencies bằng `npm install`. Cấu hình Firebase và Cloudinary theo `.env.local.example`; giữ khóa Admin SDK ở phía server.
2. Chạy `npm run test:news:rules` để kiểm thử quyền với Firestore Emulator (cần Java 21+). Lệnh này dùng project giả `demo-eneden-news`, không sửa dữ liệu thật.
3. Khi phát hành, chạy `npm run firebase:deploy:news` để triển khai **Firestore rules và indexes**, đợi index sẵn sàng rồi triển khai ứng dụng. Lệnh này không triển khai Storage, nhưng phát hành toàn bộ nội dung `firestore.rules` và cấu hình indexes trong repo, không chỉ collection News. Nếu rules production khác repo, cần so sánh và chuẩn bị bản cập nhật giữ nguyên các quyền ngoài phạm vi trước khi chạy.
4. Thành viên media cần đăng nhập Google ít nhất một lần để có tài khoản Firebase Auth. Sau đó chạy `npm run cms:set-media -- email@example.com`, thay email bằng tài khoản thực tế. Cần `FIREBASE_SERVICE_ACCOUNT_PATH` hoặc `FIREBASE_SERVICE_ACCOUNT_JSON` của project.
5. Thành viên đăng xuất và đăng nhập lại `/cms/admin`. Tài khoản chỉ có quyền media sẽ thấy mục **Tin tức / News**. Admin vẫn thấy toàn bộ CMS.

Thu hồi quyền: `npm run cms:set-media -- email@example.com --revoke`. Script giữ nguyên các quyền khác; token đã cấp có thể còn hiệu lực khoảng một giờ. Không dùng tài khoản admin để kiểm tra giới hạn của media.

## Đăng một bài viết

1. Vào **Tin tức / News**, tạo bài. Nhập Document ID không dấu, chữ thường, số và dấu gạch ngang, ví dụ `hanh-trinh-tram-chim`. ID này trở thành URL và không đổi sau khi tạo; mỗi ID phải duy nhất.
2. Giữ trạng thái **Draft** để lưu bài đang soạn. Nhập tiêu đề, mô tả ngắn tiếng Việt, tên tác giả và ảnh bìa. Mô tả ảnh giúp người dùng trình đọc màn hình hiểu nội dung ảnh.
3. Soạn nội dung bằng thanh công cụ: tiêu đề, in đậm/nghiêng, danh sách, trích dẫn và liên kết. Để chèn ảnh, nhập mô tả ảnh rồi chọn file. Ảnh tải lên Cloudinary, tối đa 10 MB mỗi ảnh. Đợi tải xong trước khi lưu; lỗi upload sẽ hiển thị ngay trong form.
4. Chọn **Xem trước** tại trường nội dung để kiểm tra cách trình bày. Nếu cần bản tiếng Anh, điền đủ tiêu đề, mô tả ngắn, nội dung và mô tả ảnh bìa EN. Để trống toàn bộ nếu chưa dịch: trang tiếng Anh sẽ hiển thị bản Việt kèm thông báo.
5. Chọn **Published** và lưu. Mở `/vi/news` hoặc `/en/news` để kiểm tra bài. Mỗi lần mở trang sẽ kiểm tra lại dữ liệu; nếu đang mở trang từ trước, tải lại trình duyệt để xem cập nhật.
6. Sửa một bài đang Published rồi lưu sẽ cập nhật công khai ngay. Chuyển về **Draft** rồi lưu để gỡ bài. Ngày đăng đầu tiên không thay đổi khi sửa hoặc đăng lại.

Không hỗ trợ hẹn giờ, duyệt bài, chuyên mục, tìm kiếm hoặc lịch sử phiên bản trong bản này. Nội dung rich text có định dạng JSON phiên bản 1, giới hạn 200 KB mỗi ngôn ngữ; không chỉnh JSON trực tiếp. Rules kiểm tra quyền và các trường xuất bản cơ bản; CMS và bộ đọc nội dung kiểm tra cấu trúc rich text và URL.

Xóa bài không xóa file ảnh vật lý trên Cloudinary (theo cơ chế lưu trữ hiện tại). Chỉ đăng nội dung thật; không đưa dữ liệu thử nghiệm vào collection production.

## Khi gặp “Missing or insufficient permissions”

- Trang `/vi/news` và `/en/news` không yêu cầu đăng nhập: khách được đọc bài Published. Nếu trang này báo lỗi quyền, kiểm tra rules **đã triển khai trên đúng Firebase project**, không chỉ file local.
- Trong `/cms/admin`, tài khoản có claim `admin: true` hoặc `media: true` được quản lý News. Admin không cần cấp thêm media. Sau khi thay đổi claim, đăng xuất rồi đăng nhập lại.
- Rules News và indexes phải được triển khai; đợi indexes đạt trạng thái **Enabled/READY**. Index đang tạo gây lỗi truy vấn khác với lỗi thiếu quyền.
- Không sửa rules thành cho phép mọi người ghi hoặc đọc toàn bộ News để chữa lỗi: bài nháp phải tiếp tục được bảo vệ.
