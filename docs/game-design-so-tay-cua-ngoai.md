# Thiết kế game: "Sổ Tay Của Ngoại"

Trạng thái: hướng đi và các quyết định mở đã chốt ngày 2026-10-24 (xem "Quyết định đã chốt"). Kịch bản chương 1: `docs/so-tay-cua-ngoai-chuong-1.md`. Đây là **game cốt truyện trọn vẹn, chơi lại được** (không cập nhật nội dung liên tục, không gacha), cho người chơi 12–22 tuổi, đồ hoạ làm bằng AI rồi đội duyệt. Đã có bản chơi được phần mở đầu và nhiệm vụ 1 (xem mục 9 của tài liệu chương 1). Bước tiếp theo nằm ở mục "Việc tiếp theo".

## Bối cảnh

Bản M1 "Kiểm Lâm Mê Kông" (`/kiem-lam`, đã gỡ khỏi site ngày 2026-10-25) đã chạy được: đi lại 2.5D, gỡ bẫy, cứu thú, chụp ảnh, ngày–đêm. Nhưng nó mới là **một bộ cơ chế, chưa phải một trò chơi người ta muốn mở lại**. Tài liệu này brainstorm lại từ đầu bốn câu hỏi:

1. Vì sao người chơi sẽ chủ động chơi?
2. Điều gì giữ chân họ?
3. Hình ảnh và asset nhân vật nên làm thế nào?
4. Cốt truyện ra sao?

Ràng buộc đã chốt:

- **Người chơi:** học sinh, sinh viên 12–22 tuổi, chơi trên điện thoại.
- **Đồ hoạ:** ảnh AI rồi đội tự duyệt, sửa, giống cách đang làm ở sự kiện Chuyến xe (ô `sprites` trong CMS `busTrip`).
- **Phạm vi:** được tự do đề xuất.
- **Nguyên tắc sản phẩm** (`PRODUCT.md`): sự thật về loài quan trọng hơn hoa mỹ, không bịa sinh thái, không bịa số liệu.

---

## 0. Chọn mô hình: cập nhật liên tục hay game trọn vẹn?

Lưu ý: game idle thực chất cũng là dạng chơi không có điểm kết. Thứ đối lập với Genshin/Honkai là **game cốt truyện trọn vẹn** (như _Alba_, _Unpacking_, _A Short Hike_, hoặc game AAA đơn tuyến): có mở đầu, cao trào, kết thúc, chơi xong là nhận được trọn vẹn một thông điệp.

| Tiêu chí                | Cập nhật liên tục (Genshin, Honkai)                                                           | Game trọn vẹn, chơi lại được                                                        |
| ----------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Nhân lực                | Cần đội nội dung chạy liên tục: viết, vẽ, **kiểm chứng khoa học** cho mỗi bản cập nhật        | Làm một lần, dồn sức đánh bóng                                                      |
| Rủi ro                  | Ngừng cập nhật thì game "chết", người chơi bỏ đi, ảnh hưởng uy tín Eneden                     | Thấp: game xong là xong, vẫn chơi tốt nhiều năm                                     |
| Thông điệp              | Bị pha loãng, không có lúc "đọng lại"                                                         | Đủ vòng _vấn đề → nguyên nhân → hành động → kết quả_, bài học rơi đúng vào đoạn kết |
| Cách giữ chân           | Điểm danh hằng ngày, gacha, sự kiện có hạn. Dễ thành dark pattern, trái với nguyên tắc đã đặt | Chơi lại vì có nhiều kết thúc, muốn đủ sổ tay, muốn thử góc nhìn khác               |
| Dùng ở lớp học, sự kiện | Khó, vì không có điểm dừng                                                                    | Vừa vặn: mỗi chương ≤ 15 phút, cả game khoảng 60–90 phút                            |
| Đồ hoạ AI               | Phải ra asset mới liên tục mà vẫn cùng một phong cách qua nhiều tháng, rất khó                | Một đợt asset, duyệt kỹ một lần                                                     |
| Thước đo thành công     | Số người chơi hằng ngày, tỉ lệ quay lại                                                       | Tỉ lệ chơi hết, mức hiểu biết trước và sau, số cam kết, số lượt chia sẻ             |

**Đề xuất: game trọn vẹn, chơi lại được.**

