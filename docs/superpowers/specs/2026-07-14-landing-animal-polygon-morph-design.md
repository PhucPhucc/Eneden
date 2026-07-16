# Landing Scroll Storytelling Animal Morph

## Mục tiêu

Thay visual trừu tượng ở trung tâm phần scroll storytelling trên landing page bằng hiệu ứng chuyển hình low-poly giữa bốn loài bản địa, gần với trải nghiệm của Species in Pieces. Hiệu ứng phải bám hai chiều theo vị trí cuộn, nhẹ trên mobile và không thay đổi các section hoặc route khác.

## Phạm vi

- Áp dụng duy nhất trong `ScrollStory` trên landing page.
- Giữ nguyên bốn chapter và nội dung song ngữ hiện có.
- Ánh xạ chapter theo thứ tự:
  1. Sếu đầu đỏ
  2. Giang sen
  3. Cò Ốc
  4. Bồ nông chân xám
- Không thêm dependency.
- Không đọc Firestore hoặc phụ thuộc ảnh hero trong animation.
- Không thay đổi trang chi tiết loài, bản đồ, museum section hoặc các tính năng gamification.

## Trải nghiệm chuyển động

Mỗi chapter có một silhouette low-poly riêng. Phần lớn khoảng cuộn của chapter giữ silhouette ổn định để người xem nhận diện loài; khoảng 35-40% cuối chapter morph sang loài tiếp theo. Cuộn ngược đảo ngược chính xác tiến trình morph.

Trong mỗi lần chuyển, các mảnh tam giác:

- nội suy ba đỉnh sang vị trí mới;
- đổi màu theo bảng màu của loài đích;
- thay đổi độ trong suốt;
- xoay hoặc lệch nhẹ quanh tâm mảnh;
- cho phép một số mảnh trang trí tách khỏi silhouette rồi hội tụ lại.

Tên phổ thông và tên khoa học hiển thị bằng HTML dưới silhouette, đổi theo chapter và lấy từ `next-intl`. Visual SVG chỉ mang tính trang trí và không được screen reader đọc lại.

## Bố cục

Trên desktop, silhouette nằm giữa viewport với kích thước responsive khoảng 460-540px. Nội dung chapter tiếp tục luân phiên hai phía như hiện tại. Vòng tròn, đường fracture và các mốc chapter hiện có được giữ ở độ mờ thấp làm lớp định hướng phía sau.

Trên mobile, bố cục chuyển thành hai vùng ổn định: silhouette ở nửa trên và nội dung ở nửa dưới. Các vị trí trái/phải của desktop không được dùng ở breakpoint nhỏ để tránh chồng lấn. SVG dùng `viewBox` cố định nên không làm thay đổi layout khi polygon biến đổi.

## Kiến trúc component

### `animal-morph-data.ts`

Chứa dữ liệu thiết kế cố định cho bốn frame. Mỗi frame có cùng tập 40 piece ID. Mỗi piece gồm ba đỉnh, màu, opacity và metadata phân loại `core` hoặc `detail`.

Hai mươi tám mảnh `core` tạo silhouette hoàn chỉnh ở mọi kích thước. Mười hai mảnh `detail` là lớp cạnh, lông hoặc shard trang trí; chúng được ẩn trên mobile để giảm mật độ mà không tạo lỗ trong hình chính.

Dữ liệu loài chứa khóa i18n cho tên phổ thông, tên khoa học và chapter tương ứng. Không nhân bản nội dung hiển thị trực tiếp trong component.

### `animal-morph-progress.ts`

Chứa hàm thuần ánh xạ `scrollYProgress` sang:

- chapter hiện tại;
- frame nguồn và frame đích;
- tỷ lệ morph cục bộ từ 0 đến 1;
- trạng thái hold hay transition.

Logic này tách khỏi React để kiểm thử các biên chapter, chiều cuộn và khoảng hold.

### `AnimalMorphVisual`

Nhận `scrollYProgress` từ `ScrollStory`. Component render một SVG và 40 polygon con có ID ổn định. Mỗi polygon nội suy `points`, `fill`, `opacity` và transform bằng Motion values; không dùng timer hoặc listener cuộn thủ công.

