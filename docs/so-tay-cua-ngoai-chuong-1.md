# Sổ Tay Của Ngoại: Chương 1 "Tiếng gọi trên đồng năng"

Tài liệu thiết kế chương 1 (Đồng Tháp, Tràm Chim). Thiết kế tổng thể nằm ở `docs/game-design-so-tay-cua-ngoai.md`; engine 2.5D dùng lại từ bản M1 "Kiểm Lâm Mê Kông" (trang `/kiem-lam` đã gỡ ngày 2026-10-25, xem mục 9).

Trạng thái: bản nháp 2, ngày 2026-10-24.

- Đã chốt: Ngoại là **ông ngoại**, tinh linh tên **Edi**, giữ tuyến chú Tư và tăng cảm xúc, giữ chi tiết sếu bay từ Campuchia.
- Thoại mới có tiếng Việt và là **thoại cơ bản**: đội sẽ chỉnh lại khi đưa vào `src/messages/`. Mỗi câu có mã (ví dụ `c1.intro.03`) để làm khoá next-intl.
- Chưa có code.

## 1. Tóm tắt

- **Một câu:** Út về quê ông ngoại, mở cuốn sổ thực địa của ông và gặp Edi, tinh linh dẫn đường. Trang sếu đầu đỏ ghi "1988: hơn 1.000 con" và bên dưới là "Lâu lắm không thấy về".
- **Diễn biến chính:**
  - Út thuyết phục cô Ba bớt xịt thuốc.
  - Út trồng lại ao cho gà lôi nước.
  - Út gỡ lưới bẫy chim ngoài đồng năng, rồi phát hiện người giăng lưới là chú Tư, người từng chèo xuồng chở ông ngoại đi tuần.
  - Một cặp sếu bay về, một con va dây điện. Út chuẩn bị đồng năng để thả nó, và hai con đoàn tụ, múa trên đồng.
- **Thời lượng:** 12–15 phút, gồm mở đầu, 4 nhiệm vụ, một lựa chọn lớn, cao trào và kết chương.
- **Bạn đồng hành:** sếu đầu đỏ. **Loài phụ:** cò ốc, gà lôi nước Ấn Độ, giang sen, trích cồ, bồ nông chân xám.

### Mục tiêu học tập

Chơi xong chương, người chơi nhớ được:

1. Cò ốc ăn ốc bươu vàng, giúp ruộng lúa mà không cần thuốc hoá học.
2. Sếu đầu đỏ ăn củ năng, sống ở đồng cỏ ngập nước, làm tổ ở Campuchia và về đồng bằng vào mùa khô. Sếu quay lại một vùng đất là dấu hiệu hệ sinh thái phục hồi.
3. Ngoài đời, Tràm Chim từng có hơn 1.000 con sếu (1988) nhưng gần đây không còn ghi nhận sếu hoang dã.
4. Tới gần khu chim làm tổ là làm xáo trộn việc sinh sản của chúng.
5. Gặp bẫy chim thì báo kiểm lâm hoặc gọi 1800 1522. Không làm ngơ, không mua chim hoang dã.
6. Người giăng bẫy thường vì sinh kế: muốn bảo vệ chim lâu dài phải lo cả chuyện kiếm sống.

## 2. Nguồn cho từng chi tiết sinh thái

Mọi câu về loài trong chương phải dẫn về một dòng trong bảng này.

- "Firestore" là `animals/{slug}`.
- "Game sếu" là `src/data/sarus-migration-game.ts`; nguồn gốc của nó là chiến lược bảo tồn sếu và hướng dẫn loài của savingcranes.org, cùng bài báo VJS về củ năng.

| Chi tiết dùng trong chương                                                                                                                            | Nguồn                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Sếu cao 1,5–1,8 m, lông xám bạc, đầu và cổ trên không lông, da đỏ, chân đỏ hồng                                                                       | Firestore `seu-dau-do.identification`                                         |
| Sếu ăn củ năng kim, thực vật thuỷ sinh, hạt; cả côn trùng, ếch nhái, cá nhỏ. Ở Tràm Chim, củ năng là thức ăn chính, sếu dùng mỏ đào củ                | Firestore `seu-dau-do.dietDetails`; game sếu thẻ "Củ năng"                    |
| Sếu sống theo cặp lâu dài; cặp lâu năm vẫn múa cùng nhau (nhảy cao, dang cánh, cúi đầu, tung cỏ)                                                      | Firestore `seu-dau-do.facts` "Có điệu múa tán tỉnh nổi tiếng", `reproduction` |
| Tiếng kêu vang xa nhiều km; cặp sếu gọi nhau để nhận ra nhau                                                                                          | Firestore `seu-dau-do.facts` "Tiếng kêu vang xa"                              |
| Sếu quay lại là tín hiệu hệ sinh thái phục hồi; "đại sứ của đất ngập nước"                                                                            | Firestore `seu-dau-do.facts` "Biểu tượng của Tràm Chim"                       |
| **Sếu làm tổ ở đồng cỏ ngập nước bắc Campuchia, mùa khô bay về đồng bằng**                                                                            | Game sếu thẻ "Rời nơi làm tổ"                                                 |
| **1988: Tràm Chim có hơn 1.000 con sếu; gần đây không còn ghi nhận sếu hoang dã**                                                                     | Game sếu thẻ "Tràm Chim vắng sếu"                                             |
| Va chạm dây điện là một nguyên nhân khiến sếu chết                                                                                                    | Game sếu thẻ "Dây điện"; Firestore `threatCards`                              |
| Hoá chất phun trên ruộng có thể đầu độc sếu; hoá chất nông nghiệp làm giảm thức ăn                                                                    | Game sếu thẻ "Ruộng phun thuốc"; Firestore `threatCards`                      |
| Săn bắt và thu nhặt trứng làm giảm khả năng phục hồi quần thể                                                                                         | Firestore `seu-dau-do.threatCards`                                            |
| **Ở Phú Mỹ, người dân đan túi, nón từ cỏ bàng để có thu nhập mà vẫn giữ đồng cỏ cho sếu**                                                             | Game sếu thẻ "Cỏ bàng Phú Mỹ"                                                 |
| Cò ốc có mỏ hở, chuyên tách thịt ốc khỏi vỏ; ăn ốc bươu vàng, giúp bảo vệ mùa màng không cần thuốc hoá học; thuốc trừ sâu ảnh hưởng sức khoẻ cò ốc    | Firestore `co-oc.facts`, `dietDetails`, `threatCards`                         |
| Cò ốc xuất hiện nhiều khi nước lên, gắn với mùa nước nổi                                                                                              | Firestore `co-oc.facts` "Chuyên gia dự báo mùa nước nổi"                      |
| Gà lôi nước có ngón chân rất dài để đi trên lá sen, súng; chim bố ấp trứng, mang con dưới cánh; mất thực vật thuỷ sinh là mất nơi kiếm ăn và làm tổ   | Firestore `ga-loi-nuoc-an-do.facts`, `reproduction`, `threatCards`            |
| Giang sen trông như chim trắng khi đứng, dang cánh mới lộ lông hồng; dò mồi bằng cảm nhận trong nước đục; làm tổ tập thể trên cây cao trong rừng tràm | Firestore `giang-sen.facts`, `habitatDetails`                                 |
| Trích cồ đầu xám, thân xanh tím, mỏ và chân đỏ; ăn thực vật thuỷ sinh, hạt, côn trùng; mùa sinh sản khoảng tháng 2–6; có vũ điệu tán tỉnh             | Firestore `trich-co.identification`, `dietDetails`, `reproduction`, `facts`   |
| Bồ nông dùng túi họng xúc cá như cái vợt; săn theo nhóm, dồn cá vào vùng nước cạn; làm tổ trên cây cao gần nước; đe doạ do xáo trộn nơi làm tổ        | Firestore `bo-nong-chan-xam.facts`, `reproduction`, `threatCards`             |

**Phần hư cấu (được phép, và người chơi được biết đâu là hư cấu):**

- Tính cách, tên gọi và hoàn cảnh của người trong xóm.
- Chi tiết chú Tư giăng lưới. Riêng săn bắt chim là đe doạ có nguồn.
- **Cặp sếu bay về Tràm Chim trong truyện.** Ngoài đời, nơi này gần đây không còn ghi nhận sếu hoang dã. Cuối chương có thẻ "Ngoài đời thật" nói rõ điều này (mục 5, kết chương).

## 3. Bản đồ và khu vực

Mỗi khu là một tấm nền vẽ sẵn, kèm lưới va chạm dạng chuỗi ký tự như bản đồ M1. Chuyển khu bằng lối đi ở mép bản đồ.

| Khu                           | Nội dung                                                                                                           | Điểm tương tác                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| **A. Nhà ông ngoại và vườn**  | Nhà vườn miền Tây, hiên có võng, ao nhỏ, bờ dừa, xuồng ba lá                                                       | Ông ngoại (trên võng), gác xép (cuốn sổ), ao (4 ô trồng súng và sen), cổng ra bờ kênh           |
| **B. Bờ kênh và ruộng cô Ba** | Ruộng lúa ngập nước, bờ đất, chòi canh ruộng                                                                       | Cô Ba, vỏ ốc rỗng (manh mối), đàn cò ốc, cây giống súng và sen ở mé kênh, lối sang đồng năng    |
| **C. Đồng năng Tràm Chim**    | Đồng cỏ năng ngập nước, rừng tràm, khu cây làm tổ (giang sen, bồ nông), hồ cạn, trạm kiểm lâm, hàng cột điện ở rìa | Chị Mai (trạm), lưới bẫy chim, xuồng của chú Tư, đàn bồ nông, con sếu đứng một mình, 3 điểm thả |

Khu cây làm tổ trong khu C có **vòng giới hạn**. Bước vào vòng đó thì chim rời tổ: khoảnh khắc chụp ảnh bị khoá tới lần chơi sau, và sổ tay ghi lại bài học (mục 6).

## 4. Nhân vật chương 1

| Nhân vật                                            | Tính cách, giọng nói                                                                                                                                                                               | Cách xưng hô                                                                     |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Út** (người chơi)                                 | Học sinh thành phố, lanh, hay đùa, dính điện thoại. Nói ngắn, đôi khi dùng từ của người trẻ                                                                                                        | Gọi "ông ngoại / ngoại", "cô Ba", "chú Tư", "chị Mai". Nói với Edi: "mình – Edi" |
| **Ông ngoại** (tên Năm, nên xóm gọi là "ông Năm")   | Nguyên kiểm lâm Tràm Chim, đang bó bột chân, nằm võng. Giọng miền Tây ấm, hay kể chuyện xưa, hay pha trò, không giảng bài. Thương sếu tới mức nhắc tới là nghẹn                                    | Gọi Út là "con", "Út"; gọi chú Tư là "thằng Tư" theo kiểu thân như con cháu      |
| **Edi** (tinh linh dẫn đường, dùng linh vật Eneden) | Sinh ra từ mực trong cuốn sổ, chỉ Út thấy được. Lanh lợi, tò mò, nói thầm. Thích đặt câu hỏi gợi ý hơn là nói thẳng đáp án                                                                         | Xưng "Edi", gọi "Út"                                                             |
| **Cô Ba**                                           | Nông dân trồng lúa, nóng tính mà tốt bụng, nói to, mau giận mau cười                                                                                                                               | Xưng "cô", gọi "con"                                                             |
| **Chú Tư**                                          | Hàng xóm, gầy, ít nói. Hồi nhỏ chèo xuồng chở ông ngoại đi tuần, từng nằm trong đám năng coi sếu múa. Giờ nợ nần, con gái (Thảo, lớp 9) sắp thi lên cấp ba. Không xấu, chỉ đang bí đường và xấu hổ | Xưng "chú", gọi "con"; gọi ông ngoại là "chú Năm"                                |
| **Chị Mai**                                         | Cán bộ trạm kiểm lâm, nghiêm túc nhưng ấm áp, mệt vì thiếu người                                                                                                                                   | Xưng "chị", gọi "em"                                                             |
| **Sếu (cặp)**                                       | Bạn đồng hành. Một con dưỡng thương ở trạm, con kia đứng một mình ngoài đồng ngước cổ gọi. Không nói tiếng người: tiếng gọi được vẽ thành sóng mực trên trời, không cần âm thanh                   | —                                                                                |

