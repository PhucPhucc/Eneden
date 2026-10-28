# Chuyến xe Eneden — kế hoạch trò chơi sự kiện và trên web

Trạng thái: đã chốt hai luồng chơi, phạm vi bản demo và cách lưu dữ liệu (mục 4a). Đã code xong cả bốn chặng, API, màn hình TV, CMS và script, đang đọc dữ liệu thật từ Firestore (`busTrip/1`, bốn loài); việc còn lại ở mục 7. Các mục ghi "đề xuất" chưa được chốt. Tóm tắt từ buổi thảo luận ngày 2026-10-06/07, cập nhật 2026-10-19.

**Hạn chót: sự kiện diễn ra ngày 27/10/2026, mọi thứ phải chạy ổn trước ngày đó.** Lịch làm việc ở mục 7.

Tài liệu liên quan nhưng là trò chơi khác: `docs/nfc-council-game.md` (Hội đồng bảo tồn NFC, bốn người chơi cùng bàn).

## 1. Luồng chính: sự kiện ngoài đời (đã chốt)

> **Đã bỏ trên nhánh `new-event` (2026-10-23):** trò chơi chỉ chơi online, gồm bốn chặng trên web.
>
> - Không còn nút "Đã hoàn thành chuyến đi thực tế".
> - `/api/bus-trip` chỉ nhận `via: "game"`.
> - Vé "field" lưu trên máy sẽ bị bốc lại.
> - TV vẫn đọc được các vé "field" cũ.
>
> Các ghi chú về luồng giấy bên dưới chỉ còn để tham khảo.

Sự kiện ngoài trời, có người hướng dẫn túc trực ở từng bàn. Người chơi là người lớn, không có trẻ em. Điện thoại **chỉ dùng ở chặng 1** và lúc kết thúc.

1. Quét QR vào web, nhận ngẫu nhiên một con vật rồi **trò chuyện với nó** (con vật xưng "tôi", trả lời các câu hỏi về tên, nơi sống, thức ăn, vì sao nguy cấp…) để nắm thông tin. Sau đó người chơi được yêu cầu tắt điện thoại.
2. Qua bàn 2: chọn xe buýt về đúng nơi sống của con vật (dán sticker lên hình xe buýt).
3. Qua bàn 3: chọn thức ăn đi kèm (sticker thức ăn).
4. Qua bàn 4: ký tên vào thẻ cam kết bảo vệ môi trường và dán lên dashboard giấy. Sau đó bật lại điện thoại, bấm **"Đã hoàn thành chuyến đi thực tế"** để nhận giấy chứng nhận và hiện sticker lên TV.

Bàn giấy phải chơi được trọn vẹn mà không cần điện thoại.

## 2. Luồng phụ: trò chơi trên web (sẽ build)

