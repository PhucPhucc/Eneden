# Kiểm Lâm Mê Kông (`/kiem-lam`)

Game phiêu lưu 2.5D nhìn chéo từ trên. Người chơi điều khiển linh vật hươu Eneden làm kiểm lâm, đi tuần ở Vườn quốc gia Tràm Chim. Mục tiêu là nâng cao nhận thức về động vật hoang dã, đồng thời có vòng "cày" để người chơi quay lại nhiều lần.

## Đang có (M1)

- **Một chuyến tuần tra** kéo dài 7 phút thật, tương ứng từ 05:30 đến 23:00 trong game. Trời sáng dần, chạng vạng rồi tối, ban đêm nhân vật có vùng sáng đèn pin.
- **Bẫy** ẩn trong cỏ năng, lại gần trong bán kính 2,6 ô mới lộ ra; giữ nút hành động để gỡ.
  - Loại bẫy lấy từ `threatCards[].kind` của các loài trong vùng: `hunting` → thòng lọng, `trade` → lồng nhốt, `pollution` → bao thuốc trừ sâu.
  - `other` chỉ thành bẫy lưới khi tên thẻ nói về lưới (`trapThreatCard`).
  - Gỡ xong hiện thẻ kiến thức: tiêu đề, mô tả và `action` của chính thẻ đó, kèm đường dây nóng 1800 1522.
- **Thú mắc bẫy:** người chơi trả lời câu hỏi 3 lựa chọn (đưa về trạm / thả ngay / mang về nuôi), sau đó con vật đi theo người chơi, tối đa 2 con. Nếu đang dắt đủ thì đồng đội mang về giúp. Về tới trạm, người chơi chọn thức ăn đúng (`profile.dietType`), kèm câu `dietVi` thật.
- **Động vật hoang dã:** mỗi loài là một tấm ảnh giấy dựng đứng làm từ `heroImage`.
  - Nếu người chơi chạy gần, con vật bỏ chạy.
  - Đi khẽ (Shift, hoặc đẩy joystick nhẹ) thì con vật đứng yên, và người chơi giữ nút để chụp ảnh.
  - Loài chỉ xuất hiện đúng giờ hoạt động của nó (`profile.activity`): ví dụ mèo cá chỉ ra ban đêm.
- **Sức khoẻ sinh cảnh** của vùng được lưu lâu dài.
  - Cách tăng: gỡ một bẫy +3%, cứu một con +4%, chụp được loài mới +2%.
  - Ngưỡng mở loài theo Sách Đỏ: VU từ 30%, EN từ 60%, CR từ 85% (`STATUS_UNLOCK`).
  - Sức khoẻ không bao giờ giảm khi người chơi vắng mặt.
- **Passport:**
  - Mỗi loài được cứu ghi event `rescue:<slug>` và tem game `game:<slug>:ranger`.
  - Thành tựu `first-rescue` (cứu 1 loài) và `rescue-team` (5 loài khác nhau).

## Chọn loài cho vùng

- `zoneSpecies` lấy mọi loài trong catalog có một địa điểm trong `mekongDistribution` thuộc `regionSlug` của vùng (Tràm Chim là `dong-thap`).
- Loài có tên địa điểm khớp `siteKeywords` là cư dân của vùng và xuất hiện nhiều gấp 3 lần. Khi so tên, ghi chú trong ngoặc như "(Tam Nông)" được bỏ qua.
- Thêm loài trong CMS là loài đó tự vào game, không cần sửa code.

## Code

| Phần                                        | File                                                                                                                 |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Hằng số cân bằng                            | `src/data/ranger.ts`                                                                                                 |
| Bản đồ (chuỗi ký tự, chú giải ở đầu file)   | `src/data/ranger-zones.ts`                                                                                           |
| Ô, va chạm, camera                          | `src/lib/ranger-world.ts`                                                                                            |
| Chọn loài, giờ hoạt động, đặt bẫy, sinh thú | `src/lib/ranger-spawn.ts`                                                                                            |
| Hành vi thú, thú đi theo                    | `src/lib/ranger-ai.ts`                                                                                               |
| Một chuyến tuần tra, tổng kết               | `src/lib/ranger-expedition.ts`                                                                                       |
| Bản lưu lâu dài                             | `src/lib/ranger-progress.ts` + `src/store/rangerStore.ts` (localStorage `eneden-ranger-store`)                       |
| Bàn phím                                    | `src/lib/ranger-input.ts`                                                                                            |
| Vẽ canvas                                   | `src/components/features/ranger/ranger-renderer.ts`, `ranger-sprites.ts`                                             |
| Giao diện                                   | `RangerGame.tsx` (sảnh, tổng kết), `RangerPlayfield.tsx` (vòng lặp, HUD), `EncounterDialog.tsx`, `TouchControls.tsx` |

**Route:** `src/app/[locale]/(game)/kiem-lam`. Nhóm `(game)` có Passport và thông báo mở tem nhưng không có chat widget, vì bong bóng chat sẽ che nút điều khiển trên điện thoại.

**Quy ước:**

- Mọi thứ ngẫu nhiên đều chạy từ seed lưu trong bản lưu, nên cùng seed thì cùng một ngày tuần tra.
- Logic thuần nằm trong `src/lib/ranger-*.ts` và có test.
- Canvas không vẽ chữ: mọi chữ nằm ở lớp DOM và đi qua `next-intl` (namespace `ranger`).

**Sửa bản đồ:**

- Giữ mọi hàng cùng độ dài và viền ngoài là `T` hoặc `~`.
- Mọi ô đi được phải tới được từ `P`. Test `ranger-world.test.ts` kiểm tra điều này.

## Tiếp theo

M2 cũ (gacha bẫy ảnh, cấp bậc, trang bị) đã bị thay thế. Ngày 2026-10-24, game được thiết kế lại thành một game cốt truyện trọn vẹn, chơi lại được: **"Sổ Tay Của Ngoại"**. Xem `docs/game-design-so-tay-cua-ngoai.md`.

- Engine của M1 vẫn dùng tiếp: canvas, camera, va chạm, ngày–đêm, input, chọn loài theo giờ hoạt động, hành vi thú, bản lưu, event Passport.
- Các phần sẽ đổi: nền vẽ từng ô thành tấm nền vẽ sẵn, ảnh giấy dựng đứng thành sprite AI (giữ ảnh giấy làm dự phòng), và con số "% sinh cảnh" thành thay đổi nhìn thấy được trên bản đồ.