**Quy tắc thoại:**

- Mỗi khung tối đa 2 câu, khoảng 25 từ.
- Con vật không nói tiếng người. Edi gợi ý bằng câu hỏi.
- Mọi thông tin về loài trong thoại phải có trong mục 2.
- Ghi chú biểu cảm trong ngoặc vuông, ví dụ `[cười]`, chỉ ra chân dung nào cần dùng.

## 5. Kịch bản

Cách đọc: `mã` **Người nói** [biểu cảm]: "thoại". Dòng _nghiêng_ là mô tả hành động. Lựa chọn của người chơi đánh dấu ▸.

### Mở đầu: "Cuốn sổ trên gác" (khoảng 2 phút, khu A)

_Màn mở: xuồng chở Út chạy trên kênh, hai bên là lục bình và dừa nước. Chữ "Đồng Tháp" đóng xuống như con dấu sổ tay. Xuồng cập bến nhà ông ngoại. Ông nằm võng ngoài hiên, chân bó bột, tay cầm cái điện thoại cục gạch._

- `c1.intro.01` **Út** [mệt]: "Ngoại ơi, con về rồi nè! Đi xuồng muốn say luôn á."
- `c1.intro.02` **Ông ngoại** [cười]: "Út đó hả! Lại đây ngoại coi… Trời đất, lớn bộn rồi mà vẫn ốm nhom."
- `c1.intro.03` **Út**: "Ngoại sao vậy? Mẹ nói ngoại té mà đâu có nói bó bột cả cái chân vầy."
- `c1.intro.04` **Ông ngoại** [ngượng]: "Thì leo cây hái dừa, tưởng mình còn hai mươi tuổi. Nằm đây cả tháng, buồn muốn chết."
- `c1.intro.05` **Út**: "Ở đây có wifi hông ngoại?"
- `c1.intro.06` **Ông ngoại** [cười lớn]: "Có gió, có muỗi, có ếch. Wifi thì… để ngoại hỏi con ếch coi."
- `c1.intro.07` **Ông ngoại**: "Nè, lên gác lấy giùm ngoại cuốn sổ bìa nâu. Lâu lắm rồi ngoại không giở ra."

_Hướng dẫn: đi bằng WASD hoặc joystick tới cái thang, giữ E (hoặc nút bàn tay) để leo lên gác xép. Gác xép là một màn riêng, tối, chỉ có nắng lọt qua ô cửa sổ. Út phải tự lục tìm: kệ gỗ có cái nón kiểm lâm cũ và cặp ống nhòm, mấy thùng gỗ toàn giấy báo cũ; cuốn sổ nằm trong cái rương (không có dấu "!" chỉ chỗ)._

_Mở sổ: các trang vẽ tay bằng mực, mỗi trang một loài chim. Trang sếu đầu đỏ có hai dòng chữ của ông, nét chữ khác nhau._

- `c1.intro.08` **Sổ tay** (chữ ông, nét chắc): _"1988. Đồng Tràm Chim: hơn 1.000 con. Sáng nào cũng nghe kêu."_
- `c1.intro.09` **Sổ tay** (chữ ông, nét run): _"Lâu lắm không thấy về."_

_Mực trên trang sếu sáng lên, xoáy thành một con nai nhỏ đội nón lá, quấn khăn rằn. Edi nhìn Út, Út nhìn Edi._

- `c1.intro.10` **Edi** [ngạc nhiên]: "Ơ… Út thấy được Edi hả? Hổng ai thấy Edi lâu lắm rồi."
- `c1.intro.11` **Út** [sốc]: "Con… con nai biết nói?! Mình bị say xuồng thiệt rồi."
- `c1.intro.12` **Edi** [cười]: "Edi ở trong cuốn sổ này từ hồi ông Năm còn đi tuần. Mỗi trang là một người bạn ông từng gặp ngoài đồng."
- `c1.intro.13` **Edi** [buồn]: "Mà mấy trang này đang phai dần. Bạn nào lâu không ai thấy lại là mực nhạt đi."
- `c1.intro.14` **Edi** [quyết tâm]: "Út đi tìm lại tụi nó với Edi nha? Bắt đầu từ trang sếu, trang ông thương nhất."

▸ `c1.intro.c1` "Ờ… được. Mà đừng nói với ai là mình nói chuyện với nai nha."
▸ `c1.intro.c2` "Nghe hơi điên… nhưng nghỉ hè cũng chán. Đi!"

_Cả hai lựa chọn dẫn tới cùng một kết quả: cảnh trên gác kết thúc, Edi bắt đầu bay theo Út._

_Út leo xuống, mang sổ ra hiên nói chuyện với ông (cảnh `intro-grandpa`). Ông ngoại không thấy Edi; Edi núp sau lưng Út. Lối ra ruộng cô Ba mở sau cảnh này._

- `c1.intro.15` **Ông ngoại** [xúc động]: "Con đọc tới trang sếu rồi hả… Hồi đó sáng nào ngoại cũng nghe tụi nó kêu vang ngoài đồng."
- `c1.intro.16` **Ông ngoại**: "Tiếng sếu xa cả mấy cây số còn nghe. Vậy mà mấy năm nay, đồng im re."
- `c1.intro.17` **Út**: "Tụi nó đi đâu hết vậy ngoại?"
- `c1.intro.18` **Ông ngoại** [trầm ngâm]: "Đi đâu hả… Con ra đồng thử coi, rồi về nói ngoại nghe. Ra ruộng cô Ba trước, ngoài đó nhiều chim lắm."

_Sổ hiện mục tiêu: "Tìm loài chim có chiếc mỏ hở."_

### Nhiệm vụ 1: "Chiếc mỏ hở" (khoảng 3 phút, khu B, loài: cò ốc)

_Cô Ba đứng trên bờ ruộng, đeo bình xịt sau lưng, mặt hằm hằm._

- `c1.q1.01` **Cô Ba** [giận]: "Út hả? Về hồi nào vậy con? Mà khoan, lại coi nè, coi cái ruộng của cô!"
- `c1.q1.02` **Cô Ba**: "Ốc bươu vàng nó cắn lúa tan hoang. Chiều nay cô xịt thuốc hết, cho tụi nó biết tay!"
- `c1.q1.03` **Edi** (thì thầm): "Út nhìn dưới chân kìa. Vỏ ốc rỗng nằm đầy bờ ruộng…"

_Manh mối: giữ nút để xem vỏ ốc._

- `c1.q1.04` **Sổ tay**: _"Vỏ còn nguyên, mà ruột sạch trơn. Ai ăn khéo dữ vậy?"_
- `c1.q1.05` **Edi**: "Đằng kia có một đàn chim trắng xám đang lội ruộng. Đi khẽ thôi, chạy ầm là tụi nó bay mất."

_Gameplay: đi khẽ (Shift hoặc đẩy joystick nhẹ) lại gần đàn cò ốc, chờ một con kẹp ốc, giữ nút để chụp ảnh hành vi "đang tách vỏ ốc". Nếu chạy, đàn bay sang góc ruộng khác; đứng yên một lúc thì đàn quay lại._

- `c1.q1.06` **Út** (xem ảnh): "Ủa, cái mỏ gì kỳ vậy, khép không kín luôn."
- `c1.q1.07` **Edi** [hào hứng]: "Đúng rồi! Có khe hở ở giữa. Út đoán coi khe đó để làm gì?"
- `c1.q1.08` **Sổ tay** (trang cò ốc hiện màu): _"Cò ốc. Mỏ hở giúp kẹp và tách thịt ốc ra khỏi vỏ. Món khoái nhất: ốc bươu vàng."_

_Quay lại gặp cô Ba._

▸ `c1.q1.c1` **Cho cô xem ảnh và trang sổ**

- `c1.q1.09` **Út**: "Cô Ba coi nè. Mấy con cò này đang ăn ốc giùm cô đó."
- `c1.q1.10` **Cô Ba** [ngạc nhiên]: "Trời đất… Cô cứ tưởng tụi nó xuống phá lúa!"
- `c1.q1.11` **Edi**: "Thuốc xịt xuống thì cò ốc cũng bị ảnh hưởng luôn đó Út."
- `c1.q1.12` **Út**: "Cô mà xịt thuốc, tụi cò cũng bệnh luôn. Mai mốt ai ăn ốc cho cô?"
- `c1.q1.13` **Cô Ba** [cười]: "Ờ ha… Vậy thôi, để mấy ông cò làm việc. Cô bớt xịt, đỡ tiền thuốc luôn!"
- _Đặt cờ `coBa.lessSpray = true`._

▸ `c1.q1.c2` **"Cô đừng xịt! Thuốc độc lắm đó!"**

- `c1.q1.14` **Cô Ba** [khó chịu]: "Không xịt thì lấy gì ăn? Con nít thành phố biết gì ruộng nương."
- `c1.q1.15` **Edi** (thì thầm): "Hình như cô cần thấy tận mắt mới tin… Út cho cô coi ảnh thử?"
- _Quay lại lựa chọn ▸ `c1.q1.c1`._

**Thẻ kiến thức:**

- Cò ốc là "chiến binh diệt ốc" của đồng ruộng, giúp bảo vệ mùa màng mà không cần thuốc hoá học.
- Thuốc trừ sâu ảnh hưởng tới sức khoẻ của cò ốc.

- `c1.q1.16` **Cô Ba**: "Mà nè, ao nhà ông Năm khô queo mấy năm nay rồi đó. Hồi trước đẹp lắm."

_Sổ hiện mục tiêu: "Ao nhà ngoại cạn trơ, chẳng có chim nào ghé."_

### Nhiệm vụ 2: "Đi trên mặt nước" (khoảng 2 phút, khu A, loài: gà lôi nước Ấn Độ)

- `c1.q2.01` **Ông ngoại** [nhớ lại]: "Cái ao đó hồi trước đầy súng với sen. Có con chim chân dài ngoằng, đi trên lá sen như đi trên mặt nước."
- `c1.q2.02` **Út**: "Đi trên mặt nước? Ngoại xạo con hả?"
- `c1.q2.03` **Ông ngoại** [cười]: "Ngoại mà xạo thì cái chân này lành liền! Mé kênh còn mấy bụi súng, con nhổ vài cây giống về trồng thử."

_Gameplay: lấy cây giống súng và sen ở mé kênh (khu B), trồng vào 4 ô trong ao. Mỗi ô trồng xong là ao trong lên một chút. Đây là phần giới thiệu cơ chế vườn._

_Trong game: 4 bụi (2 súng, 2 sen) ở mé kênh khu B, mỗi bụi giữ E để nhổ một cây giống; huy hiệu "Cây giống" đếm số đang cầm. 4 ô đất quanh ao khu A, giữ E để trồng; trồng ô cuối thì câu `q2.04` tự chạy._