1. **Tên, vé xe và đi tìm (nhánh `new-event`, 2026-10-22, đang đánh giá; thay cho bước trò chuyện bên dưới):**
   - Vào trang, người chơi nhập tên (`progress.playerName`). Tên in trên vé và ký dưới lời hứa ở chặng 4, nên chặng 4 bỏ ô ký tên.
   - Người chơi bốc vé như cũ. Vé hiện to rồi thu gọn, kèm màn nhiệm vụ: con vật đã đi lạc trên bản đồ. Bấm "Mở bản đồ" để sang `/map`.
   - Trên `/map` có băng rôn nhiệm vụ (`BusTripMapHunt`). Người chơi mở từng dấu "?" để tìm.
     - Dấu "?" lấy từ catalog Firestore. Màn nhiệm vụ tải sẵn dữ liệu này (`usePrefetchMapRegions`) để sang bản đồ là có ngay; trên điện thoại bảng khám phá của bản đồ bị ẩn, nên băng rôn tự báo "đang tìm các dấu ?", báo lỗi và có nút "Thử lại". Trong lúc làm nhiệm vụ, bong bóng chào của chatbot không hiện.
     - Mỗi dấu sai cộng `progress.misses`.
     - Sai 3 lần (`HUNT_HINT_AFTER`) thì dấu đúng nhấp nháy, kèm nút "Chỉ chỗ" bay tới tỉnh có con vật.
     - Mở đúng thì ghi `progress.found`. Hộp thoại chỉ có một nút "Đưa {tên} về nhà" dẫn sang trang con vật, không có "Để sau".
   - Ở `/animal/[slug]`, người chơi đọc tới cuối trang (`BusTripLostAnimal`). Popup hiện ra: con vật đang lạc, đưa nó về nhé?
     - Đồng ý thì ghi `progress.rescued` và quay về trang chuyen-xe. Ở đó vé được chuyển sang `stop`, phân cảnh trạm xe chạy, rồi tới chặng 2.
     - Vào thẳng trang con vật mà chưa tìm thấy thì cuối trang chỉ nhắc quay lại bản đồ.
   - Map và trang con vật tìm vé qua khoá `eneden.busTrip.active` (mã sự kiện). Stage vẫn là `ticket` suốt chặng 1, không thêm stage mới.
   - Trang sự kiện (`(event)/layout.tsx`) tắt thẻ thành tựu. Nếu không tắt, các thẻ mở khoá khi đọc trang con vật sẽ che bảng tuyến ở chặng 2. Thẻ chưa xem vẫn nằm trong hàng đợi và hiện ở trang map hoặc trang con vật sau đó.
   - Chặng 2 thay nút "Xem lại cuộc trò chuyện" bằng "Xem lại trang {tên}". Code chat (`AnimalChat`) và dữ liệu chat trong CMS vẫn giữ để so sánh.
   - Ảnh tròn của con vật trong sự kiện dùng `sprites.avatar` nếu loài có ô này trong CMS, nếu không thì dùng ảnh cũ. Các chỗ dùng: vé, màn nhiệm vụ, băng rôn và hộp thoại trên bản đồ, popup lạc, trạm xe, chặng 3, vườn an toàn, TV.

   **Bản trước: vé xe và trò chuyện (đã chốt 2026-10-08):** quét QR vào web, vé xe hiện to giữa màn hình rồi thu gọn lên đầu trang, sau đó mở khung chat kiểu Messenger. Con vật chào, người chơi chạm các câu hỏi gợi ý, con vật "đang soạn tin…" rồi trả lời. Câu trả lời soạn sẵn trong CMS, không gọi AI lúc chơi. Hỏi hết các câu thì con vật nói lời kết và hiện **hai nút**:
   - **"Ra trạm xe buýt"**: chơi tiếp trên web (chặng 2).
   - **"Đã hoàn thành chuyến đi thực tế"**: dành cho người vừa đi xong luồng chính, nhảy thẳng sang chặng 4.

2. **Trạm xe buýt:** phân cảnh khoảng 6 giây (`StationCutscene`, có nút "Bỏ qua", không chạy khi giảm chuyển động hoặc khi tải lại trang): con vật đi dọc sân ga Bến xe Eneden (để lại dấu chân mực), dừng dưới mái ngói cong kiểu đình và đọc bảng giờ lật (split-flap; số, màu và tên tỉnh giống bảng ở chặng 2; các dòng lật lên lần lượt, mũi tên vàng chỉ từng tuyến, con vật nghĩ "Tuyến nào sẽ đưa tôi về nhà nhỉ?"). Trong lúc đó xe Eneden chạy vào bến và bấm còi, rồi khung hình phóng to vào bảng để sang chặng 2. Ở chặng 2 con vật đứng ở trạm, bên cạnh có **bảng tra cứu số xe và tuyến đường**. Người chơi chọn tuyến.
   - Đúng: hiệu ứng xe buýt chạy trên đường, sang chặng 3.
   - Sai: hiệu ứng xe buýt chạy sai đường, quay lại trạm. **Chọn lại không giới hạn.**
3. **Trên đường:** xe buýt chạy, người chơi điều khiển sang trái/phải để nhặt thức ăn của con vật, né chướng ngại vật (xe khác, ổ gà…). Khoảng 30 giây thì kết thúc. **Có độ khó thật. Chỉ tính điểm, không có mạng hay thua giữa chừng.** Thức ăn đúng cộng điểm; rác hoặc thức ăn sai trừ điểm.
4. **Về đích:** xe tới **vườn an toàn**, hiện giấy chứng nhận có mộc đã hoàn thành.