- Năm chương, mỗi chương 12–15 phút. Có 2–3 kết thúc tuỳ lựa chọn và một chế độ tự do sau khi phá đảo.
- Chỉ mở rộng bằng **tập phụ** (DLC miễn phí) khi số liệu chơi thử tốt và đủ người làm. Không hứa cập nhật đều đặn.

**Hệ quả với thiết kế bên dưới:**

- **Bỏ gacha.** Gacha là công cụ của game cập nhật liên tục. Thay bằng ảnh hiếm có **điều kiện khám phá được** (đúng giờ, đúng mùa, đi khẽ, đúng sinh cảnh), vẫn có cảm giác săn ảnh nhưng là nhờ hiểu loài chứ không nhờ may rủi.
- **Không dùng điểm danh hay thông báo dồn dập.** Vườn và khách ghé chỉ còn là phần thưởng sau mỗi chương, không phải móc kéo người chơi vào mỗi ngày.

**Lý do để chơi lại:**

1. **Lựa chọn có hậu quả:** cách đối xử với chú Tư, anh chủ đầm tôm, người buôn ngoài chợ dẫn tới các kết thúc khác nhau.
   - Kết "chưa trọn" vẫn phải dạy được điều gì đó, không phải là phạt người chơi.
   - Mỗi kết thúc cho thấy hệ quả thật, ví dụ không giúp chú Tư tìm sinh kế mới thì lưới vẫn quay lại.
2. **Sổ tay 100%:** ảnh hiếm và trang "câu chuyện của loài" chỉ mở khi khám phá kỹ.
3. **Chơi lại từ góc nhìn của loài:** sau khi phá đảo, chơi lại một chương trong vai bạn đồng hành, ví dụ làm rái cá lội rừng ngập mặn, dùng lại các mini-game sẵn có. Người chơi hiểu thế giới đó từ phía con vật.
4. **Chế độ tự do lấy từ dữ liệu:** loài mới thêm vào CMS tự xuất hiện trong chế độ tự do, nên game "lớn lên" cùng website mà không cần viết thêm truyện.

---

## 1. Vì sao bản M1 chưa đủ hấp dẫn

| Vấn đề                                                                 | Hệ quả với người 12–22 tuổi                             |
| ---------------------------------------------------------------------- | ------------------------------------------------------- |
| Không có nhân vật để thương: kiểm lâm vô danh, thú là ảnh dán trên que | Không có lý do cảm xúc để quay lại                      |
| Không có câu chuyện, không có câu hỏi "chuyện gì xảy ra tiếp theo?"    | Chơi xong một chuyến là thấy "đủ rồi"                   |
| Kiến thức hiện ra dưới dạng chữ bật lên                                | Cảm giác như làm bài tập, dễ bấm bỏ qua                 |
| Thứ duy nhất tích luỹ được là con số "% sinh cảnh"                     | Không có gì để khoe, không có không gian của riêng mình |
| Mỗi chuyến đều giống nhau: đi, gỡ bẫy, chụp                            | Chán sau 2–3 lần chơi                                   |
| Không có yếu tố xã hội                                                 | Không lan ra bạn bè, lớp học                            |

Kết luận: giữ nguyên engine 2.5D, nhưng phải xây lại **lý do để chơi**.

## 2. Người 12–22 tuổi chủ động chơi vì điều gì

Khung phân tích là ba nhu cầu tâm lý (tự chủ, năng lực, gắn kết), cộng với những gì nhóm tuổi này đang chơi: Play Together, Pokémon GO, Genshin, Stardew Valley, Neko Atsume và _Alba: A Wildlife Adventure_ (game chụp ảnh động vật cứu khu bảo tồn, rất gần ý tưởng này).