- `c1.q2.04` **Edi**: "Có lá nổi rồi nè. Giờ mình ngồi im chờ thử nha."

_Thời gian trong game trôi qua: ông ngoại kể chuyện hồi đi tuần, màn hình chuyển chiều. Một con chim lông nâu đồng, đầu xanh lục bước ra trên lá súng._

_Trong game: đứng yên trong vòng quanh ao khoảng 6 giây (đi là thanh chờ tụt nhanh). Trời ngả chiều dần; được nửa chừng thì con chim rời bụi cỏ góc ao bước ra lá súng, đủ thì cảnh `q2-jacana` chạy. Chạy ầm lại gần thì nó chui vô bụi cỏ, đứng yên một lúc nó ra lại._

- `c1.q2.05` **Út** [há hốc]: "Ơ… nó đi trên lá thiệt kìa!"
- `c1.q2.06` **Edi** [cười]: "Nhìn mấy ngón chân dài chưa! Như mang giày trượt tuyết vậy."

_Gameplay: chụp ảnh hành vi "đi trên lá súng"._

- `c1.q2.07` **Sổ tay** (trang gà lôi nước hiện màu; cảnh `q2-snap`, chỉ chạy sau khi chụp được con chim đang ở trên lá súng): _"Gà lôi nước Ấn Độ. Ngón chân rất dài, chia đều sức nặng trên lá sen, lá súng. Ao mất cây thuỷ sinh là chim mất chỗ kiếm ăn, chỗ làm tổ."_
- `c1.q2.08` **Ông ngoại** (khi Út đưa ảnh): "Đó! Ngoại nói có sai đâu. Mà con biết hông, ở loài này chim bố mới là đứa ấp trứng, giữ con."
- `c1.q2.09` **Út**: "Ủa, ba nuôi con hả? Cũng dễ thương ghê."

_Ẩn, để chơi lại: quay về ao lúc vắng người, đứng yên thật lâu thì có thể chụp khoảnh khắc "chim bố che con dưới cánh" (mục 6)._

- `c1.q2.10` **Ông ngoại**: "Mai con ra đồng năng Tràm Chim coi. Hỏi con Mai ở trạm, nói cháu ông Năm là nó biết."

_Sổ hiện mục tiêu: "Đi tới đồng năng Tràm Chim."_

### Nhiệm vụ 3: "Lưới trong đồng năng" (khoảng 4 phút, khu C, loài: trích cồ, giang sen, bồ nông)

_Đồng năng mênh mông, rừng tràm xa xa. Một đàn bồ nông đậu trên ngọn cây cao._

- `c1.q3.01` **Edi** [phấn khích]: "Wow… rộng ghê chưa! Nhưng mà Út để ý không, sao im quá vậy…"
- `c1.q3.02` **Edi** (khi Út lại gần khu cây làm tổ): "Khoan! Chỗ đó tụi chim đang làm tổ. Mình đứng ngoài ngó thôi, lại gần là tụi nó bỏ tổ đó."

_Gameplay: trong đồng năng có 3 tấm **lưới tàng hình** ẩn, lại gần mới thấy. Giữ nút để gỡ (cơ chế bẫy của M1). Tấm thứ hai có một con trích cồ mắc lưới, cánh vướng chặt._

- `c1.q3.03` **Út** [hoảng]: "Edi! Có con chim kẹt nè, lông xanh tím, mỏ đỏ chét."
- `c1.q3.04` **Edi**: "Trích cồ đó. Gỡ nhẹ nhẹ thôi… rồi mình đưa bạn ấy về trạm chị Mai cho chắc."

_Gỡ xong, con trích cồ đi theo Út (cơ chế hộ tống của M1) về trạm kiểm lâm._

- `c1.q3.05` **Chị Mai** [mệt]: "Em là cháu ông Năm hả? Trời, lại lưới nữa… Tuần này chị gỡ năm tấm rồi."
- `c1.q3.06` **Chị Mai**: "Em phụ chị cho nó ăn nha. Trích cồ ăn gì, em biết hông?"

_Gameplay: chọn thức ăn (một lựa chọn trong hội thoại). Đáp án đúng: thực vật thuỷ sinh, hạt, côn trùng (Firestore `trich-co.dietDetails`). Chọn sai thì chị Mai nhắc rồi cho chọn lại._

▸ `c1.q3.f1` "Bánh ngọt với nước ngọt."

▸ `c1.q3.f2` "Cây cỏ dưới nước, hạt, với mấy con sâu bọ nhỏ." (đúng)

▸ `c1.q3.f3` "Mì gói trụng sơ."

- `c1.q3.fw` **Chị Mai** [nghiêm] (khi sai): "Hông được đâu em, đồ ăn của người đâu hợp với chim hoang dã. Mở sổ coi lại trang trích cồ thử."

- `c1.q3.07` **Chị Mai** (khi đúng): "Giỏi! Nó ăn cả cây cỏ dưới nước lẫn mấy con sâu bọ nhỏ. Để chị giữ nó vài bữa rồi thả."

**Ảnh không bắt buộc trong đồng năng** (đi khẽ, đứng ngoài vòng giới hạn). Chụp được thì trang loài trong sổ tô màu lại, kèm một dòng ghi chép cũ của ông:

- `c1.q3.n1` **Sổ tay** (chụp đàn bồ nông trên cây làm tổ): _"Bồ nông chân xám. Cái túi da dưới mỏ xúc cá như cái vợt. Làm tổ trên cây cao gần nước: đứng xa mà ngó."_
- `c1.q3.n2` **Sổ tay** (chụp giang sen ở hồ cạn): _"Giang sen. Đứng thì tưởng chim trắng, dang cánh mới lộ lông hồng. Mò mồi bằng mỏ trong nước đục."_

_Manh mối: ở mép đồng, một chiếc xuồng ba lá buộc vào gốc tràm. Giữ nút để xem bên trong._

- `c1.q3.08` **Sổ tay**: _"Một cuộn lưới cước còn mới. Một cái giỏ tre."_
- `c1.q3.09` **Sổ tay**: _"Một cuốn tập học trò ướt mép, đề tên: Lê Thị Thảo, lớp 9A."_
- `c1.q3.10` **Edi** [lặng]: "Út ơi… có người tới kìa."

_Một người đàn ông gầy lội ra từ đám năng, vai vác một cuộn lưới khác. Thấy Út, ông khựng lại._

- `c1.q3.11` **Chú Tư** [giật mình]: "Đứa nào đó? Đi chỗ khác chơi, đồng này không phải chỗ con nít."
- `c1.q3.12` **Út**: "Chú… chú là người giăng lưới hả?"
- `c1.q3.13` **Chú Tư** [nheo mắt]: "Khoan… Con cháu chú Năm phải hông? Cái mặt y chang ổng hồi trẻ."
- `c1.q3.14` **Chú Tư** [quay đi]: "Đừng nói với ổng nghen con. Chú… chú lạy con."
- `c1.q3.15` **Út**: "Chú biết ngoại con hả?"
- `c1.q3.16` **Chú Tư** [ngồi xuống mé xuồng]: "Biết chứ. Hồi chú bằng tuổi con, chú chèo xuồng chở ổng đi tuần khắp đồng này."
- `c1.q3.17` **Chú Tư** [nhớ lại, mắt sáng lên]: "Có bữa hai chú cháu nằm im trong đám năng, coi sếu múa tới tối mịt. Ổng nói: Tư, mày nhớ cảnh này cho kỹ."
- `c1.q3.18` **Chú Tư** [nghẹn]: "Giờ chú lại đi giăng lưới ngay trên đồng đó. Chú cũng hổng biết mình thành ra vầy từ hồi nào."
- `c1.q3.19` **Út**: "Sao chú lại làm vậy?"
- `c1.q3.20` **Chú Tư**: "Lúa mất mùa hai vụ, nợ đầu nợ đuôi. Con Thảo nhà chú sắp thi lên cấp ba… nó học giỏi lắm con."
- `c1.q3.21` **Chú Tư** [cúi đầu]: "Quán ngoài chợ mua chim. Chú bán được đồng nào hay đồng nấy. Chú biết là không phải…"
- `c1.q3.22` **Edi** (thì thầm, giọng run): "Út… Edi không biết nên làm sao nữa."

**Lựa chọn lớn:**

▸ `c1.q3.cA` **"Con xin lỗi chú… nhưng con phải báo kiểm lâm."**

- `c1.q3.A1` _Út gọi chị Mai. Chị tới, thu hai cuộn lưới, ghi biên bản._
- `c1.q3.A2` **Chị Mai** [nghiêm]: "Anh Tư, lưới này em phải thu. Bẫy chim là vi phạm, anh biết mà."
- `c1.q3.A3` **Chú Tư** [lặng thinh, nhìn Út một lúc lâu]: "…Ờ. Con làm đúng rồi."
- `c1.q3.A4` _Chú Tư chống xuồng đi. Cuốn tập của Thảo vẫn nằm trong xuồng._
- `c1.q3.A5` **Edi** [buồn]: "Đồng sạch lưới rồi… Mà sao Edi thấy nặng lòng quá Út."
- _Đặt cờ `tu.reported`._

▸ `c1.q3.cB` **"…Con không thấy gì hết."** (bỏ qua)

- `c1.q3.B1` **Chú Tư** [nhẹ người, rồi xấu hổ]: "Cảm ơn con… Thôi con về đi."
- `c1.q3.B2` _Chuyển cảnh sáng hôm sau. Đồng năng có hai tấm lưới mới. Trong một tấm, con giang sen đã yếu lả._
- `c1.q3.B3` **Edi** [buồn]: "Mình làm ngơ thì lưới đâu có tự biến mất, Út…"
- `c1.q3.B4` **Chú Tư** (đứng ở mé xuồng, không dám nhìn): "Con quay lại chi nữa…"
- _Đặt cờ `tu.ignoredOnce`. Người chơi chọn lại giữa ▸ `cA` và ▸ `cC`._

▸ `c1.q3.cC` **"Chú về nhà gặp ngoại con với. Mình nói chuyện đàng hoàng."**

- `c1.q3.C1` **Chú Tư** [hoảng]: "Gặp chú Năm hả? Chú… chú đâu còn mặt mũi."
- `c1.q3.C2` **Út**: "Ngoại con nói đồng này giờ im re. Ngoại buồn lắm, chắc ngoại cũng nhớ chú."
- `c1.q3.C3` _Chuyển cảnh: hiên nhà ông ngoại, chiều. Chú Tư đứng ở bậc thềm, tay vò cái nón._
- `c1.q3.C4` **Ông ngoại** [ngồi dậy trên võng]: "Thằng Tư… Mầy ốm nhom vậy con."
- `c1.q3.C5` **Chú Tư** [khóc]: "Chú Năm… con xin lỗi chú. Con giăng lưới ngoài đồng, chỗ hồi xưa chú dắt con đi coi sếu."
- `c1.q3.C6` **Ông ngoại** [im lâu, rồi thở dài]: "Lưới thì phải nộp cho kiểm lâm. Cái đó không bàn, Tư."
- `c1.q3.C7` **Ông ngoại**: "Còn chuyện cơm áo… để tao tính với con Mai. Đâu phải mình mầy gánh."
- `c1.q3.C8` **Ông ngoại**: "Ở Phú Mỹ người ta đan túi, đan nón bằng cỏ bàng, có tiền mà vẫn giữ được đồng cho sếu. Mình học được mà."
- `c1.q3.C9` **Chị Mai** (tới sau, nghe chuyện): "Trạm đang thiếu người chèo xuồng rành đồng. Anh Tư chịu thì em xin cho anh đưa khách ngắm chim."
- `c1.q3.C10` **Chú Tư** [ngập ngừng, rồi cười méo]: "Chú… còn chèo được hông ta. Mấy chục năm rồi."
- `c1.q3.C11` **Ông ngoại** [cười]: "Mầy chèo giỏi nhất xóm mà. Tay mầy quên chứ cái xuồng đâu có quên."
- `c1.q3.C12` _Chú Tư đưa hai cuộn lưới cho chị Mai._
- _Đặt cờ `tu.reported` và `tu.newJob`._