## 3. Phạm vi bản demo (đã chốt)

- **Chỉ một loài: Rái cá lông mũi** (`animals/rai-ca-long-mui`). Khi luồng chạy ổn mới mở rộng, nên code và dữ liệu phải làm theo loài ngay từ đầu, không viết cứng cho rái cá.
- **Dữ liệu lấy từ Firestore.** Thông tin loài (tên, ảnh, `regionSlugs`, `dietDetails`) đọc từ `animals/{slug}`; cấu hình riêng của sự kiện nằm trong collection riêng (mục 4a), nhập qua CMS. Không có dữ liệu mẫu hay dự phòng trong code; bản viết cứng ban đầu chỉ còn làm fixture cho test (`tests/fixtures/bus-trip.ts`).
- **Nội dung trò chuyện:** nhóm dùng AI soạn rồi tự duyệt và nhập tay vào CMS. Phải đối chiếu với dữ liệu có nguồn của loài (`dietDetails`, `habitatDetails`, `mekongDistribution`, `threatCards`, `protection`), không đưa số liệu AI tự nghĩ ra. Câu "gặp ở đâu" phải nêu tên tỉnh (sau sáp nhập) để chơi được chặng 2.
- **Hình ảnh:** nhóm tạo bằng AI (danh sách ở mục 5).

## 4. Thiết kế chi tiết (đề xuất)

### Chặng 1

- Lời chào `greetingVi/En` và 3–8 câu hỏi `chat[]` (`id`, `questionVi/En` ≤ 80 ký tự, `answerVi/En` ≤ 320 ký tự) nằm trong `busTrip/{eventCode}/species/{slug}` (mục 4a), không thêm trường vào `animals`.
- Câu đã hỏi lưu trên máy (`progress.asked`): tải lại trang vẫn còn đoạn chat; người chơi luồng chính bật lại điện thoại sau bàn 4 thấy ngay hai nút, không phải xem lại hiệu ứng vé.
- Event `explore:<slug>` của Passport chỉ ghi khi đã hỏi hết câu.
- Chặng 2 có nút "Xem lại cuộc trò chuyện"; TV lúc vắng xoay vòng các cặp hỏi–đáp.
- Lưu con vật đã bốc trên máy, tải lại trang không bốc lại được.
- Chỉ bốc trong các loài đã có đủ dữ liệu cho cả bốn chặng (hiện có bốn loài trên `busTrip/1`).
- Nút "Nghe tiếng tôi" nếu loài có `soundscapeUrl`.

### Chặng 2 — bảng tuyến xe

- **Đã chốt:** mỗi tuyến là **một tỉnh thuộc ĐBSCL**; tuyến đúng lấy từ Firestore của loài.
- Dùng **tên tỉnh sau sáp nhập** (Cần Thơ, Vĩnh Long, Đồng Tháp, An Giang, Cà Mau; xem `src/data/province-slugs.ts`), vì tài liệu dự án yêu cầu không dùng tên tỉnh đã lỗi thời. Tuyến đúng là các tỉnh trong `animal.regions` thuộc nhóm này. Các điểm dừng trên tuyến có thể là địa danh trong `mekongDistribution` (ví dụ vườn quốc gia), lấy `siteVi`/`siteEn` thay vì `provinceVi` nếu `provinceVi` là tên cũ.
- Loài sống ở nhiều tỉnh thì có nhiều tuyến đúng; tuyến nào chứa một tỉnh của loài đều tính là đúng.
- Bảng hiện cả 5 tuyến (mỗi tỉnh một số xe). Mỗi dòng có biển tuyến màu riêng, "Bến xe Eneden → tỉnh" và bản đồ ĐBSCL nhỏ tô tỉnh đến (`src/data/mekong-minimap.ts`, sinh từ dữ liệu tỉnh, có test chống lệch). Tuyến đã chọn sai bị gạch và đóng dấu "Đã thử".
- Con vật đứng ở trạm cạnh xe buýt Eneden; khi chọn tuyến, con vật lên xe (thấy qua cửa kính), biển số đổi sang số và màu của tuyến, xe chở con vật chạy tới khi đầu xe vừa ra khỏi khung. Nếu đúng tuyến, "máy quay" đuổi kịp: xe lùi về giữa khung, biển trạm trôi ra sau, vạch đường, mây và hàng cây ven đường trôi liên tục để xe như đang chạy cho tới khi người chơi bấm "Lên đường". Sai tuyến thì xe chạy lệch, quay về và con vật xuống lại trạm.
- Chọn sai: câu giải thích chung, trung thực, ví dụ "Chưa có ghi nhận rái cá lông mũi ở …", không bịa lý do sinh thái.