| Động lực                  | Ví dụ họ quen                  | Cơ chế đề xuất trong game                                                                                                                         |
| ------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Thương nhân vật**       | Genshin, Pokémon               | Mỗi loài là một nhân vật có tính cách lấy từ đặc điểm thật: rái cá "hay nói", sếu "múa tán tỉnh", mèo cá "biết câu cá"; có biểu cảm, có lời thoại |
| **Sưu tầm cho đủ bộ**     | Pokédex                        | Sổ tay loài có tem, ảnh hiếm mở bằng điều kiện khám phá (không dùng gacha), trang phục                                                            |
| **Có chỗ của riêng mình** | Animal Crossing, Play Together | **Vườn nhà ngoại** để phục hồi và trang trí. Trồng đúng cây, đào đúng ao thì loài thật tự ghé thăm                                                |
| **Tò mò cốt truyện**      | Webtoon, phim bộ               | Truyện chia chương theo 5 tỉnh, mỗi chương một bí ẩn "loài này đi đâu rồi?"                                                                       |
| **Thấy mình giỏi lên**    | Game giải đố                   | Lần theo dấu vết như thám tử: dấu chân trên bùn, vảy cá, vỏ cua, phải suy luận từ kiến thức về loài                                               |
| **Khoe và kết nối**       | TikTok, Locket                 | Thẻ "Bạn đồng hành của mình" khổ dọc để chia sẻ (dùng lại `ShareCardFrame`), chơi cùng lớp                                                        |
| **Tự hào bản sắc**        | Ít game lấy bối cảnh miền Tây  | Nón lá, khăn rằn, ghe xuồng, mùa nước nổi, nhạc đờn ca tài tử phối lo-fi                                                                          |
| **Ngắn, không phải cài**  | Chơi giờ ra chơi               | Web, mỗi chương 12–15 phút, lưu tự động                                                                                                           |

Rủi ro khiến họ **không** chơi, và cách chặn:

| Rủi ro                             | Cách chặn                                                                   |
| ---------------------------------- | --------------------------------------------------------------------------- |
| "Game giáo dục" thường xấu và chán | Đầu tư vào nhân vật và cảm giác điều khiển trước khi thêm nội dung          |
| Quá nhiều chữ                      | Mỗi lời thoại tối đa 2 câu; kiến thức dài để ở trang loài (link "Đọc thêm") |
| Không có lý do chơi tiếp, chơi lại | Bí ẩn mỗi chương, nhiều kết thúc, sổ tay 100%, chơi trong vai loài (mục 0)  |
| Không ai biết đến game             | Dùng ở sự kiện Eneden, thẻ chia sẻ; chế độ lớp học làm sau                  |

## 3. Concept đề xuất

**Tên game:** _Sổ Tay Của Ngoại_ (đã chốt).

**Thể loại:** phiêu lưu ấm áp (cozy) 2.5D, cộng sưu tầm, cộng xây vườn, chơi trên web điện thoại.

**Pitch một câu:** Mùa hè về quê ngoại ở Đồng Tháp, bạn tìm thấy cuốn sổ tay thực địa ngoại ghi từ thời trẻ. Nhiều trang trong đó viết "lâu lắm không thấy nữa". Bạn đi khắp miền Tây tìm lại từng loài, hiểu vì sao chúng biến mất, và giúp chúng trở về.

Cuốn sổ tay chính là ngôn ngữ thiết kế "Sổ tay thực địa" của site (giấy kraft, băng dính, con dấu). Nhờ vậy game và website liền một mạch, và mỗi trang sổ trong game dẫn sang trang loài thật trên site.

## 4. Cốt truyện

### Nhân vật

| Nhân vật                                        | Vai trò                                                                                                                                                                                                                                            |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Út** (người chơi, đổi được tên và ngoại hình) | Học sinh từ thành phố về quê nghỉ hè                                                                                                                                                                                                               |
| **Ông ngoại** (ông Năm)                         | Nguyên là cán bộ kiểm lâm Tràm Chim. Đang bó bột chân nên ở nhà, chỉ đường qua điện thoại cục gạch. Là người kể chuyện "hồi xưa"                                                                                                                   |
| **Edi** (linh vật nai Eneden)                   | Một tinh linh rừng nhỏ chỉ trẻ con thấy được (kiểu Totoro), làm hướng dẫn viên. Dùng lại sprite hướng nhìn và biểu cảm có sẵn. Là nhân vật **tưởng tượng rõ ràng**, không dạy sai về loài nào                                                      |
| **Bạn đồng hành**                               | Mỗi chương có một loài làm bạn. Tính cách phóng tác từ `facts` thật; hành vi và sinh thái giữ đúng dữ liệu                                                                                                                                         |
| **Người trong xóm**                             | Đại diện các bên liên quan có thật: nông dân, ngư dân, chủ đầm tôm, người buôn ngoài chợ, nhà sư, chị nhà nghiên cứu. **Không có phản diện tuyệt đối**: mỗi chương giải quyết bằng thấu hiểu nguyên nhân gốc (sinh kế, thói quen, thiếu hiểu biết) |