**Lưu ý thiết kế:**

- Cả ▸A và ▸C đều nộp lưới cho kiểm lâm, nên game không bao giờ dạy rằng che giấu hành vi phạm luật là được. ▸B luôn dẫn tới hậu quả và buộc người chơi chọn lại.
- Khác biệt nằm ở chỗ có lo chuyện sinh kế hay không. Điều đó ảnh hưởng tới phần kết của cả game (mục 7).

**Thẻ kiến thức:**

- Săn bắt và thu nhặt trứng làm giảm khả năng phục hồi của quần thể sếu.
- Đến gần nơi làm tổ làm giảm tỉ lệ sinh sản thành công của bồ nông.
- Gặp bẫy, săn bắt hay buôn bán động vật hoang dã: gọi **1800 1522** (miễn phí).

### Nhiệm vụ 4 và cao trào: "Tiếng gọi bạn đời" (khoảng 3 phút, khu C, loài: sếu đầu đỏ)

_Trong trạm, chị Mai dẫn Út ra chuồng phía sau. Một con chim xám bạc cao lêu khêu, đầu đỏ, một bên cánh băng trắng._

- `c1.q4.01` **Út** [há hốc]: "Ơ… sếu! Con sếu thiệt kìa Edi!"
- `c1.q4.02` **Edi** [run run]: "Trang sếu trong sổ… đang ấm lên."
- `c1.q4.03` **Chị Mai**: "Mấy năm rồi trạm không ghi nhận con sếu hoang dã nào. Vậy mà mùa khô này có một cặp bay về."
- `c1.q4.04` **Chị Mai**: "Tụi nó làm tổ ở đồng cỏ bên bắc Campuchia, mùa khô mới bay về đồng bằng mình kiếm ăn."
- `c1.q4.05` **Chị Mai** [buồn]: "Con này va dây điện ở rìa đồng. Bạn đời của nó chiều nào cũng đứng ngoài kia, ngước cổ gọi."
- `c1.q4.06` **Edi**: "Sếu sống theo cặp nhiều năm lắm. Tụi nó gọi nhau để nhận ra nhau đó Út."
- `c1.q4.07` **Út**: "Vậy… mình thả nó ra được không chị?"
- `c1.q4.08` **Chị Mai**: "Cánh nó lành rồi. Nhưng thả ra mà đồng không đủ ăn, hay lại va dây điện, thì cũng như không."

_Gameplay: ra đồng năng. Con sếu còn lại đứng một mình, ngước cổ; tiếng gọi vẽ thành sóng mực trên trời. Đi khẽ lại gần, chụp ảnh thường._

- `c1.q4.09` **Edi** (thì thầm): "Nó gọi hoài vậy đó… Tiếng sếu vang xa mấy cây số lận."

**Chuẩn bị nơi thả.** Sổ hiện danh sách 3 việc, đây là phần tổng hợp bài học của chương:

1. **Đồng không còn lưới.** Hoàn thành ở nhiệm vụ 3.
2. **Củ năng không bị nhiễm thuốc.** Cô Ba đã bớt xịt (cờ `coBa.lessSpray`). Khi xong, có thể chụp ảnh hành vi "đang đào củ năng":
   - `c1.q4.10` **Edi**: "Nhìn kìa, nó dùng mỏ đào củ năng lên ăn. Ở đây củ năng là món chính của sếu đó."
3. **Chọn bãi thả.** Bản đồ hiện 3 điểm. Hai điểm gần hàng cột điện:
   - `c1.q4.11` **Edi** (nếu chọn điểm gần cột điện): "Khoan Út… thấy hàng dây điện đằng kia hông? Con sếu bị thương vì cái đó mà."
   - `c1.q4.12` **Chị Mai** (khi chọn đúng): "Chỗ này được. Rộng, nhiều năng, xa dây điện."

**Cao trào** (phân cảnh, có nút bỏ qua, tôn trọng chế độ giảm chuyển động):

_Nếu có cờ `tu.newJob`: chú Tư chèo xuồng chở chị Mai, Út và cái lồng ra bãi thả. Nếu không: chị Mai tự chèo, còn chú Tư đứng xa trên bờ đê nhìn theo._

- `c1.q4.13` **Chị Mai**: "Rồi. Em mở cửa lồng đi."
- `c1.q4.14` _Cửa lồng mở. Con sếu bước ra, ngập ngừng, ngước cổ gọi. Ngoài xa, con kia quay đầu, gọi đáp lại. Hai làn sóng mực gặp nhau trên trời._
- `c1.q4.15` _Hai con chạy lại gần nhau, rồi **múa**: nhảy cao, dang cánh, cúi đầu, tung cỏ lên trời._
- _Màn hình dừng ở khung ngắm. Người chơi bấm chụp **khoảnh khắc "điệu múa"**._
- `c1.q4.16` **Edi** [nghẹn]: "Cặp sếu lâu năm vẫn múa với nhau đó Út. Như là… nhắc nhau rằng mình vẫn còn ở đây."
- `c1.q4.17` **Chị Mai** [mắt đỏ]: "Sếu chỉ ở lại những nơi nước còn sạch, thức ăn còn nhiều. Tụi nó về là đồng mình đang khoẻ lên đó em."
- `c1.q4.18` **Chú Tư** (nếu có `tu.newJob`) [nhìn đăm đăm, giọng khàn]: "Mấy chục năm rồi… chú mới thấy lại."
- `c1.q4.19` **Chú Tư** (nếu có `tu.newJob`) [lau mắt, cười]: "Mai mốt chú chở khách ra coi. Mà ai lội vô đám năng phá tụi nó là chú la à nghen."
- _Nếu chỉ có `tu.reported`:_
  - `c1.q4.20` _Trên bờ đê xa, chú Tư đứng nhìn một lúc rồi quay đi._
  - `c1.q4.21` **Edi** [lặng]: "Chú Tư cũng thấy rồi đó… Không biết giờ chú sống sao ta."

### Kết chương (khoảng 2 phút, khu A)

_Chiều tối. Út chạy về, đưa điện thoại cho ông ngoại xem ảnh._

- `c1.end.01` **Út** [hớn hở]: "Ngoại! Ngoại coi nè!"
- `c1.end.02` **Ông ngoại** [im lặng lâu, tay run]: "Đúng là sếu rồi… Còn múa nữa…"
- `c1.end.03` **Ông ngoại** [nghẹn]: "Ngoại tưởng tới lúc nhắm mắt cũng không được thấy lại."
- `c1.end.04` **Út**: "Ngoại đừng khóc mà… Con còn đi tìm mấy trang khác nữa."
- `c1.end.05` **Ông ngoại** [cười, quẹt nước mắt]: "Ai khóc đâu, khói nhang đó chớ."

_Trang sếu trong sổ được tô màu lại, đóng con dấu "Đồng Tháp". Edi cầm bút viết thêm một dòng dưới dòng chữ cũ của ông._

- `c1.end.06` **Sổ tay** (chữ Edi, nghiêng nghiêng): _"Mùa khô năm nay: một cặp. Đã thấy múa."_
- `c1.end.07` **Edi** [hạnh phúc]: "Trang đầu tiên ấm lại rồi. Cảm ơn Út nha."

**Thẻ "Ngoài đời thật"** (bắt buộc, hiện sau phân cảnh, có nút "Đọc thêm" sang `/animal/seu-dau-do`):

- `c1.end.real.01` _"Năm 1988, Tràm Chim có hơn 1.000 con sếu đầu đỏ. Gần đây, nơi này không còn ghi nhận sếu hoang dã."_
- `c1.end.real.02` _"Cặp sếu trong truyện là điều ông Năm mong. Muốn nó thành thật, đồng cỏ năng phải còn, nước phải sạch, và không còn lưới hay dây điện chắn đường bay."_

**Vườn sau chương:**

- Ao có gà lôi nước đi trên lá súng.
- Nếu có `tu.newJob`: chú Tư chèo xuồng chở khách đi ngang vườn, đội nón cỏ bàng.
  - `c1.end.08` **Chú Tư** (vẫy tay): "Chú Năm ơi! Bữa nay chở được ba tốp khách rồi nè!"
- Mở thẻ chia sẻ khổ 9:16: "Bạn đồng hành chương 1: Sếu đầu đỏ".

**Gợi mở chương 2:** điện thoại cục gạch của ông ngoại reo.

- `c1.end.09` **Ông ngoại** (nghe máy, rồi quay sang): "Bạn cũ của ngoại dưới Cà Mau gọi. Út nè, hồi ngoại học khoá kiểm lâm dưới đó, có loài rái cá mũi lông, người ta tưởng tuyệt chủng rồi đó…"
- `c1.end.10` **Edi** [ngạc nhiên]: "Út ơi… trang rái cá đang sáng lên kìa!"
- Nguồn: `rai-ca-long-mui.facts` "Từng bị cho là tuyệt chủng".

## 6. Sổ tay: 6 loài, mỗi loài 3 ảnh

| Loài        | Ảnh thường                            | Ảnh hành vi                             | Khoảnh khắc                                                                                  |
| ----------- | ------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------- |
| Sếu đầu đỏ  | Con sếu đứng một mình gọi bạn         | Đang đào củ năng (cần `coBa.lessSpray`) | Điệu múa đoàn tụ (cao trào)                                                                  |
| Cò ốc       | Đàn cò trên ruộng                     | Đang tách vỏ ốc (đi khẽ, khu B)         | Cả đàn bay về khi nước lên. Chỉ có ở chế độ tự do, mùa nước nổi                              |
| Gà lôi nước | Đứng trên bờ ao                       | Đi trên lá súng (sau khi trồng ao)      | Chim bố che con dưới cánh (ao đủ 4 ô cây, đứng yên lâu, không chạy trong vườn)               |
| Giang sen   | Đứng trong nước, trông như chim trắng | Dò mồi bằng mỏ trong nước đục           | Dang cánh lộ lông hồng khi tự cất cánh bay đi kiếm ăn (buổi chiều, không làm nó sợ)          |
| Trích cồ    | Ở bụi lau sậy                         | Dùng mỏ kéo thực vật                    | Vũ điệu tán tỉnh. Chỉ trong mùa sinh sản (tháng 2–6, có nguồn) ở chế độ tự do                |
| Bồ nông     | Đậu trên cây gần nước                 | Túi họng xúc cá                         | Cả đàn dồn cá vào vùng nước cạn (hồ cạn khu C, cần ít nhất 3 con, không bước vào khu làm tổ) |

**Quy tắc chung:**

- Sổ tay luôn có dòng gợi ý điều kiện cho ảnh chưa chụp, ví dụ: _"Bồ nông hay săn theo nhóm… thử chờ ở hồ cạn?"_
- Bước vào khu làm tổ thì khoảnh khắc của giang sen và bồ nông bị khoá tới lần chơi sau. Sổ ghi: _"Lần sau mình đứng xa hơn nhé."_ Đây là bài học, không phải hình phạt.
- Mỗi trang sổ có link "Đọc thêm" sang `/animal/{slug}` và cộng tem Passport (dùng lại event sẵn có).