### Chặng 3 — xe chạy nhặt thức ăn

- Đường ba làn. Điều khiển: chạm nửa trái/phải màn hình hoặc vuốt; phím ← → trên máy tính.
- Độ khó: tốc độ tăng dần trong 30 giây; thức ăn sai trông giống thức ăn đúng để phải nhìn kỹ; đụng chướng ngại thì trừ điểm và xe khựng lại một nhịp; thưởng chuỗi khi nhặt liên tiếp thức ăn đúng. Luật thuần, có seed, kiểm tra bằng bot mô phỏng (chơi chú ý thì điểm cao, chơi bừa thì điểm thấp hoặc âm).
- **Dữ liệu:** `dietDetails` là các dòng văn bản, không phải danh sách từng món kèm hình, nên vật phẩm `{ id, nameVi, nameEn, imageUrl, kind: "food" | "wrong-food" | "trash" | "obstacle" }` nằm trong `busTrip/{eventCode}/species/{slug}` (mục 4a), có validator trong `src/lib/bus-trip.ts`. Thức ăn đúng phải khớp với `dietDetails` của loài.
- Dùng lại khung game canvas có sẵn: `src/components/features/games/adventure/` (`use-game-canvas`, `use-adventure`, `AdventureFrame`), theo cách tách luật chơi ra `src/lib/*.ts` như `otter-river.ts`, `crane-flight.ts`.

### Chặng 4 — vườn an toàn và giấy chứng nhận

- Giấy chứng nhận dùng bộ giao diện nhật ký (`PaperCard`, `RubberStamp`, `Polaroid`), có tên loài, số vé và mộc hoàn thành.
- Hai biến thể theo đường vào: đi qua game thì ghi điểm chặng 3; vào bằng nút "Đã hoàn thành chuyến đi thực tế" thì ghi "Hoàn thành chuyến đi thực tế", không có điểm. Nút này là cơ chế tự giác, chấp nhận được ở sự kiện.
- **Lời hứa (đã chốt 2026-10-12):** người chơi web tự viết lời hứa bảo vệ động vật (≤ 200 ký tự) và ký tên (gõ tên, ≤ 40 ký tự), giống thẻ cam kết giấy ở bàn 4. Ký rồi thì không sửa. Lời hứa lưu trên máy (`progress.pledge`) rồi gửi qua `/api/bus-trip` vào `completions/{ticketId}.pledge` (`{ text, name }`) và hiện trên tường sticker của TV. Người vào bằng nút "Đã hoàn thành chuyến đi thực tế" **không làm phần này** (đã ký thẻ giấy ở bàn 4); API từ chối lời hứa đi kèm `via: "field"`. Chữ tự do không được kiểm duyệt tự động; người hướng dẫn để ý màn hình TV.
- Nút chia sẻ ảnh giấy chứng nhận (`social-share.ts`) và liên kết sang trang chi tiết của loài.

### Passport

**Đã chốt (2026-10-08):** chặng 1 ghi `explore:<slug>`; đây là event chung của web nên vẫn có nghĩa sau sự kiện. **Không ghi `game:<slug>:eneden-bus`**, vì event nằm trong `users/{uid}` (ngoài collection của sự kiện) và sẽ thành dữ liệu mồ côi khi gỡ game. Điểm chặng 3 chỉ lưu trong `completions`.

### Màn hình TV

**Đã chốt:** TV lấy dữ liệu trực tiếp của buổi sự kiện, từ lúc người chơi về tới chặng 4 bằng cả hai đường.