### Năm chương theo 5 tỉnh (danh sách sau sáp nhập)

Thông tin loài lấy từ dữ liệu Firestore hiện có.

| Chương       | Bối cảnh                         | Bạn đồng hành, loài phụ                                                                     | Vấn đề thật (từ `threatCards`)                           | Người trong xóm                                                                                       | Cơ chế mới                                                                                          | Cao trào                                                                                                     |
| ------------ | -------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 1. Đồng Tháp | Tràm Chim, nhà ngoại             | **Sếu đầu đỏ**; cò ốc, giang sen, gà lôi nước, trích cồ, bồ nông                            | Mất sinh cảnh, suy giảm thức ăn (củ năng), lưới bẫy chim | Chú Tư giăng lưới bắt chim vì túng tiền. Cuối chương chú thành người dẫn tour ngắm chim               | Đi lại, đi khẽ, chụp ảnh, gỡ lưới, trồng năng (là phần M1 đã có)                                    | Sếu trở về và **múa** ("Có điệu múa tán tỉnh nổi tiếng"). Cò ốc là "chiến binh diệt ốc" giúp cô Ba ruộng lúa |
| 2. Cà Mau    | Rừng ngập mặn, U Minh Hạ         | **Rái cá lông mũi** ("Từng bị cho là tuyệt chủng", "Rất hay nói"); mèo cá, rùa hộp lưng đen | Mất rừng ngập mặn, săn bắt, buôn bán                     | Anh chủ đầm tôm phá rừng. Lời giải là mô hình tôm–rừng                                                | **Chơi ban đêm, đèn pin**, lần theo dấu vết trên bùn (vỏ cua, vảy cá: đúng thức ăn thật của rái cá) | Chứng minh rái cá "chưa tuyệt chủng" bằng ảnh bẫy ảnh                                                        |
| 3. Cần Thơ   | Chùa Dơi (Sóc Trăng cũ)          | **Dơi ngựa lớn** ("Người gieo mầm của rừng", "Dơi nhưng không hút máu")                     | Săn bắt, chặt cây, xung đột với người                    | Nhà sư bảo vệ đàn dơi, đám thanh niên định bắn dơi                                                    | Gỡ hiểu lầm, mê tín ("không hút máu"), trồng cây ăn quả                                             | Đêm hội ở chùa, đàn dơi bay ra                                                                               |
| 4. An Giang  | Phú Quốc, Nam Du (Kiên Giang cũ) | **Bò biển** ("Nàng tiên cá ngoài đời thật", "Những bà mẹ rất tình cảm")                     | Mất thảm cỏ biển, mắc lưới, va chạm tàu, rác biển        | Ngư dân, khách du lịch                                                                                | **Chèo xuồng, lặn**, thả phao giới hạn tốc độ                                                       | Bò biển mẹ và con quay về đồng cỏ biển                                                                       |
| 5. Vĩnh Long | Vườn chim Hai Chìa, chợ quê      | **Rùa răng** ("Không có răng", CR); diều lửa, quắm đen                                      | Săn bắt làm thực phẩm, buôn bán động vật hoang dã        | Người buôn ngoài chợ. Diều lửa "được người dân Vĩnh Long giao nộp" là một câu chuyện công dân có thật | **Điều tra đường dây buôn bán** bằng manh mối, báo đường dây nóng 1800 1522                         | Ngoại tháo bột chân, cùng Út thả rùa                                                                         |

**Kết thúc:** cuốn sổ được viết lại đầy đủ. Ngoại trao cho Út trang cuối để Út tự viết "lời hứa của mình". Trang này nối với `PLEDGE_IDS` trong Passport, nên một cam kết ngoài đời được ghi lại thật. Sau đó game mở chế độ chơi tự do theo mùa.

**Quy tắc khi viết truyện:**

- Thoại và tính cách được phóng tác. Mọi câu nói về sinh thái phải lấy từ dữ liệu có nguồn (`facts`, `dietDetails`, `habitatDetails`, `threatCards`, `mekongDistribution`).
- Thông tin về mùa (ví dụ sếu về Tràm Chim tháng nào) phải đối chiếu nguồn trước khi đưa vào.
- Không để con vật thành thú cưng: "kết bạn" nghĩa là được loài tin tưởng nhờ bảo vệ nơi sống của nó. **Không cho động vật hoang dã ăn bằng tay.**