## 7. Cờ của chương và ảnh hưởng tới kết thúc game

| Cờ               | Đặt khi                 | Ảnh hưởng về sau                                                                                                                                                                                                                                                                                             |
| ---------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `coBa.lessSpray` | Nhiệm vụ 1, ▸`c1.q1.c1` | Cần để chụp sếu đào củ năng và để thả sếu. Chương 5: cô Ba bán "lúa có cò ốc" ở chợ                                                                                                                                                                                                                          |
| `tu.reported`    | ▸A hoặc ▸C              | Đồng năng sạch lưới                                                                                                                                                                                                                                                                                          |
| `tu.newJob`      | ▸C                      | Cao trào: chú Tư chèo xuồng ra bãi thả. Kết chương: chú chở khách ngang vườn. Kết thúc game: chú Tư là người đưa khách ngắm sếu, Thảo vào được cấp ba. Nếu chỉ có `tu.reported`: kết thúc ghi "thỉnh thoảng vẫn có lưới lạ ở rìa đồng", để dạy rằng phạt mà không có sinh kế thay thế thì vấn đề dễ quay lại |
| `tu.ignoredOnce` | ▸B (lần đầu)            | Sổ tay có một dòng tự nhắc. Không phạt                                                                                                                                                                                                                                                                       |
| `nest.disturbed` | Bước vào khu làm tổ     | Khoá khoảnh khắc giang sen và bồ nông tới lần chơi sau                                                                                                                                                                                                                                                       |

## 8. Danh sách asset và prompt mẫu

### Thông số chung

- Nhân vật và đạo cụ: nền trong suốt, WebP hoặc PNG.
  - Nhân vật vẽ trong ô 512×512, chân đặt ở giữa đáy. Út khoảng 3,2 đầu, người lớn khoảng 3,5–4 đầu.
  - Chân dung hội thoại 768×768.
- Bối cảnh **không** vẽ thành một tấm nền lớn cho cả khu (xem "Nền và đạo cụ"): game ráp khu từ tile mặt đất và đạo cụ rời theo bản đồ chữ trong `src/data/so-tay/world.ts`. **Không vẽ nhân vật, động vật hay chữ lên tile hay đạo cụ.**
- Upload qua CMS. Ô nào trống thì game dùng tạm ảnh giấy dựng đứng của M1.

### Đoạn mở đầu dùng chung cho mọi prompt (tiếng Anh cho model ảnh)