Các polygon detail dùng responsive utility để chỉ hiển thị từ breakpoint phù hợp. Dynamic SVG attributes được truyền qua Motion; không thêm CSS module, stylesheet hoặc dependency.

### `ScrollStory`

Tiếp tục sở hữu section sticky, `useScroll`, chapter text, progress indicator và các lớp nền. Component truyền Motion value hiện có vào `AnimalMorphVisual` và thay visual tròn trung tâm bằng composition mới. `activeIndex` tiếp tục điều khiển nội dung text, trong khi SVG dùng tiến độ liên tục để morph.

## Dữ liệu hình học

Tất cả frame dùng chung hệ tọa độ SVG và cùng thứ tự piece ID. Mỗi tam giác luôn có đúng ba điểm. Các mảnh tương ứng không cần mô tả cùng bộ phận giải phẫu, nhưng quỹ đạo phải được sắp thủ công để tránh giao cắt hỗn loạn và tạo cảm giác hình cũ tan ra rồi hình mới hội tụ.

Bảng màu lấy cảm hứng từ màu thật của từng loài nhưng giảm bão hòa để hòa với nền tối Eneden. Chapter về bảo vệ có thể dùng một số mảnh màu cảnh báo; không phủ toàn silhouette bằng màu đỏ.

## Responsive và reduced motion

- Desktop và tablet render đủ 40 mảnh.
- Mobile render 28 mảnh core và giữ silhouette hoàn chỉnh.
- `prefers-reduced-motion` tắt nội suy quỹ đạo liên tục. Visual dùng fade ngắn giữa các silhouette tại biên chapter.
- Không chạy animation ngoài viewport ngoài tiến độ do Motion quản lý.
- SVG không tải ảnh, model 3D hoặc network resource.

## Khả năng tiếp cận

- SVG có `aria-hidden="true"` và không nhận focus.
- Tên loài hiển thị bằng text HTML có ngữ nghĩa và lấy từ i18n.
- Màu không phải tín hiệu duy nhất: silhouette và nhãn loài cùng thay đổi.
- Reduced-motion fallback vẫn thể hiện đầy đủ bốn loài.

## Xử lý lỗi và tính toàn vẹn

Dữ liệu polygon là asset compile-time. Hàm kiểm tra dữ liệu xác nhận:

- đủ bốn frame;
- mỗi frame có đúng 40 piece ID duy nhất;
- tập ID giống nhau giữa các frame;
- mỗi polygon có đúng ba điểm hữu hạn;
- opacity nằm trong khoảng 0-1;
- mọi khóa i18n bắt buộc đều tồn tại.

Sai dữ liệu phải bị test hoặc typecheck phát hiện trước build. Component không cần loading state hoặc runtime network fallback.

## Kiểm thử và xác minh

### Unit test

- ánh xạ đầu và cuối section;
- biên của cả bốn chapter;
- khoảng hold và transition;
- tỷ lệ morph luôn được clamp trong 0-1;
- cuộn ngược trả về cùng trạng thái hình học tương ứng;
- kiểm tra số lượng, ID và cấu trúc polygon của mọi frame.

### Kiểm tra kỹ thuật

- chạy test mục tiêu cho progress và dữ liệu morph;
- chạy `npm run typecheck`;
- chạy lint cho các file thay đổi;
- chạy `npm run build`.

### Kiểm tra trực quan

- desktop: nội dung hai phía không đè silhouette;
- mobile: silhouette ở nửa trên, text ở nửa dưới, không tràn viewport;
- cuộn xuôi và ngược qua cả bốn chapter;
- reduced-motion dùng fade và không còn chuyển động quỹ đạo;
- SVG không blank và đủ nhận diện cả bốn loài.

## Tiêu chí hoàn thành

- Bốn chapter hiển thị đúng bốn loài theo thứ tự đã duyệt.
- Morph low-poly phản hồi trực tiếp và hai chiều theo cuộn.
- Mỗi loài giữ hình đủ lâu để nhận diện trước khi chuyển.
- Không có overlap text/visual trên desktop và mobile.
- Reduced-motion hoạt động.
- Không thêm dependency, network request hoặc thay đổi ngoài `ScrollStory` và các file morph/i18n/test liên quan.
- Test mục tiêu, typecheck, lint và build đều qua; kiểm tra trực quan không phát hiện lỗi bố cục hoặc SVG blank.