## 5. Vòng chơi

| Nhịp            | Thời lượng     | Nội dung                                                                                                                                                                                                                                          |
| --------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Khoảnh khắc     | 30 giây        | Đi khẽ lại gần, chụp ảnh, gỡ lưới, nhặt manh mối, hội thoại ngắn                                                                                                                                                                                  |
| Một lượt chơi   | 3–10 phút      | Một nhiệm vụ trong sổ, ví dụ "Tìm dấu vết mèo cá". Manh mối sinh ra từ dữ liệu: ăn cá thì gần nước, hoạt động đêm thì phải đi buổi tối. Kết bằng một mini-game của loài, **dùng lại các game sẵn có** (crane-flight, otter-river, quiz, matching) |
| Một chương      | 12–15 phút     | 3–4 nhiệm vụ, một lựa chọn quan trọng với người trong xóm, cao trào, rồi về vườn xem loài mới ghé                                                                                                                                                 |
| Cả game         | 60–90 phút     | Năm chương, kết thúc theo lựa chọn, trang cuối "lời hứa của mình"                                                                                                                                                                                 |
| Sau khi phá đảo | Tuỳ người chơi | Chế độ tự do (mùa khô và mùa nước nổi đổi bản đồ), săn ảnh khoảnh khắc, chơi lại chương trong vai loài, thử kết thúc khác                                                                                                                         |

## 6. Điều kéo người chơi đi tới cuối và chơi lại (theo mô hình game trọn vẹn ở mục 0)

1. **Muốn biết chuyện gì tiếp theo:**
   - Mỗi chương mở bằng một bí ẩn ("loài này đi đâu rồi?") và kết bằng một khoảnh khắc đáng nhớ: sếu múa, đàn dơi bay ra, mẹ con bò biển quay về.
   - Cuối chương có một câu gợi mở sang chương sau, kiểu Ngoại gọi điện: "Hồi xưa ở Cà Mau còn có con rái cá…".
2. **Vườn nhà ngoại thay đổi sau mỗi chương:** vườn càng đúng sinh cảnh thì càng có nhiều loài ghé. Đây là thước đo tiến độ nhìn thấy được, và dạy rằng loài cần nơi sống chứ không cần chuồng.
3. **Ảnh hiếm có điều kiện** (thay cho gacha): mỗi loài có 3 ảnh.
   - Ảnh thường: chụp là có.
   - Ảnh hành vi: cần đi khẽ, đúng giờ.
   - Khoảnh khắc: cần đúng mùa hoặc đúng sinh cảnh đã phục hồi.
   - Điều kiện được gợi ý trong sổ tay, nên người chơi săn ảnh bằng hiểu biết về loài.
4. **Tuỳ biến nhân vật và vườn** bằng đồ làm từ rác tái chế nhặt được. Chỉ để trang trí.
5. **Thẻ chia sẻ** khổ 9:16 ở mỗi kết thúc chương và kết thúc game: bạn đồng hành, ảnh khoảnh khắc, lời hứa của mình.
6. **Lớp học (để sau):** giáo viên giao một chương làm bài trên lớp, mỗi chương ≤ 15 phút. Cả lớp xem bức tranh "vườn chung" tổng hợp.
7. **Giới hạn:** không mua bằng tiền thật, không gacha, không điểm danh, không đếm ngược, không thông báo dồn dập.

## 7. Học mà không thấy như học

- **Kiến thức là chìa khoá:** muốn gặp mèo cá phải đi đêm gần nước; muốn sếu về phải trồng năng. Trả lời sai thì nhìn thấy hậu quả ngay trong thế giới game (con vật bỏ đi), không hiện chữ "SAI".
- **Tiếng kêu là phần thêm, không bắt buộc:** cốt truyện và manh mối chỉ dựa vào dấu vết nhìn thấy được. Nếu sau này có ghi âm thật với giấy phép rõ ràng (ví dụ Creative Commons), thêm vào sổ tay như một trang phụ; không có thì cắt mà không ảnh hưởng truyện.
- **Ôn lại nhiều lần một cách tự nhiên:** cùng một loài xuất hiện ở nhiều chương, nhiều mùa.
- **Trang sổ nào cũng có link "Đọc thêm"** sang trang loài trên site và cộng tem Passport, nên game kéo người chơi về lại website.

