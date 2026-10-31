# Design system "Sổ tay thực địa"

Ngôn ngữ thiết kế của trang chi tiết loài, đóng gói để dùng lại ở các trang khác. Ý tưởng: mỗi trang là một trang sổ tay của nhà thám hiểm, gồm giấy kraft, băng dính washi, mực nâu và con dấu đỏ. Mọi thứ trông như được dán, đóng dấu hoặc viết tay lên giấy.

- Code: `src/components/ui/journal/` (import từ `@/components/ui/journal`).
- Token màu: `src/app/globals.css`, khối "Explorer journal tokens".
- Trang đang dùng (trong `src/components/features/`):
  - `details/`: trang loài và màn hình game
  - `games/`: quiz và ghép cặp; ba game nhập vai giữ hình vẽ riêng
  - `passport/`
  - `news/`
  - `park/ParkDetailView.tsx` và bản đồ trong trang khu bảo tồn
  - `about/`
  - `gamification/UnlockFeedback.tsx` (thông báo mở tem)
  - `share/ShareDialog.tsx`
  - `library/`: thư viện tất cả loài (`/animal`), mở từ nút ở chương 4 trang chủ
  - `landing/notebook/`: trang sổ tay khép lại câu chuyện trang chủ (ba lời hứa, Passport, lối vào các trang khác)
  - `shop/`: cửa hàng (`/shop`, `/shop/[slug]`) và drawer giỏ hàng (`Sheet` + `JOURNAL_OVERLAY`)
  - `bus-trip/`: trò chơi sự kiện "Chuyến xe Eneden" và màn hình TV; cảnh minh hoạ (trời, đường, xe, màu từng tuyến) và khung game chặng 3 giữ hình vẽ riêng
- Trang chủ (`landing/`) giữ cảnh 3D tối, nhưng mượn các mảnh sổ tay để nối với phần còn lại: con dấu Sách Đỏ trên thẻ loài và số liệu, ghi chú dán băng keo dẫn sang bản đồ, chip loài bị ảnh hưởng ở chương mối đe doạ. Cuối trang, tờ giấy kraft trượt lên che cảnh như cuốn sổ được mở ra (xem "Vùng sáng trong trang tối").
- Bản đồ ĐBSCL (`map/`) vẫn giữ phong cách riêng.
- Bản tham chiếu trực quan (token, preview từng component, brand book): https://claude.ai/artifact/RwwEXBTMovSme3UzFpQp4Q. Link đang ở chế độ riêng tư; muốn người khác xem thì chia sẻ từ menu Share của trang.

## Token

| Token                                 | Utility Tailwind                                  | Dùng cho                                    |
| ------------------------------------- | ------------------------------------------------- | ------------------------------------------- |
| `--paper`                             | `bg-paper`                                        | Nền trang (kraft nhạt)                      |
| `--paper-card`                        | `bg-paper-card`                                   | Mặt thẻ, ảnh polaroid, nút phụ              |
| `--paper-edge`                        | `border-paper-edge`                               | Viền nét đứt, đường kẻ, ô chưa hoàn thành   |
| `--ink`                               | `text-ink`, `border-ink`                          | Chữ, viền thẻ, bóng cứng                    |
| `--tape`                              | `bg-tape`                                         | Băng dính, giấy note vàng                   |
| `--stamp`                             | `text-stamp`, `border-stamp`                      | Con dấu, nhãn chương, điểm nhấn đỏ          |
| `--gradient-kraft`                    | `bg-(image:--gradient-kraft) bg-size-[18px_18px]` | Chấm giấy kraft (đã có trong `JournalPage`) |
| `--gradient-notebook`                 | dùng qua `NotebookPage`                           | Dòng kẻ vở 32px                             |
| `--shadow-photo`, `--shadow-photo-lg` | dùng qua `polaroid()`                             | Bóng mềm của ảnh                            |

Màu thương hiệu dùng chung với phần còn lại của site: `primary` (xanh rừng) cho hành động chính và trạng thái đúng, `accent` (vàng hổ phách) cho sticker và điểm nhấn, `--badge-*` cho mức độ Sách Đỏ.

