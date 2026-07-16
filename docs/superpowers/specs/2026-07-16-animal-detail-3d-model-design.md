# Thiết kế mô hình 3D trên trang chi tiết loài

## Mục tiêu

Hiển thị mô hình 3D tương tác trực tiếp trên trang chi tiết của Cò Ốc và Sếu Đầu Đỏ. Người dùng có thể kéo để xoay mô hình và phóng to hoặc thu nhỏ để quan sát từ nhiều góc. Các loài không có mô hình tiếp tục dùng bố cục hiện tại và không xuất hiện vùng trống.

## Phạm vi

- Cò Ốc (`co-oc`) dùng `/model3d/cooc.glb`.
- Sếu Đầu Đỏ (`seu-dau-do`) dùng `/model3d/saudaudo.glb`.
- Hai tệp GLB được phục vụ từ `public/model3d/` để Next.js cung cấp dưới dạng tài nguyên tĩnh.
- Không thay đổi Firestore, CMS hoặc quy trình upload Cloudinary trong phạm vi này.

## Trải nghiệm người dùng

Một section 3D riêng được đặt sau phần mô tả và trước phần sự thật trên `AnimalStaticDetail`. Section luôn nằm trong luồng nội dung của trang, không dùng modal và không thay thế ảnh hero.

Viewer đáp ứng các hành vi sau:

- Kéo bằng chuột hoặc ngón tay để xoay.
- Cuộn hoặc chụm hai ngón để phóng to và thu nhỏ.
- Tự xoay nhẹ trước khi người dùng tương tác.
- Hiển thị chỉ dẫn tương tác ngắn bằng tiếng Việt hoặc tiếng Anh.
- Responsive trên mobile và desktop, không dùng inline style hoặc CSS module.
- Lazy-load thư viện và tệp mô hình để hạn chế ảnh hưởng tới lần tải đầu của trang.

## Kiến trúc và luồng dữ liệu

`Animal.model3dUrl` tiếp tục là nguồn dữ liệu duy nhất để quyết định một loài có viewer hay không. Dữ liệu seed gán đường dẫn local cho đúng hai slug. Luồng hiển thị là:

1. `useAnimalBySlug` trả về `Animal` với `model3dUrl` nếu loài có model.
2. `AnimalStaticDetail` kiểm tra `animal.model3dUrl`.
3. Nếu có URL, `AnimalStaticDetail` render section 3D và truyền URL cùng tên loài vào `ModelViewer3D`.
4. Nếu không có URL, section không được render.

`ModelViewer3D` chịu trách nhiệm duy nhất về tải custom element `model-viewer`, trạng thái tải, điều khiển camera và giao diện lỗi. `AnimalStaticDetail` chỉ quyết định vị trí và điều kiện hiển thị.

## Xử lý tải và lỗi

- Trong lúc thư viện hoặc model đang tải, hiển thị skeleton có thông báo đã được dịch.
- Nếu tệp GLB không tải được, thay viewer bằng thông báo lỗi song ngữ; phần còn lại của trang vẫn hoạt động.
- Viewer có văn bản thay thế dựa trên tên loài.
- Không tải viewer hoặc GLB trên trang của loài không có `model3dUrl`.

## Kiểm thử và xác minh

- Kiểm thử wiring xác nhận `AnimalStaticDetail` chỉ render section khi có `model3dUrl` và truyền đúng props vào `ModelViewer3D`.
- Kiểm thử dữ liệu xác nhận `co-oc` và `seu-dau-do` trỏ đúng đường dẫn GLB.
- Kiểm thử component xác nhận các điều khiển camera, lazy loading và trạng thái lỗi được cấu hình.
- Chạy test mục tiêu trước, sau đó chạy toàn bộ test, typecheck, lint và production build.
- Kiểm tra trực quan ở viewport mobile và desktop nếu môi trường chạy trang khả dụng.

## Tiêu chí hoàn thành

- Trang detail của Cò Ốc và Sếu Đầu Đỏ hiển thị model đúng loài.
- Người dùng kéo, xoay và zoom được trên thiết bị chuột lẫn cảm ứng.
- Các loài khác không có section 3D rỗng.
- Không có lỗi TypeScript, lint, test hoặc build liên quan tới thay đổi.