## 8. Hình ảnh và asset

### Định hướng mỹ thuật

- **Phong cách:** màu nước kết hợp viền mực nâu, nhân vật chibi tỉ lệ khoảng 2–2,5 đầu, góc nhìn 3/4 từ trên. Cảm giác Ghibli cộng sổ tay thực địa. Ánh sáng chiếu từ trên bên trái.
- **Bảng màu miền Tây:** xanh lúa non, vàng phù sa, tím lục bình, hồng sen, nâu ghe xuồng. Viền `#3a2a1a`, trùng với token `--ink`.
- **Động vật phải đúng hình thái dù đã chibi hoá:** sếu đầu đỏ có đầu trần đỏ và thân xám; mèo cá có đốm và chân có màng; rái cá lông mũi có mũi phủ lông.

### Quy trình AI + duyệt (điểm khó nhất là giữ nhất quán)

1. **Khoá style guide trước:**
   - Mỗi nhân vật chính có một **bảng thiết kế** gồm hình nhìn trước, nghiêng và sau, cùng bảng biểu cảm.
   - Cả đội duyệt bảng này. Mọi ảnh sinh sau đều dùng nó làm ảnh tham chiếu, cùng model, cùng mẫu prompt.
2. **Không bắt AI vẽ từng khung hoạt hình**, vì AI vẽ các khung không khớp nhau. Thay vào đó:
   - **Nhân vật người chơi:** tách thành các mảnh PNG (đầu, thân, tay, chân, nón), code ghép lại và cho chuyển động (đung đưa, bước chân, nhún). Đây là cách M1 đang làm với đầu nai, chỉ nâng cấp thân.
   - **Động vật:** mỗi loài cần 1 tư thế đứng 3/4, 1 tư thế di chuyển (chim thì thêm 1 khung vỗ cánh) và 4–6 biểu cảm chân dung cho hội thoại (vui, tò mò, sợ, ngủ, đau). Code lo phần nhún, lật hướng, co giãn.
   - **Bối cảnh:** không dùng tileset. Mỗi khu vẽ thành **một tấm nền lớn** (~2048×1536), giống `mangrove-arena.webp` đã có. Cây, nhà, ghe là PNG nền trong suốt riêng để sắp theo chiều sâu. Lưới va chạm vẽ tay bằng chuỗi ký tự như bản đồ M1.
3. **Thông số kỹ thuật:**
   - Nhân vật vẽ trong ô 512px, chân đặt ở giữa đáy.
   - Định dạng WebP/PNG nền trong, lưu trên Cloudinary.
   - Mỗi loài có ô `sprites` trong CMS giống `busTrip`. Ô nào để trống thì game dùng tạm ảnh giấy dựng đứng của M1, nên đội up dần mà không cần sửa code.
4. **Duyệt đúng loài:**
   - Checklist so với `heroImage` và nguồn khoa học: màu, mỏ, chân, hoa văn, kích thước tương đối.
   - CMS có ô "đã duyệt bởi". Ghi chú "minh hoạ có hỗ trợ AI".
   - Không nhại phong cách của hoạ sĩ còn sống.
5. **Âm thanh:**
   - Nhạc lo-fi pha đờn ca tài tử.
   - Tiếng môi trường: ếch, nước, gió đồng.
   - Tiếng kêu thật của loài: chỉ thêm khi đã có nguồn và giấy phép (không bắt buộc, xem mục 7).

### Danh sách asset cho bản thử đầu tiên (chương 1)

- **Nhân vật:** Út (khoảng 8 mảnh ghép, 2 bộ trang phục), Ngoại (chân dung với 4 biểu cảm), chú Tư (chân dung với 3 biểu cảm), sếu đầu đỏ (tư thế + 6 biểu cảm + khung múa), cò ốc, giang sen, gà lôi nước (mỗi loài tư thế + 3 biểu cảm).
- **Bối cảnh:** nhà ngoại cùng vườn, đồng năng Tràm Chim, bờ kênh (khoảng 3 tấm nền lớn) và 15–20 đạo cụ (tràm, sen, xuồng, lưới, cột bẫy ảnh…).

## 9. Dùng lại gì từ M1