- Trang `/[locale]/chuyen-xe/man-hinh`: ba cột 33/43/24: bản đồ hành trình (xe buýt chạy dần trên bản đồ ĐBSCL theo số người hoàn thành), băng chuyền vé trên nền cảnh sông nước (sticker mới bay vào thật to rồi thu về băng chuyền; băng chuyền tự lật trang khi có hơn 5 vé), QR và bảng xếp hạng; dưới cùng là thanh 5 bước "Hướng dẫn tham gia" tự sáng lần lượt từng bước. Lúc vắng tự xoay vòng giới thiệu loài.
- **Bảng xếp hạng (2026-10-19, cuộn được từ 2026-10-22):** cột phải hiện mọi điểm chặng 3 đã tải (tối đa 100), cuộn được và tự cuộn tới người vừa về đích (chỉ `via: "game"`, cùng điểm thì vé sớm hơn đứng trên và chung hạng). Người vừa về đích được đánh dấu trên tường và trên bảng cho tới lượt kế tiếp hoặc 60 giây; sticker lớn ghi hạng và điểm. Tường sticker xếp theo thứ tự về đích, vé mới nhất đứng đầu (đổi 2026-10-20 để người vừa chơi xong thấy ngay lời hứa của mình); vé có hạng vẫn mang huy hiệu `#hạng` (vàng/bạc/đồng cho top 3). Lúc vắng, ô này luân phiên với phần hỏi–đáp của loài. TV đọc 100 điểm cao nhất (`orderBy("score")`, chỉ mục một trường tự có).
- Ghi mỗi lượt hoàn thành qua một API route có giới hạn tần suất (dùng lại `contact-rate-limit.ts`) vào `busTrip/{eventCode}/completions/{ticketId}`; Firestore rules không cho client ghi trực tiếp. Mỗi vé chỉ ghi một lần (khoá là `ticketId`), gửi lại tự động khi mất mạng mà không bị trùng. Về đích rồi người chơi có thể bấm "Chơi lại với vé mới" (chỉ bật khi lượt hiện tại đã gửi xong): bốc lại loài, mã vé mới, nên TV có thêm một sticker và số vé mới. API từ chối khi ngoài khoảng `opensAt`–`closesAt`.
- Giao diện riêng "phiêu lưu thiên nhiên" (2026-10-19, bảng màu `trip-*` trong `globals.css`, chữ Inter + Alegreya qua `trip-fonts.ts`, các phần là `Screen*.tsx` cạnh `BusScreen.tsx`); sticker mới hiện to giữa màn hình kèm con dấu "Đã về đích" rồi thu về tường. Mỗi ảnh trên tường ghi lời hứa kèm chữ ký người chơi web đã viết ở chặng 4 (gửi kèm lượt hoàn thành, cập nhật trực tiếp; vì người chơi viết sau khi về đích nên lời hứa thường hiện trên tường chứ chưa kịp có trên sticker lớn). Xe buýt trên bản đồ dùng hình xe Eneden.
- Kỹ thuật: laptop nối HDMI, toàn màn hình, Wake Lock, tự kết nối lại, chữ tiêu đề tối thiểu khoảng 48px, có nút tắt âm, nên dùng wifi hoặc hotspot riêng.
- Ở sự kiện cần nhắc người chơi luồng chính **bật lại điện thoại và bấm nút sau bàn 4** (người hướng dẫn nhắc, hoặc in lời nhắc trên thẻ cam kết).

### NFC (tuỳ chọn)

Chỉ dùng thay QR ở chặng 1: thẻ NTAG213/215 chứa đường link, luôn đặt QR cạnh thẻ. Không dùng Web NFC vì chỉ chạy trên Chrome Android.

## 4a. Lưu dữ liệu và dọn dẹp sau sự kiện (đã chốt 2026-10-08)

Sự kiện chỉ diễn ra một lần và đóng sau ngày 27/10, nên mọi dữ liệu của nó nằm dưới **một gốc Firestore riêng** để xoá một lần, không đụng tới `animals`, `users` hay collection khác.