Phông chữ:

| Vai trò              | Class          | Phông            |
| -------------------- | -------------- | ---------------- |
| Tiêu đề              | `font-display` | EB Garamond, đậm |
| Chữ "viết tay", nhãn | `font-cute`    | Baloo 2          |
| Nội dung             | mặc định       | Be Vietnam Pro   |

**Bóng mực** (`INK_SHADOW`) là bóng cứng lệch xuống phải, không mờ. Vật càng to bóng càng dài: `xs` 2px cho tab và chấm tròn, `sm` 3px cho nút và ô nhỏ, `md` 4px cho thẻ, `lg` 6px cho panel lớn và dialog. Ảnh dùng bóng mềm (`polaroid()`), không dùng bóng mực.

## Component

| Component                                                      | Khi nào dùng                                                                                                                                                                                                                                                   |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JournalPage`                                                  | Bọc ngoài cùng một trang theo phong cách sổ tay. Đã có nền kraft và `MotionConfig reducedMotion="user"`. `textured={false}` cho màn hình loading/lỗi.                                                                                                          |
| `JournalSection`                                               | Mỗi chương/khối lớn: khoảng cách dọc, cột `max-w-5xl` (hoặc `width="wide"` → `max-w-6xl`), hiệu ứng hiện lên khi cuộn.                                                                                                                                         |
| `ChapterHeading`                                               | Đầu chương: sticker icon nghiêng, nhãn đỏ (`eyebrow`), tiêu đề Garamond, gợi ý, và `aside` bên phải.                                                                                                                                                           |
| `PaperCard` / `paperCard()`                                    | Thẻ giấy. `variant="solid"` (viền mực + bóng) là mặc định; `variant="dashed"` cho khối phụ, ô trống, vùng chứa. `shadow` và `radius` theo kích thước.                                                                                                          |
| `NotebookPage` + `NOTEBOOK_TEXT`                               | Khối đọc dài có dòng kẻ và lề đỏ. Đoạn văn bên trong phải dùng `NOTEBOOK_TEXT` để chữ nằm đúng dòng kẻ.                                                                                                                                                        |
| `STICKY_NOTE`                                                  | Giấy note vàng cho ghi chú bên lề.                                                                                                                                                                                                                             |
| `StickerButton` / `stickerButton()`                            | Mọi nút và link dạng nút. `tone`: `primary` (một hành động chính mỗi khu vực), `accent`, `paper` (mặc định). `raised={false}` cho nút phụ nằm trong thẻ. `shape="block"` cho danh sách hành động full-width. Dùng `asChild` hoặc `stickerButton()` cho `Link`. |
| `StickerIconButton` / `stickerIconButton()`                    | Nút tròn chỉ có icon; luôn có `aria-label`. `raised={false}` cho nút đóng (xoay khi hover).                                                                                                                                                                    |
| `IconBadge`                                                    | Icon trên ô vuông bo hoặc hình tròn. `tilt` + `shadow="sm"` cho sticker đầu chương; `tone="danger"` cho mối đe doạ.                                                                                                                                            |
| `Eyebrow`                                                      | Nhãn nhỏ viết hoa phía trên tiêu đề. Đỏ con dấu là mặc định; `primary` trên hero.                                                                                                                                                                              |
| `JournalHeading`                                               | Tiêu đề Garamond. `level` quyết định thẻ h1–h4, `size` quyết định kích thước: `hero`, `chapter`, `section`, `card`, `small`.                                                                                                                                   |
| `Handwritten`                                                  | Chữ Baloo cho tagline, chú thích, lời nhắn.                                                                                                                                                                                                                    |
| `Tape`, `TapeCorners`                                          | Băng dính dán lên góc thẻ/ảnh. Cha phải là `relative`. `TapeCorners` là cặp băng dính hai góc trên.                                                                                                                                                            |
| `RubberStamp` / `rubberStamp()`                                | Con dấu tròn viền đôi cho phần thưởng (`sm`, `lg`) và dấu bưu điện (`postmark` + `tone="faded"`).                                                                                                                                                              |
| `InkStamp` + `RED_LIST_STAMP_TONE`                             | Con dấu chữ nhật viền đôi, ví dụ mức Sách Đỏ.                                                                                                                                                                                                                  |
| `Chip` / `chip()`                                              | Tag dạng viên thuốc. `dashed` cho thông tin, `toggle` (+ `selected`) cho bộ lọc, `solid` cho số đếm.                                                                                                                                                           |
| `Polaroid` / `polaroid()` + `POLAROID_WINDOW`                  | Ảnh viền trắng có chú thích. `md` cho ảnh lớn, `sm` cho lưới ảnh và thẻ chia sẻ. Băng dính truyền qua `pins`, vì `children` bị cắt theo khung ảnh.                                                                                                             |
| `statTile(index)`                                              | Ô thông số nhỏ viền mực, màu nền xoay vòng theo `index` (hồ sơ loài, thông số Passport). Ghép với `tiltAt(index)`.                                                                                                                                             |
| `journalTab(active)`                                           | Tab sổ tay: tab đang mở là sticker xanh nghiêng. Dùng cho link chương (`aria-current`) hoặc `Tabs.Trigger` của Radix.                                                                                                                                          |
| `ProgressBar`                                                  | Ống tiến độ viền mực, tô xanh. Cho `label` nếu không có chữ hiển thị số liệu.                                                                                                                                                                                  |
| `StampCheckbox`                                                | Ô đánh dấu chỉ đọc, dấu tick "đóng" xuống khi hoàn thành.                                                                                                                                                                                                      |
| `ShareCardFrame`                                               | Khung giấy kraft cho ảnh chia sẻ (Passport, huy hiệu, loài), có nhãn thương hiệu. `aspect`: `story` (9:16) hoặc `portrait` (4:5).                                                                                                                              |
| `rail(columns)` + `RAIL_ITEM`, `RailHint`                      | Lưới thẻ trên điện thoại thành dải vuốt ngang có snap (một thẻ mỗi lần); từ `md` là lưới với các cột truyền vào (`md:grid-cols-2 lg:grid-cols-3`). `RailHint` là dòng "Vuốt ngang để xem tiếp", chỉ hiện dưới `md`.                                            |
| `Fold`                                                         | Thu gọn nội dung tham khảo chỉ trên điện thoại (thẻ cẩm nang, câu chuyện dài, nguồn, mô hình 3D); từ `md` luôn mở và không có nút. Nội dung vẫn ở trong DOM, chỉ ẩn bằng CSS. `peek` để lộ phần đầu rồi mờ dần ("Đọc tiếp").                                   |
| `answerOption({ state })` + `ANSWER_LETTER`, `answerLetter(i)` | Hàng đáp án trắc nghiệm. `state`: `idle`, `correct`, `wrong`, `dimmed` (các đáp án còn lại sau khi lộ kết quả).                                                                                                                                                |

Recipe viết thường (`stickerButton()`, `paperCard()`, `chip()`…) trả về chuỗi class. Dùng chúng khi phần tử là `motion.*`, `Link` hay component của thư viện khác.

## Chuyển động

Định nghĩa trong `motion.ts`:

- `fadeInUp`: khối hiện lên 24px khi vào khung nhìn.
- `revealUp({ index })`: phần tử trong lưới, trễ 60ms theo thứ tự.
- `stampSlam(rotate)` và `STAMP_SPRING`: con dấu nện xuống rồi nằm nghiêng.

Quy tắc:

- Mỗi màn hình chỉ một khoảnh khắc "đóng dấu".
- Nút chỉ nhấc lên 2px khi hover và ấn phẳng khi click.
- `JournalPage` đã tôn trọng `prefers-reduced-motion`. Animation CSS lặp lại (`animate-wiggle`, `animate-bounce`) phải kèm `motion-reduce:animate-none`.

**Độ nghiêng.** Phần tử lặp lại dùng `tiltAt(index)`:

- `TILTS.gentle` (tối đa 2°) cho thẻ.
- `TILTS.scattered` (tối đa 3°) cho ảnh.

Không nghiêng phần tử chứa đoạn văn dài hoặc form.

## Quy tắc bố cục

- Nền trang là `bg-paper` có chấm kraft. Thẻ là `bg-paper-card`. Không đặt thẻ đặc lên thẻ đặc; khối lồng bên trong dùng `variant="dashed"`.
- Mỗi khu vực có tối đa một nút `primary`. Hành động phụ dùng `paper`, hành động "vui" (nghe, chơi lại) dùng `accent`.
- Đường phân cách là nét đứt: `border-b-2` + `DASHED_RULE`.
- Lớp phủ dialog và lightbox dùng `JOURNAL_OVERLAY`.
- Chữ phụ dùng `text-ink/70` (5.0:1 trên `paper`). `text-ink/60` chỉ đạt 3.75:1, nên chỉ dùng cho chữ từ 24px hoặc nhãn không quan trọng. Không dùng xám trung tính.
- Toàn bộ chữ đi qua `next-intl`, như phần còn lại của dự án.
- Thu gọn cho điện thoại bằng CSS breakpoint (`Fold`, `rail()`), không dùng `useMediaQuery`: bản render trên server đã đúng cho cả hai cỡ màn hình, không nhảy bố cục khi hydrate.

## Áp dụng cho trang khác

1. Bọc trang bằng `JournalPage`, chia nội dung bằng `JournalSection` + `ChapterHeading`. Trang có Nav và Footer của site thì dùng `JournalSiteShell` (`src/components/features/landing/journal-site-shell.tsx`): Nav ở dạng giấy (`<Nav tone="paper" />`: giấy trắng ngà, viền mực, logo cho nền sáng), phần giữa và footer là giấy kraft. Cả site chỉ có một footer, `JournalFooter`, lấy dữ liệu từ `useFooterContent()` (`footer-content.tsx`). Footer có tấm bưu thiếp chụp cảnh 3D dẫn về trang chủ; trang chủ tắt nó bằng `postcard={false}`.
2. Thay thẻ bằng `PaperCard`, nút bằng `StickerButton`, tag bằng `Chip`, ảnh bằng `Polaroid`.
3. Bỏ class màu shadcn (`bg-card`, `text-muted-foreground`, `bg-background`) trong vùng đã chuyển sang `ink`/`paper`.
4. Không viết lại class bóng mực hay bóng ảnh bằng tay. `tests/components/ui/journal/journal.test.tsx` quét các thư mục trong `JOURNAL_FEATURES` (`details`, `share`, `passport`, `news`, `gamification`, `about`, `chat`, `landing/notebook`, `bus-trip`, `library`, `shop`, `so-tay`). Test sẽ báo lỗi nếu gặp bóng viết tay, hoặc gặp token nền shadcn (`bg-card`, `text-muted-foreground`, …). Khi chuyển thêm trang, thêm thư mục đó vào `JOURNAL_FEATURES`.
5. Trạng thái tải, lỗi và rỗng dùng `<CatalogFeedback variant="journal" />`. Biến thể mặc định giữ giao diện cũ cho trang chủ và bản đồ.

**Vùng sáng trong trang tối.** Trang chủ bọc mọi thứ trong `.dark`, nên token giấy mặc định là bản tối. Thêm class `light` vào một phần tử để mở lại theme sáng cho cả cây con của nó: các khối token trong `globals.css` áp dụng cho `:root, .light`, và biến thể `dark:` của Tailwind dừng ở ranh giới `.light`. Đang dùng cho trang sổ tay và footer cuối trang chủ (`<JournalPage className="light">`), con dấu Sách Đỏ trên thẻ loài, ghi chú dẫn sang bản đồ, và Nav khi đổi sang dạng giấy. Nav trang chủ nhận `paperFrom="notebook"`: khi trang sổ tay trượt tới dưới Nav, Nav tự đổi từ kính sang giấy.

**Chế độ tối.** Token đã có giá trị cho `.dark`, nhưng hiện chưa trang sổ tay nào bật chế độ tối. Nếu bật, cần kiểm tra lại `JOURNAL_OVERLAY` (vì `ink` sẽ thành màu sáng) và bóng mực.