M1 đã gỡ ngày 2026-10-25. Phần còn lại trong code là engine Sổ Tay dùng: `src/lib/ranger-world.ts` (ô, va chạm, camera), `ranger-ai.ts` (đi khẽ, chụp ảnh), `ranger-input.ts` (bàn phím), `src/data/ranger.ts`, `src/types/ranger.ts`, `src/components/features/ranger/ranger-sprites.ts` và `TouchControls.tsx`. Chọn loài (`ranger-spawn.ts`), bẫy, hộ tống và bản lưu M1 đã xoá.

- **Giữ:**
  - Vòng lặp canvas và camera, va chạm, sắp theo chiều sâu, ngày–đêm, input bàn phím và cảm ứng.
  - Chọn loài theo giờ hoạt động và nơi phân bố (`ranger-spawn.ts`), hành vi bỏ chạy hoặc đứng yên (`ranger-ai.ts`), gỡ bẫy và hộ tống.
  - Bản lưu có `revision`, event Passport `rescue:`, test.
- **Đổi:**
  - Nền vẽ từng ô → tấm nền vẽ sẵn cộng lưới va chạm.
  - Ảnh giấy dựng đứng → sprite AI (giữ ảnh giấy làm phương án dự phòng).
  - Sảnh hiện tại → nhà ngoại và vườn.
  - Thêm hệ thống hội thoại, nhiệm vụ trong sổ, khách ghé vườn.
- **Bỏ:** con số "% sinh cảnh" trừu tượng. Thay bằng thay đổi nhìn thấy được trên bản đồ (nước trong hơn, chim đông hơn) và trạng thái các trang sổ.

## 10. Lộ trình

1. **Bản thử chương 1** (một lát cắt dọc, ước chừng 3–4 tuần cả code lẫn asset):
   - Mở đầu ở nhà ngoại, 1 bản đồ Tràm Chim, 1 bạn đồng hành (sếu) và 3 loài phụ.
   - Nhiệm vụ lần theo manh mối, vườn bản đơn giản có khách ghé, sổ tay, hội thoại.
   - Đây là bản để kiểm chứng giả thuyết "có nhân vật và truyện thì người chơi quay lại".
2. **Chơi thử với 15–30 học sinh, sinh viên:**
   - Đo tỉ lệ chơi hết chương, thời lượng, tỉ lệ tự chơi lại, tỉ lệ chia sẻ.
   - Bài kiểm tra kiến thức 5 câu trước và sau khi chơi.
   - Phỏng vấn ngắn.
3. **Làm tiếp chương 2–5** theo cùng khuôn (mỗi chương một bối cảnh, một loài bạn đồng hành, một cơ chế mới), cùng nhiều kết thúc, chế độ tự do và chơi trong vai loài.
4. **Phát hành bản hoàn chỉnh một lần.** Tập phụ chỉ làm sau, nếu số liệu và nhân lực cho phép.

## Quyết định đã chốt (2026-10-24)

- **Tên game:** _Sổ Tay Của Ngoại_.
- **Ông ngoại** (không phải bà ngoại), tên ông Năm.
- **Tinh linh dẫn đường tên Edi**, là linh vật nai Eneden. Dùng lại sprite hướng nhìn và biểu cảm có sẵn trong `public/mascots/`. Dòng "No mascots" trong `PRODUCT.md` chỉ áp dụng cho sự kiện Chuyến xe, không áp dụng cho game.
- **Chế độ lớp học để sau.** Bản thử và bản hoàn chỉnh đầu tiên chưa cần tài khoản giáo viên.
- **Tiếng kêu của loài là phần thêm.** Nguồn và giấy phép sẽ bổ sung sau, hoặc cắt hẳn. Không cơ chế nào trong truyện phụ thuộc vào âm thanh.

## Việc tiếp theo

1. ~~Viết tài liệu thiết kế chương 1~~: bản nháp ở `docs/so-tay-cua-ngoai-chuong-1.md` (kịch bản, nhiệm vụ, lựa chọn, ảnh 3 bậc, asset kèm prompt, bài kiểm tra chơi thử). Chờ đội duyệt.
2. Làm bảng thiết kế nhân vật bằng AI (Út, Ngoại, sếu đầu đỏ) để đội duyệt phong cách trước khi code.
3. Dựng bản thử chương 1 trên engine M1, rồi chơi thử với học sinh, sinh viên (mục 10).