```
busTrip/{eventCode}                 nameVi, nameEn, opensAt, closesAt
  species/{animalSlug}              enabled, version, greetingVi/En, chat[], sprites{} (gồm avatar), items[]
  completions/{ticketId}            ticketNo, animalSlug, via: "game" | "field", score?, pledge?{text,name}, createdAt
  stats/tickets                     count (số vé đã phát; tách khỏi doc sự kiện để CMS lưu không ghi đè)
```

- Tuyến đúng không lưu riêng: lấy `animal.regionSlugs` giao với 5 tỉnh sau sáp nhập. Số xe cố định theo biển số tỉnh (Cần Thơ 65, Vĩnh Long 64, Đồng Tháp 66, An Giang 67, Cà Mau 69) để bàn giấy dùng chung. Bảng tuyến chỉ ghi tỉnh, không ghi điểm dừng (ghi điểm dừng chỉ cho tuyến đúng sẽ lộ đáp án); chọn đúng thì hiện địa danh ghi nhận lấy từ `mekongDistribution` của tỉnh đó. Rái cá hiện có `kien-giang`, `ca-mau`, `an-giang`, `can-tho`, nên tuyến đúng là Cà Mau, An Giang, Cần Thơ; Vĩnh Long và Đồng Tháp là tuyến sai.
- Rules: `busTrip/**` ai cũng đọc được; doc sự kiện và `species` chỉ admin ghi; `completions` và `stats` chỉ API (Admin SDK) ghi.
- Ảnh của sự kiện để chung thư mục Cloudinary `eneden/chuyen-xe/`.
- Script `scripts/bus-trip-event.ts`: `--inspect` (kiểm tra sự kiện và loài trên Firestore, đối chiếu với `animals/{slug}`), `--export` (lưu `completions` ra JSON để báo cáo), `--purge` (bắt buộc đã export và gõ xác nhận, rồi `recursiveDelete(busTrip/{code})`).
- Sau `closesAt`, hoặc khi document sự kiện đã bị xoá, `/chuyen-xe` hiện "Sự kiện đã kết thúc" kèm liên kết sang trang loài. Code gỡ sau bằng một PR riêng.

## 5. Hình ảnh cần tạo bằng AI

Yêu cầu chung: cùng một phong cách cho mọi hình (hợp với giao diện sổ tay giấy kraft của web), PNG nền trong suốt cho nhân vật và vật phẩm, tải lên Cloudinary (thư mục `eneden/chuyen-xe/`) và chỉ lưu URL trong Firestore. Ghi nguồn "ảnh minh hoạ AI" trong `imageCredits`.

- **Rái cá lông mũi:** kiểm tra kỹ hình AI có đúng đặc điểm của loài (đối chiếu mục `identification` của loài), vì AI hay vẽ thành rái cá chung chung. Cần dáng đứng ở trạm và dáng ngồi trong cửa sổ xe buýt (có thể dùng chung một hình).
- **Xe buýt:** nhìn ngang đã có (`public/images/bus-trip/eneden-bus.png`, 960px, đã tách nền, 6 ô cửa khách là kính trong một phần để thấy con vật ngồi bên trong; dùng chung cho mọi loài qua `BUS_TRIP_BUS_SIDE`, loài nào cần khác thì ghi đè bằng `sprites.busSide`, hình thay thế cũng phải có cửa kính trong ở cùng vị trí). Còn thiếu hình nhìn từ trên xuống hoặc từ phía sau cho chặng 3.
- **Cảnh:** trạm xe buýt, mặt đường cuộn được (lặp liền mạch theo chiều dọc), vườn an toàn, cảnh xe đi sai đường.
- **Vật phẩm chặng 3:** từng món thức ăn đúng (theo `dietDetails`), vài món thức ăn sai trông gần giống, rác (chai nhựa, túi nilon…), chướng ngại (xe khác, ổ gà).
- **Bảng tuyến xe:** có thể dựng bằng giao diện web, không cần hình.

Trong lúc chờ hình, code dùng hình tạm để không bị chặn.

## 6. Ánh xạ vào codebase