> Hand-painted watercolor illustration with soft dark-brown ink outlines (#3a2a1a), cozy storybook style, gentle and warm, 3/4 top-down view, Mekong Delta palette (young rice green, alluvial ochre, water-hyacinth lilac, lotus pink, boat-wood brown), soft light from the top-left, plain pure white background, no checkerboard, no text, no watermark, no signature.

Không thêm tên hoạ sĩ hay xưởng phim vào prompt. Với nền khu vực thì bỏ cụm "plain pure white background, no checkerboard".

**Đã chốt sau lượt thử đầu (2026-10-24):**

- **Bảng Út đã duyệt** (`characters/game/ut_bang-thiet-ke.png`). Từ nay mọi hình mới đều gắn bảng này làm ảnh tham chiếu và thêm câu: _"Use the attached approved sheet of Út as the style reference and match it exactly: same soft, pale watercolor, same thin brown ink line weight, same face construction, same saturation."_
- **Tỉ lệ:** Út giữ nét trẻ con, cao khoảng 3,2 đầu. Người lớn cao khoảng 3,5–4 đầu.
- **Nền trắng trơn**, không dùng "nền trong suốt". Lượt thử ông ngoại ra nền ca-rô bị vẽ cứng vào ảnh, không tách được.
- **Lớp cắt của Út:** đội tự cắt mỗi góc (trước, nghiêng, sau) thành 3 lớp: thân trên, chân trái, chân phải. Hông vẽ chồng lên nhau một chút. Góc nghiêng trái thì lật ngược góc nghiêng phải. Không cần AI vẽ mảnh rời.
- **Ông ngoại:** bó bột **chân trái** trong mọi hình; mũ thời trẻ **không phù hiệu**; đậm màu ngang bảng Út. Lượt thử đầu đậm hơn khoảng 25% và có một tư thế bó nhầm chân.

### Cắt tấm hình thành từng sprite

Ảnh gốc để trong `characters/game/`, đặt tên theo quy ước ở `characters/README.md` (`<nhân-vật>_<nội-dung>.png`, ví dụ `seu-dau-do_tu-the.png`).

`npm run sprites -- <tấm.png> <thư-mục-ra>` (script `scripts/sprite-sheet.ts`):

- Tấm nền trắng: nền được xoá từ mép vào. Phần trắng nằm trong viền mực (như vòng cổ sếu) được giữ. Khe giấy trắng kẹt giữa hai chân cũng được xoá.
- Tấm đã có nền trong suốt: chỉ lọc lớp mờ nhạt quanh hình.
- Mỗi hình ra một file `01.png`, `02.png`… theo thứ tự đọc, kèm `preview.jpg` đánh số và `boxes.json`.
- Hình vẽ dính nhau (như các chân dung chạm vai) sẽ bị gộp. Khi đó sửa `boxes.json`: chia khung và ghi tên file vào trường `file`, rồi chạy lại với `--boxes <boxes.json>`.
- Khung hoạt hình (như 4 khung múa của sếu) cần cùng cỡ và cùng đường chân: chia các khung đều nhau, cùng `y` và `height`, rồi chạy `--boxes <boxes.json> --mask`. `--mask` chỉ giữ những mảng hình chạm vào khung, nên bóng đổ hay bụi cỏ tách rời bị bỏ, còn khung vẫn giữ nguyên cỡ để các khung chồng khít lên nhau. Ví dụ: `characters/game/boxes/seu-dau-do_mua.json`.

**Sprite sếu đã cắt** (`public/images/games/so-tay/sprites/`, WebP):

| File                                                            | Nguồn                      | Dùng ở                                  |
| --------------------------------------------------------------- | -------------------------- | --------------------------------------- |
| `seu-dau-do_dung`, `_goi`, `_dao-cu-nang`, `_di`, `_vo-canh`    | `seu-dau-do_tu-the.png`    | Đứng, gọi bầy, đào củ năng, đi, vỗ cánh |
| `seu-dau-do_mua-1` … `_mua-4` (424×640, chung khung)            | `seu-dau-do_mua.png`       | Cảnh sếu múa cuối quest 4               |
| `seu-dau-do_bang-canh`, `_trong-long`, `dao-cu_long-van-chuyen` | `seu-dau-do_bi-thuong.png` | Quest 3: sếu bị thương, lồng vận chuyển |

**Người và các loài chim khác** (cắt bằng `npm run sprites`, rồi lấy khung đầu và vai làm chân dung cỡ tối đa 320px. Sprite chim được lật cho cùng quay sang phải; game tự lật lại khi chim đi sang trái):

| File                                                                                            | Nguồn                          | Dùng ở                                                                                                                               |
| ----------------------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `portraits/co-ba_gian`, `_kho-chiu`, `_ngac-nhien`, `_cuoi`; `sprites/co-ba_dung`               | `co-ba_bieu-cam.png`           | Hội thoại quest 1; cô Ba đứng ngoài ruộng                                                                                            |
| `portraits/chu-tu_giat-minh`, `_xau-ho`, `_nho-lai`, `_khoc`, `_cuoi-meo`, `_vay-tay`           | `chu-tu_bang-thiet-ke.png`     | Hội thoại quest 3–4. "Nghẹn" dùng chung hình xấu hổ (mắt ngấn nước). Các chân dung vẽ chạm vai nhau: tách theo đường cắt ít mực nhất |
| `sprites/chu-tu_truoc`, `_nghieng`, `_sau`, `_xuong`                                            | `chu-tu_bang-thiet-ke.png`     | Chú Tư đứng cạnh xuồng; cảnh kết chèo xuồng vẫy tay (đã xoá mảng nước vẽ quanh xuồng, game tự vẽ sông)                               |
| `portraits/chi-mai_met`, `_nghiem`, `_cuoi-mat-do`; `sprites/chi-mai_dung`                      | `chi-mai_bieu-cam.png`         | Quest 3–4. Chưa có "cười" thường: dùng tạm "nghiêm"                                                                                  |
| `sprites/co-oc_dung`, `giang-sen_dung`, `trich-co_dung`                                         | `<loài>_tu-the.png`            | Đàn chim trong bản đồ                                                                                                                |
| `sprites/ga-loi-nuoc-an-do_dung`, `_di`, `_kiem-an`, `_goi`, `_dang-canh`, `_la-sung`, `_sau`   | `ga-loi-nuoc-an-do_tu-the.png` | Gà lôi nước ở ao (đi, kiếm ăn, vỗ cánh)                                                                                              |
| `sprites/bo-nong-chan-xam_dung`, `_nghieng`, `_sau`, `_ha-mo`, `_ria-long`, `_ap`, `_dang-canh` | `bo-nong-chan-xam_tu-the.png`  | Khu làm tổ quest 4                                                                                                                   |

Tư thế, chiều cao vẽ trong game và hình dùng cho từng trạng thái (đứng, đi, kiếm ăn, bay) khai báo ở `src/data/so-tay/sprites.ts`. Loài chưa có sprite thì game dùng ảnh catalog dán trên que như M1.

Còn nên sửa khi rảnh: gà lôi nước có mỏ xám (ảnh thật vàng, gốc đỏ) và đuôi sẫm (thật nâu hạt dẻ); giang sen thiếu dải ngực đen chấm trắng; chị Mai thiếu một nụ cười thường.

Tấm múa và tấm bị thương có một dải cổ sẫm màu dưới phần da đỏ, không khớp bảng đã duyệt. Cần sửa tay hoặc tạo lại với câu _"no dark band on the neck; the red bare skin goes straight into the white neck ring"_.

Để cắt tự động được, thêm vào prompt: _"leave clear white space between figures; figures must not touch or overlap"_.

### Nhân vật

| Asset                                   | Số lượng                                                        | Prompt (nối sau đoạn mở đầu)                                                                                                                                                                                                                                                                                                                                                                                           | Kiểm tra khi duyệt                                                                                                                    |
| --------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Út, bảng thiết kế                       | 1 bảng + tách mảnh                                              | "Character turnaround sheet of a young Vietnamese child, child-like chibi look about 3.2 heads tall, casual T-shirt, shorts, sandals, conical non la hat on the back, smartphone in hand; front, side and back views; second sheet with the same character split into separate parts (head, torso, upper arms, forearms, legs, hat) laid out apart for cut-out animation"                                              | Có thể làm 2 biến thể nam và nữ để người chơi chọn. Các mảnh phải ghép khớp                                                           |
| Út, bảng biểu cảm                       | 5 biểu cảm (mệt, sốc, há hốc, hoảng, hớn hở) cho mỗi ngoại hình | "Expression sheet of the same child as the attached approved sheet (keep the face, hair, green T-shirt and the conical hat on the back), head and shoulders, front view, holding the smartphone; expressions: tired after a long boat ride, shocked, mouth wide open in amazement, panicked, beaming with excitement"                                                                                                  | Làm cho cả `ut-gai` và `ut-trai`. Hiện mọi biểu cảm đang dùng tạm mặt cười cắt từ bảng đã duyệt (`portraits/ut-<gai/trai>_cuoi.webp`) |
| Ông ngoại, chân dung                    | 5 biểu cảm (cười, kể chuyện, trầm ngâm, nghẹn ngào, cười lớn)   | "Kind elderly Vietnamese grandfather in his late sixties, about 3.5 heads tall when standing, former park ranger, short grey hair, thin grey moustache, sun-tanned skin, ao ba ba shirt, checkered khan ran scarf, his LEFT leg in a plaster cast in every pose, lying in a hammock, holding an old brick mobile phone; expression sheet: warm smile, storytelling, thoughtful, holding back tears, laughing out loud" | Bó bột ở chân. Không quá già yếu: ông vẫn hay pha trò                                                                                 |
| Ông ngoại thời trẻ (phụ, cho hồi tưởng) | 1                                                               | "Same man in his twenties in an old green ranger uniform and a plain cap with no badge or insignia, binoculars around the neck, standing in a sampan"                                                                                                                                                                                                                                                                  | Khớp nét mặt với ông bây giờ                                                                                                          |
| Edi (tinh linh)                         | Dùng sprite sẵn có + 1 hiệu ứng                                 | "Glowing ink-wash aura and floating ink particles, as a separate overlay layer to place around a small character"                                                                                                                                                                                                                                                                                                      | Giữ đúng linh vật hiện tại (`public/mascots/`), không vẽ lại                                                                          |
| Cô Ba                                   | 4 biểu cảm                                                      | "Vietnamese rice farmer woman in her forties, conical hat, rolled-up trousers, pesticide sprayer tank on her back; expressions: angry, annoyed, surprised, laughing"                                                                                                                                                                                                                                                   |                                                                                                                                       |
| Chú Tư                                  | 5 biểu cảm + 1 bản đội nón cỏ bàng                              | "Thin Vietnamese man in his fifties, worn faded shirt, tired gentle face, standing by a small wooden sampan with a rolled net; expressions: startled, guilty looking away, remembering with a faint smile, crying, hopeful crooked smile"                                                                                                                                                                              | Không vẽ thành phản diện. Bản kết chương đội nón đan cỏ bàng                                                                          |
| Chị Mai                                 | 3 biểu cảm                                                      | "Young Vietnamese female park ranger in her late twenties, green uniform, cap, notebook; expressions: tired, serious, warm smile with teary eyes"                                                                                                                                                                                                                                                                      |                                                                                                                                       |

### Động vật

Mỗi loài cần 1 tư thế đứng 3/4 và 1 tư thế di chuyển (chim thì thêm 1 khung vỗ cánh), cộng các tư thế đặc biệt trong bảng.

| Loài              | Đặc điểm bắt buộc đúng (lấy từ `identification`)                              | Tư thế đặc biệt                                                                                         |
| ----------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Sếu đầu đỏ        | Rất cao, lông xám bạc, **đầu và cổ trên trần, da đỏ**, chân dài đỏ hồng       | 4 khung múa (nhảy cao, dang cánh, cúi đầu, tung cỏ), ngước cổ gọi, đào củ năng, một bản cánh băng trắng |
| Cò ốc             | Lông trắng xám, cánh đen ánh xanh, **mỏ to dày có khe hở** giữa hai hàm       | Đang kẹp con ốc                                                                                         |
| Gà lôi nước Ấn Độ | Đầu cổ xanh lục ánh kim, **mày trắng rộng**, lưng nâu đồng, ngón chân rất dài | Đi trên lá súng; chim bố che chim non dưới cánh                                                         |
| Giang sen         | Trắng pha đen, **mảng hồng ở cánh**, mỏ dài vàng cam hơi cong xuống           | Dang cánh bay (lộ hồng); mỏ dò dưới nước; một bản yếu lả trong lưới                                     |
| Trích cồ          | **Đầu xám, thân xanh tím, mỏ và mảng trán đỏ, chân đỏ, lông dưới đuôi trắng** | Mắc lưới; cúi mình biểu diễn tán tỉnh; kéo cây bằng mỏ                                                  |
| Bồ nông chân xám  | Lông xám nâu pha trắng, **túi da lớn dưới mỏ**                                | Túi họng đầy cá; đội hình săn theo nhóm                                                                 |

**Prompt mẫu cho một loài:**

> "Sarus crane (Antigone antigone), anatomically accurate: very tall, silver-grey plumage, bare red skin on head and upper neck, long pinkish-red legs; gently stylized storybook proportions but recognizable; standing 3/4 view; [pose]"

Thay tên khoa học, đặc điểm và tư thế theo bảng trên.

**Duyệt:** đặt ảnh AI cạnh `heroImage` của loài, kiểm từng ô in đậm ở bảng trên. Sai một đặc điểm là sinh lại.

### Nền và đạo cụ

**Vì sao không dùng một tấm nền lớn cho cả khu** (lượt thử 2026-10-24, tấm "Mekong Riverside Garden Homestead"):

- Góc nhìn chéo kiểu isometric, trong khi bản đồ là lưới ô vuông và nhân vật nhìn thẳng 3/4. Nhân vật đặt lên sẽ lệch phối cảnh, va chạm không khớp với hình.
- Bố cục do AI tự chọn (ao, kênh, nhà nằm chỗ khác bản đồ). Mỗi lần sửa bản đồ (như mở lối sang khu C) lại phải vẽ lại cả tấm.
- Quá chi tiết và đậm màu so với nét màu nước nhạt của nhân vật, nên nhân vật chìm vào nền.

Cách làm thay thế: **tile mặt đất** (texture lát kín) cộng **đạo cụ rời** (nhà, cây, hàng rào, xuồng…) trên nền trắng, cắt bằng `npm run sprites` như nhân vật. Mép nước, mép đường vẫn vẽ bằng code nên không cần tile chuyển tiếp.

**1. Tile mặt đất.** Mỗi loại một ảnh vuông (1024×1024 trở lên), tên `nen_<loại>.png`. Game lát ảnh lặp lại, mỗi ảnh phủ khoảng 4×4 ô; nếu AI vẽ chưa liền mép thì đội xử lý cho liền khi cắt.

Đoạn prompt chung cho tile (thay đoạn mở đầu ở trên):

> Seamless tileable square texture, seen straight from above (90° top-down, completely flat, no perspective, no horizon), even soft light, no cast shadows, small evenly scattered details with no single object standing out, no border, no vignette, the left edge continues into the right edge and the top into the bottom. Soft pale hand-painted watercolor with a faint brown ink texture, same saturation as the attached approved sheet of Út. No text, no watermark.

| File                | Nội dung (nối sau đoạn chung)                                                                              | Dùng ở                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------- |
| `nen_co.png`        | "short garden grass with a few tiny clover leaves and bare earth specks"                                   | Khu A, B, C (`.`)           |
| `nen_duong-dat.png` | "packed light-ochre earth path, small pebbles, faint footprints"                                           | Lối đi, bờ đê (`:`)         |
| `nen_ruong-lua.png` | "flooded rice paddy: rows of young green rice tufts standing in shallow muddy water"                       | Ruộng khu B (`,`)           |
| `nen_dong-nang.png` | "seasonally flooded spike-rush meadow: dense thin upright sedge stems with small patches of shallow water" | Đồng năng khu C (`,`)       |
| `nen_nuoc-kenh.png` | "calm brown-green Mekong canal water with soft ripples and a few small floating leaves"                    | Kênh, hồ, ao đã trong (`~`) |
| `nen_ao-duc.png`    | "drying pond bed: cracked grey-brown mud with shallow murky puddles"                                       | Ao khu A trước khi trồng    |
| `nen_san-van.png`   | "old wooden attic floor planks running left to right, dusty, warm brown"                                   | Gác xép (`=`)               |

**2. Đạo cụ rời.** Gom theo tấm, mỗi tấm 4–8 món. Đoạn prompt chung cho đạo cụ (nối sau đoạn mở đầu ở trên, gắn bảng Út làm ảnh tham chiếu):

> Prop sheet for a top-down 2D game. Every object is drawn front-facing in 3/4 top-down view, as in classic top-down RPGs: the camera looks down at about 45° and the object's front edge is horizontal. NOT isometric, NOT rotated diagonally. Each object is isolated and complete, standing on an invisible flat ground line, with no ground patch and no cast shadow. All objects on the sheet share one scale. Leave clear white space between objects; objects must not touch or overlap.

| File                   | Các món (nối sau đoạn chung)                                                                                                                                                                                                                                                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dao-cu_nha-ngoai.png` | "One Mekong Delta wooden house seen straight from the front: terracotta tile roof, a veranda along the whole front with wooden posts, three steps in the middle, bamboo blinds, a few potted flowers and clay water jars; the veranda is empty (no hammock, no people). Wide shape, about 7 wide by 5 tall."                                   |
| `dao-cu_choi-tram.png` | "1) a small thatched rice-field hut on four bamboo posts with a raised floor; 2) a small wooden ranger station on stilts with plain green shutters, a short ladder and a blank wooden board by the door (no text, no emblem); 3) a low bamboo-and-wire enclosure fence segment"                                                                |
| `dao-cu_cay.png`       | "2 coconut palms (one straight, one leaning), 2 banana plant clumps, 3 cajuput (melaleuca) trees with pale papery peeling bark and narrow grey-green leaves, 1 tall old tree whose wide crown holds several large stick nests of colonial waterbirds (no birds)"                                                                               |
| `dao-cu_bo-kenh.png`   | "a small wooden plank jetty on posts; an empty three-plank sampan seen from the side with its bow to the right; a straight bamboo fence segment, a short one and a fence gate; a floating clump of water hyacinth; floating lotus leaves with one pink flower; floating water lily pads with one purple flower"                                |
| `dao-cu_dong.png`      | "3 clumps of spike-rush sedge of different sizes; 2 tufts of young rice; 2 wooden electricity poles with a crossarm and short cut-off wires; a small pile of empty golden apple snail shells; a small mound of dug earth"                                                                                                                      |
| `dao-cu_gac-xep.png`   | "a wooden wall shelf holding an old green ranger cap with no badge and a pair of binoculars; stacked wooden crates with old newspapers and a torn fishing net; a small wooden chest, closed; the same chest open and empty; a small attic window with light coming through the slats; a square floor hatch with a ladder top, seen from above" |

Nhỏ, đặc thù cho truyện, có thể vẽ riêng sau: lưới cước giăng giữa hai cọc (đang vẽ bằng code), bình xịt thuốc, củ năng, điện thoại cục gạch, nón đan cỏ bàng.

**Đã dùng (2026-10-24):**

- 7 tile `characters/game/background/nen_*.png`, làm liền mép bằng `npm run textures -- <nen_x.png> public/images/games/so-tay/nen/nen_x.webp` (768×768; script `scripts/ground-texture.ts`, trộn mỗi mép với bản dịch nửa ảnh). Khai báo trong `GROUND_TEXTURES` (`src/data/so-tay/sprites.ts`), vẽ ở `src/components/features/so-tay/so-tay-ground.ts`: lát theo toạ độ thế giới, mép giữa hai loại đất mềm đi (lối đi đè cỏ, cỏ đè ruộng, mọi thứ đè mép nước), bờ nước có viền đất sẫm, ao khu A là bùn nứt rồi trong dần thành nước khi trồng. Khi tile chưa tải xong thì game vẽ ô kiểu M1.
- Tấm `Tropical Village Asset Sheet.png` (cắt với `--min-area 0.0015` để giữ món nhỏ; hai cây dừa và bụi chuối với cây vườn vẽ dính nhau nên được tách theo đường ít nét nhất): nhà ông (`dao-cu_nha-ngoai`, ông nằm đúng võng vẽ sẵn ở hiên), chòi ruộng khu B, trạm kiểm lâm khu C (tạm dùng nhà mái lá), dừa, chuối, cây vườn, xoài cho ô "T" ở khu A và B, xuồng chú Tư, bụi súng, lá sen, lá súng, và đồ trang trí từng khu (`props` của khu: ghe, lục bình, lu, chậu hoa, chõng tre, dây phơi, giàn bầu, chái củi, rơm, bó lúa, lờ, giỏ).
- Còn vẽ bằng code, chờ ảnh: cây tràm khu C (không thay bằng cây khác vì tràm là loài đặc trưng của Tràm Chim), cột điện, chuồng sếu, cọc cờ, lưới, gác xép (kệ, thùng, rương, cửa sổ, lỗ thang, tường), cầu ván. Ảnh trong tấm khá nhỏ (nhà ông rộng khoảng 400px), nên phóng to trên màn hình lớn sẽ hơi mờ; nên tạo lại nhà, chòi, trạm thành tấm riêng cỡ lớn.

**Phân cảnh** (một bức tranh, không ráp vào bản đồ nên vẫn vẽ cả tấm, bỏ cụm "plain pure white background"): mở đầu, "A small wooden boat travelling down a Mekong canal lined with water hyacinth and nipa palms, wide shot".

**Tổng cho bản thử:**

- 7 nhân vật: Út khoảng 8 mảnh, cùng khoảng 25 chân dung.
- 6 loài: mỗi loài khoảng 4–9 hình.
- 6 nền, khoảng 22 đạo cụ.

## 9. Việc cần làm trên engine M1

Trang `/kiem-lam` đã gỡ ngày 2026-10-25. Phần engine còn giữ cho Sổ Tay: `src/lib/ranger-world.ts` (ô, va chạm, camera), `ranger-ai.ts` (đi khẽ, chụp ảnh), `ranger-input.ts` (bàn phím), `src/data/ranger.ts`, `src/types/ranger.ts`, `src/components/features/ranger/ranger-sprites.ts` và `TouchControls.tsx`.

1. **Hội thoại** (đã làm, 2026-10-24):
   - Kịch bản 36 cảnh ở `src/data/so-tay/chuong-1.ts`. Bộ chạy hội thoại ở `src/lib/so-tay-dialogue.ts`, có test. Hộp thoại ở `src/components/features/so-tay/DialogueBox.tsx`; chân dung khai báo trong `src/data/so-tay/portraits.ts`.
   - Chữ nằm ở `src/messages/{vi,en}/game/so-tay/`.
   - Xem thử thoại ở `/vi/so-tay/kich-ban`, chỉ có ở môi trường dev.
   - Thiết kế ban đầu của mục này:
   - Khung chân dung cùng chữ, tối đa 2 câu mỗi khung, nút tiếp và bỏ qua, có lựa chọn.
   - Kịch bản (thứ tự câu, người nói, biểu cảm, lựa chọn, cờ) đặt trong `src/data/`. Chữ đặt trong `src/messages/{vi,en}/` với khoá đúng mã ở mục 5 (ví dụ `soTay.c1.intro.03`).
2. **Thế giới đi lại, nhiệm vụ và cờ** (cả chương 1 chơi được từ đầu tới kết, 2026-10-24):
   - Chơi ở `/vi/so-tay` (đã mở cho production, có link "Sổ tay" trên thanh điều hướng). Thoại xem riêng ở `/vi/so-tay/kich-ban` (chỉ ở dev).
   - **Toàn màn hình** (`SoTayGame.tsx`, các màn ở `GameScreens.tsx`): màn hình tải (chờ hình nhân vật, danh mục loài, bản lưu và phông chữ; có mẹo chơi) rồi tới menu chính với tên game ở giữa trên cảnh bình minh đồng năng (sếu múa, Út, Edi): Chơi tiếp (khi có bản lưu), Chơi mới (hỏi lại nếu đã có tiến trình), Kết thúc, Cài đặt, và link về trang Eneden. Trong game, nút menu (hoặc Esc) mở menu tạm dừng: chơi tiếp, cài đặt, về menu chính.
   - **Cài đặt** (lưu chung với bản lưu, `src/lib/so-tay-settings.ts`): âm lượng nhạc nền (giữ sẵn cho nhạc sẽ thêm sau), tốc độ chữ (chậm, vừa, nhanh, hiện ngay), chỉ đường (bật/tắt), ngôn ngữ, xoá toàn bộ dữ liệu (bấm hai lần).
   - **Kết thúc** (`src/data/so-tay/endings.ts`): bộ sưu tập giữ lại khi chơi mới. Chương 1 có hai kết thúc theo lựa chọn với chú Tư (`tu.newJob`): "Chiếc xuồng chở khách" và "Tiếng gọi trên đồng năng". Cảnh kết chương chưa làm nên cả hai đang khoá, chỉ hiện gợi ý.
   - **Nhịp truyện (beat):** mỗi nhịp gồm khu, điều kiện kích hoạt (vừa vào khu / giữ nút cạnh một người hay vật / chụp đàn chim) và cảnh thoại. Nhịp mở theo thứ tự `requires`; nhịp mở đầu tiên chính là mục tiêu hiện trên mảnh giấy ghi chú (`soTay.objectives.<id>`). Khai báo ở `src/data/so-tay/world.ts`, logic ở `src/lib/so-tay-quest.ts`, có test.
   - **Chỉ đường** (bật sẵn, tắt được trong Cài đặt): chấm mực trên mặt đất dẫn từ Út tới mục tiêu, tìm đường bằng A* tránh nước, cây và người/vật đặc (`src/lib/so-tay-guide.ts`, test ở `tests/lib/so-tay-guide.test.ts`). Mục tiêu ở khu khác thì dẫn tới cửa hoặc thang gần nhất về phía khu đó; mục tiêu chụp ảnh thì chỉ dẫn tới tầm chụp để khỏi làm chim sợ; vật `secret` (rương, lưới, chỗ thả sếu) không được chỉ. Mục tiêu ngoài màn hình có mũi tên ở mép.
   - **Gác xép** là một khu riêng (trong nhà, có tường và sàn gỗ), lên xuống bằng cách giữ E ở thang hoặc lỗ thang. Đồ vật có thể lục (`search`) và có ghi chú khi không có gì (`soTay.world.notes`); vật cần tự tìm (`secret`) không có dấu "!".
   - Gợi ý hành động luôn ghi rõ "Giữ E để …" hay "Nhấn E để …" (trên điện thoại: "nút bàn tay"), theo `HOLD_SECONDS`.
   - Edi có vị trí riêng, lướt mượt theo Út (`stepEdi`), không nhảy theo từng điểm vết chân.
   - **Khu A** (nhà ông ngoại: võng, thang lên gác) và **khu B** (ruộng cô Ba: cô Ba, vỏ ốc, đàn cò ốc). Bản đồ dạng chuỗi ký tự, dùng lại engine M1 (`parseZoneMap` nhận bảng ký tự riêng). Lối sang khu B mở sau khi lấy được sổ. Chưa có tấm nền vẽ sẵn: nền vẫn vẽ bằng code như M1.
   - **Đàn cò ốc** (`stepFlock` trong `src/lib/so-tay-world.ts`): chạy lại gần thì cả đàn bay sang ruộng bên kia; đi khẽ thì chim đứng yên ăn, và chỉ chụp được con đang ăn. Ảnh cò lấy từ `heroImage` trên Firestore, dựng như ảnh giấy của M1.
   - **Edi** đi theo Út sau khi mở sổ. Út dùng 3 góc của bảng đã duyệt (`ut-gai_*`, có sẵn `ut-trai_*` cho lựa chọn ngoại hình sau này). Ông ngoại dùng hình nằm võng. Cô Ba, chị Mai, chú Tư và các loài chim dùng sprite màu nước (`src/data/so-tay/sprites.ts`); chim đổi tư thế theo trạng thái (đứng, bước, kiếm ăn, bay).
   - Bản lưu nằm trên máy (`eneden-so-tay-store`, `src/store/soTayStore.ts`), chưa đồng bộ Passport.
     - **Nhiệm vụ 2** (đã làm, 2026-10-24): nhổ cây giống ở khu B, trồng 4 ô quanh ao khu A (ao đục trong dần, lá súng, lá sen nổi lên), đứng chờ bên ao, chụp gà lôi nước trên lá súng, đưa ảnh cho ông. Việc nhỏ (nhổ, trồng) lưu trong `tasks` của bản lưu. Nhịp truyện có thêm kiểu kích hoạt "đủ việc" (`tasks`) và "đứng chờ" (`wait`).
   - **Đàn chim** khai báo ở `FLOCKS`: cò ốc (bị giật mình thì bay sang ruộng kia, yên một lúc thì bay về) và gà lôi nước (đi trên lá súng, trốn trong bụi cỏ, chỉ chụp tính khi đang ở trên lá).
     - **Sổ tay kiểu Pokédex** (`src/components/features/so-tay/NotebookBook.tsx`, giao diện theo trang mẫu "Gặp Là Giữ": giấy xanh cỏ năng, chữ Baloo 2, chữ viết tay Patrick Hand; bảng màu ở `notebook-theme.ts`; dữ liệu ở `src/data/so-tay/notebook.ts`, logic ở `src/lib/so-tay-notebook.ts`):
       - Sổ đóng bìa da nâu đỏ (vân da, chỉ khâu, gáy), giấy ngả vàng có vân giấy, vết ố, vòng cà phê và mép sẫm; mực ngả nâu.
     - Mục lục là các miếng dán đánh dấu trang nhiều màu thò ra mép phải (trên điện thoại: mép trên), mỗi miếng có số "001…" và ảnh tròn nhỏ; loài chưa gặp lại thì miếng dán bạc màu, trang đang mở thì miếng dán nhô ra nhất.
     - Trang loài đã ghi: ảnh dán băng keo với chú thích viết tay, thẻ nhận dạng (từ `identification` trên Firestore) và thang Danh lục Đỏ; bên phải là "Ghi chép của ngoại", "Làm quen" (mô tả loài), "Vì sao cần bảo vệ?" (`threatCards`), "Nếu gặp ngoài đời" (5 nguyên tắc chung và đường dây nóng 1800 1522), "Ảnh của Út" (3 bậc) và link "Đọc thêm".
     - Trang chưa gặp lại: tên khoa học và thẻ nhận dạng hiện "???", chỉ còn gợi ý nên tìm gì ngoài đồng.
     - **Khám phá loài mới:** nhịp truyện vừa ghi một loài (ví dụ chụp được gà lôi nước) thì xong thoại sổ tự mở đúng trang đó, tiêu đề "Khám phá mới!" và con dấu "Đã ghi vào sổ".
   - Nút "Sổ tay" ở góc trên bên phải (hiện sau khi lấy được sổ), phím N để mở, đóng, mũi tên để lật trang, Esc để đóng; mở sổ thì thế giới dừng; Space không làm gì trong sổ (tránh lỡ tay). Có chấm đỏ khi sổ có ghi chép mới từ lần mở trước.
   - Câu thoại của "Sổ tay" mở sổ ra đúng trang và câu được viết dần vào "Ghi chép của ngoại".
   - Hộp thoại bỏ qua phím bị giữ (sự kiện lặp): giữ Space để nói chuyện thì hộp thoại không tự lướt, phải bấm lại mới đọc tiếp.
   - **Nhiệm vụ 3** (đã làm, 2026-10-24), khu C đồng năng Tràm Chim, mở sau `q2-photo` ở cuối bờ ruộng cô Ba:
     - Trạm kiểm lâm (tạm dùng hình chòi) với chị Mai, hồ cạn có giang sen, cụm cây làm tổ có bồ nông đậu trên ngọn, bờ kênh có rừng tràm và chiếc xuồng buộc gốc tràm.
     - 3 tấm lưới cước (`look: "net"`), chỉ hiện khi lại gần (`lurk`), giữ E để gỡ. Tấm 1 và 3 là việc nhỏ (`task`), tấm 2 có con trích cồ mắc lưới (`caught`) và chạy cảnh `q3-net`. Gỡ xong, trích cồ đi theo Út (`ESCORT`, `stepEscort`) tới chị Mai.
     - Ở trạm, chọn thức ăn cho trích cồ bằng lựa chọn trong hội thoại: chọn sai thì chị Mai nhắc mở sổ coi lại, rồi chọn lại.
     - Xem xuồng (`q3-boat`, ghi trang "Manh mối") thì chú Tư lội ra (`q3-tu` tự chạy), rồi tới lựa chọn lớn A, B, C. Sau cảnh đó chú Tư và xuồng rời đi (`after`, `until` trên vật).
     - **Vòng giới hạn khu làm tổ** (`nest` của khu): vòng cờ đỏ trên mặt đất. Lại gần thì Edi nhắc (`q3-nest-warning`, kiểu kích hoạt `near`). Bước vào trong thì đàn bồ nông bay ra hồ, đặt cờ `nest.disturbed` và hiện lời nhắc của sổ.
     - Nhịp phụ (`optional`) không bao giờ là mục tiêu trên màn hình: lời nhắc khu làm tổ, ảnh bồ nông và ảnh giang sen (mở trang sổ, kèm ghi chép cũ của ông).
   - **Nhiệm vụ 4 và kết chương** (đã làm, 2026-10-24):
     - Sau cảnh chú Tư, sau trạm có chuồng với con sếu băng cánh. Nói chuyện với chị Mai chạy `q4-crane`.
     - Con sếu còn lại xuất hiện ngoài đồng (đàn `seu`), ngước cổ gọi, tiếng gọi vẽ thành sóng mực. Đi khẽ lại gần chụp ảnh thường (`q4-calling`, mở trang sếu trong sổ). Chụp thêm lúc nó cúi đào củ năng là ảnh hành vi (`q4-digging`, không bắt buộc).
     - Mục tiêu "Chuẩn bị nơi thả" ghi sẵn hai việc đã xong (đồng sạch lưới, cô Ba bớt xịt). Còn lại là chọn 1 trong 3 cọc cờ: hai bãi gần hàng cột điện ven kênh thì Edi nhắc, chọn lại được bao nhiêu lần cũng được (nhịp `repeat`). Bãi xa dây điện thì chị Mai đồng ý.
     - Chị Mai mang lồng ra bãi. Giữ E mở cửa lồng chạy cảnh thả, rồi hai con sếu múa (4 khung `seu-dau-do_mua-*`, hai con lệch nhịp, quay vào nhau). Giữ E chụp khoảnh khắc chạy `q4-dance`, có nhánh chú Tư theo cờ `tu.newJob`.
     - Về nhà đưa ảnh cho ông (`end`), có thẻ "Ngoài đời thật". Xong thì hiện thẻ "Hết chương 1" với kết thúc vừa đạt, nút về menu chính hoặc đi dạo tiếp. Kết thúc được lưu vào bộ sưu tập ở menu.
   - Còn thiếu so với kịch bản: phân cảnh chú Tư chèo xuồng chở mọi người ra bãi thả và chèo ngang vườn sau kết chương (hiện chỉ có thoại); khoá khoảnh khắc giang sen, bồ nông khi có `nest.disturbed`; thẻ chia sẻ 9:16.
3. **Nhiều khu vực:** khu C đã chơi được trên nền vẽ bằng code. Còn thiếu tấm nền vẽ sẵn, hình trạm kiểm lâm và hàng cột điện (nhiệm vụ 4).
4. **Manh mối:** vỏ ốc đã chạy như một nhịp "xem xét". Chưa ghi dòng riêng vào sổ.
5. **Ảnh 3 bậc có điều kiện:** mở rộng `takePhoto` để kiểm cờ, giờ, vùng, việc đi khẽ, số con trong đàn.
6. **NPC người:** đứng yên, có biểu cảm, có hội thoại.
7. **Phân cảnh:** camera lia, chờ, chạy khung múa, dừng ở khung ngắm để chụp. Có nút bỏ qua và tôn trọng chế độ giảm chuyển động.
8. **Vườn:** 4 ô trồng ở ao; khách ghé theo trạng thái vườn và theo cờ (ví dụ chú Tư chèo ngang).
9. **Vòng giới hạn khu làm tổ:** đã làm ở nhiệm vụ 3. Còn thiếu: khoá ảnh "khoảnh khắc" của giang sen và bồ nông khi có cờ `nest.disturbed`.
10. **Sprite từ CMS:** đọc sprite theo loài, có ảnh giấy dựng đứng làm dự phòng.
11. **Thẻ "Ngoài đời thật":** hiện sau cao trào, có link sang trang loài.

## 10. Chơi thử

- **Bài kiểm tra 6 câu**, làm trước và sau khi chơi:
  1. Vì sao cò ốc có ích cho ruộng lúa?
  2. Ở Tràm Chim, món ăn chính của sếu đầu đỏ là gì?
  3. Sếu đầu đỏ làm tổ ở đâu, và về đồng bằng vào mùa nào?
  4. Ngoài đời, hiện nay Tràm Chim còn ghi nhận sếu hoang dã không?
  5. Vì sao không nên tới gần khu chim đang làm tổ?
  6. Gặp người giăng bẫy chim, bạn nên làm gì?
- **Đo lường:**
  - Thời gian chơi hết chương.
  - Tỉ lệ chơi hết.
  - Tỉ lệ chọn ▸A, ▸B, ▸C.
  - Tỉ lệ chụp đủ 18 ảnh.
  - Tỉ lệ tự chơi lại.
- **Phỏng vấn:**
  - Nhân vật nào bạn nhớ nhất?
  - Đoạn nào làm bạn xúc động?
  - Có lúc nào thấy giống "học bài" không?
  - Bạn có hiểu phần nào là chuyện thật, phần nào là truyện không?

- **Kiểm tra trên điện thoại** (2026-10-25, Playwright WebKit giả lập iPhone 13, dọc và ngang): vào menu, chơi mới, cần điều khiển, nút bàn tay, hội thoại, sổ tay, menu tạm dừng đều chạy. Đã sửa:
  - Mặt đất vẽ một lần vào bộ nhớ đệm cho cả khu (`drawCachedGround`), mỗi khung chỉ chép lại. Trên CPU giả lập chậm 4 lần: 20 → 60 khung/giây. Bộ nhớ đệm không vượt 16 triệu điểm ảnh (giới hạn canvas của Safari).
  - Không phóng to khi chạm hai lần liên tiếp để đọc thoại, không bôi chọn chữ hay hiện menu lưu ảnh khi giữ nút (`touch-manipulation`, `select-none`, `-webkit-touch-callout: none`).
  - Mảnh giấy mục tiêu gập lại được (tự mở lại khi có mục tiêu mới), nút "Sổ tay" không xuống dòng.
- **Chơi trên iPhone thật trước khi deploy:** chạy `npm run dev -- -H 0.0.0.0`, rồi mở `http://<IP máy tính>:3000/vi/so-tay` trên iPhone cùng mạng Wi-Fi.

### Chuẩn bị phát hành (2026-10-25)

- **Lưu vị trí:** bản lưu có thêm `at` (chỗ Út đứng). Lưu khi xong một nhịp truyện, khi mở menu tạm dừng và khi trang bị ẩn (tắt tab trên điện thoại). Chỗ đã lưu bị chặn hoặc nằm trên lối ra thì Út về đầu khu.
- **Ô ảnh trong sổ:** 13/18 ô chụp được ở chương 1; 5 ô còn lại ghi "Chưa có ở chương 1" (khoảnh khắc của cò ốc, gà lôi nước, giang sen; hành vi và khoảnh khắc của trích cồ). Ảnh đã chụp hiện bằng hình màu nước đúng tư thế (`art` trong `src/data/so-tay/notebook.ts`).
  - Ảnh thêm không có thoại (cảnh `snap` rỗng): chụp xong hiện thông báo "Đã chụp, <bậc>: <gợi ý>". Dòng gợi ý khi đứng gần ghi đúng tấm sắp chụp.
  - Điều kiện theo vùng của đàn (`patch` trong trigger ảnh): gà lôi trên lá súng (hành vi) hay trên bờ (thường); bồ nông trên cây (thường) hay ngoài hồ (hành vi, khoảnh khắc). Đàn bồ nông tự bay ra hồ kiếm cá sau một lúc yên (`roamAfter`) rồi về cây.
  - Đàn trích cồ hoang trong đám năng ven hồ, có sau khi đưa con bị thương về trạm.
  - **Khoá khu làm tổ:** có cờ `nest.disturbed` thì khoảnh khắc của bồ nông khoá tới lần chơi sau (`without` trên nhịp, `locks` trên trang), ô ảnh ghi "Lần sau mình đứng xa khu làm tổ hơn nhé."
- **Cao trào:** mở lồng xong là cảnh cắt khoảng 7 giây (`src/lib/so-tay-cutscene.ts`, có test): máy quay lia tới lồng, sếu bước ra gọi, bạn đời bay từ xa về đáp xuống đối diện, rồi cặp sếu múa. Bỏ qua bằng nút "Bỏ qua cảnh" hoặc E, Space, Enter; chế độ giảm chuyển động thì không chạy.
  - Có cờ `tu.newJob`: chú Tư ngồi xuồng ở bờ kênh cạnh bãi thả, và sau kết chương chèo xuồng qua lại ngang vườn nhà ông. Không có cờ: chú Tư đứng xa trên bờ đê lúc thả sếu.
- **Passport:** loài ghi vào sổ cộng tem `explore`; giao trích cồ cho chị Mai và thả sếu cộng tem `rescue` (mở thành tựu cứu hộ).
- **Thống kê:** mỗi nhịp chính gửi sự kiện `soTay` / `storyBeat`, `detail` là `c1:<nhịp>`; lựa chọn với chú Tư ghi thêm `:A`, `:C`, `+B`; nhịp kết ghi mã kết thúc. Lượt xem trang tính vào mục "Sổ Tay Của Ngoại" trên trang thống kê.
- **Thẻ chia sẻ 9:16** ở thẻ "Hết chương 1": cặp sếu múa, kết thúc đạt được, số loài và số ảnh trong sổ, link chơi thử.
- Thông báo thành tựu ở các trang game hiện giữa phía trên, không che cần điều khiển và nút bàn tay.

## 11. Quyết định và việc còn mở

**Đã chốt (2026-10-24):**

- Ông ngoại.
- Tinh linh tên Edi.
- Giữ tuyến chú Tư và tăng cảm xúc.
- Giữ chi tiết sếu bay từ Campuchia.
- Thoại ở đây là bản cơ bản; đội chỉnh trong `src`.

**Còn mở:**

- Thẻ "Ngoài đời thật" nói rằng Tràm Chim gần đây không còn ghi nhận sếu hoang dã. Câu này lấy từ nguồn đang dùng trong game sếu. Nên kiểm tra lại có cập nhật mới hơn không (ví dụ các chương trình phục hồi sếu ở Tràm Chim) và sửa thẻ cho đúng tại thời điểm phát hành.
- Câu chào của ông ngoại về "wifi" và "con ếch" là giọng hài nhẹ cho người trẻ. Đội cân nhắc giữ hay đổi.