```
src/types/bus-trip.ts                             kiểu dữ liệu của busTrip/{eventCode}, species, tiến trình
src/lib/bus-trip.ts (+ .test.ts)                  validator (`parseBusTrip`), bốc loài, bảng tuyến, luật chặng 3 (thuần, có seed, bot mô phỏng)
src/lib/bus-trip-storage.ts (+ .test.ts)          vé đã bốc và tiến trình trên máy (localStorage), mã vé
src/lib/bus-trip-completion.ts (+ .test.ts)       request/record lượt hoàn thành, gửi lại khi mất mạng
src/lib/firestore.ts                              getBusTrip: đọc busTrip/{code} + species (client SDK, cho trang)
src/lib/bus-trip-live.ts                          onSnapshot lượt hoàn thành + bộ đếm cho TV
src/lib/bus-trip-map.ts (+ .test.ts)              chiếu 5 tỉnh ĐBSCL thành SVG cho TV
src/data/bus-trip.ts                              5 tuyến xe, cấu hình chặng 3, mã sự kiện mặc định
src/components/features/bus-trip/                 BusTripGame, TicketStage, BusStopStage, RoadStage (+ road-renderer), ArrivalStage, BusScreen
src/app/[locale]/(event)/                         route group riêng: provider Passport, không có chatbot
src/app/[locale]/(event)/chuyen-xe/               trang trò chơi; man-hinh/ là màn hình TV
src/app/api/bus-trip/route.ts                     đọc lại sự kiện, cấp số vé, ghi lượt hoàn thành (Admin SDK)
src/messages/{vi,en}/busTrip.ts
src/cms/collections/bus-trip-collection.ts        busTrip + species + completions (chỉ xem), chỉ admin
scripts/bus-trip-event.ts                         npm run bus-trip -- --inspect | --export | --reset | --purge
```

Trang chơi bỏ chatbot vì bong bóng chào đè lên nút trên điện thoại. Mã QR trên TV dùng `siteUrl()` (`NEXT_PUBLIC_SITE_URL`), không dùng địa chỉ của laptop.

## 7. Việc còn lại

Đã xong: rules `busTrip/**` đã deploy (2026-10-08), TV đọc trực tiếp được; nội dung mẫu (lời chào, hỏi–đáp, vật phẩm) đã được nhóm duyệt.

1. **Hoàn thành các chặng** (nhóm muốn làm xong trước khi publish).
2. ~~Phát hành~~ và ~~chuyển sang Firestore~~: xong 2026-10-19. Sự kiện nhập qua CMS tại `busTrip/1` (mở 17/10, đóng 30/11 giờ VN) với bò biển, mèo cá, rái cá lông mũi, sếu đầu đỏ; `BUS_TRIP_DEFAULT_EVENT_CODE` là `1`. `busTrip/eneden-2710` chỉ còn 15 lượt thử cũ, không có doc sự kiện.
3. Sửa sự kiện hay loài thì sửa trong CMS rồi chạy `npm run bus-trip -- --inspect` để kiểm tra; một doc loài sai validator làm cả trang báo lỗi.
4. **Hình thật:** tải lên CMS (thư mục Cloudinary `eneden/chuyen-xe`); code đã tự dùng hình khi có, thiếu thì vẽ hình tạm.
5. **Thử thật:** chơi trên điện thoại thật qua mạng của địa điểm, chỉnh độ khó chặng 3 trong `src/data/bus-trip.ts`, tổng duyệt TV (toàn màn hình, bật âm bằng nút trên TV).
6. **Trước sự kiện:** `npm run bus-trip -- --reset <code> --confirm <code>` để xoá lượt thử và đưa số vé về 1 (tự export ra `.cache/bus-trip/` trước khi xoá; giữ nguyên doc sự kiện và loài). Đóng băng code ngày 25/10.
7. **Sau 27/10:** `--export` rồi `--purge <code> --confirm <code>` (xoá cả cây), xoá thư mục Cloudinary, PR gỡ code.

## 8. Câu hỏi còn mở

- Mã sự kiện và đường link QR cuối cùng (cần chốt trước khi in).
- Có cần bản tiếng Anh cho sự kiện không, hay chỉ tiếng Việt? (Code vẫn phải có đủ hai ngôn ngữ theo quy tắc dự án.)
