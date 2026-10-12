# Hội đồng bảo tồn NFC — đề xuất MVP để đánh giá tính khả thi

Trạng thái: thiết kế nội dung và luật mẫu, chưa tích hợp vào ứng dụng hoặc triển khai Firebase. Bối cảnh do người dùng chọn: lớp học hoặc gian triển lãm, bốn người chơi cùng bàn.

## 1. Trải nghiệm cần tạo

Bốn người cùng điều hành khu đất ngập nước hư cấu **Bãi Sậy** qua ba cuộc họp. Mỗi người nhận một thẻ nhân vật NFC và một góc nhìn khác nhau. Nhóm phải chia sẻ thông tin, tranh luận và đạt ít nhất ba phiếu đồng ý cho một phương án.

Một phiên dự kiến 12–15 phút: khoảng hai phút nhận vai; mỗi vòng một phút đọc, hai phút trao đổi và khoảng 30 giây bỏ phiếu/xem kết quả; cuối cùng một phút tổng kết. Đây là mục tiêu thiết kế, chưa được kiểm chứng bằng người chơi thật.

Cần bốn thẻ NFC có QR cùng liên kết, bốn điện thoại có trình duyệt và kết nối mạng, một laptop của người điều phối. Laptop có thể nối TV hoặc máy chiếu. Người điều phối không phải nhân vật thứ năm và không bỏ phiếu.

Địa điểm, nhân vật, điểm số và tác động đều hư cấu. Điểm số thể hiện luật trò chơi, không phải số lượng động vật hay dự báo sinh thái ngoài đời. Nội dung kiến thức về loài thật, nếu bổ sung, phải có nguồn và người duyệt.

## 2. Bốn nhân vật

### Linh — nhà nghiên cứu sinh cảnh

- Trách nhiệm: chỉ ra tác động lên sinh cảnh và những hậu quả đến muộn.
- Ưu tiên khi tranh luận: giữ sinh cảnh tốt, cân nhắc phục hồi nếu mở rộng tham quan.
- Câu mở đầu: “Chúng ta đang giải quyết khó khăn trước mắt, nhưng sinh cảnh sẽ ra sao ở cuối mùa?”
- Mặt thẻ chỉ in tên, vai trò, một câu giới thiệu và QR/NFC. Thông tin từng vòng hiện trên điện thoại.

### Hòa — đại diện cộng đồng

- Trách nhiệm: làm rõ tác động lên sinh kế và khả năng người dân tham gia.
- Ưu tiên: kế hoạch bảo tồn phải có công việc hoặc hỗ trợ cho cộng đồng.
- Câu mở đầu: “Nếu hạn chế hoạt động, gia đình ở đây sẽ sống bằng gì?”

### Minh — phụ trách kiểm lâm

- Trách nhiệm: kiểm tra kế hoạch có người thực hiện, đủ tiền và đáp ứng điều kiện vận hành hay không.
- Ưu tiên: tránh mở tuyến mà không có người giám sát, giữ ngân sách dự phòng.
- Câu mở đầu: “Ai sẽ thực hiện việc này và chúng ta còn bao nhiêu ngân sách?”

### An — phụ trách du lịch sinh thái

- Trách nhiệm: giải thích thời điểm có doanh thu và cơ hội tạo việc làm từ tham quan.
- Ưu tiên: tạo nguồn thu đi cùng khả năng vận hành và bảo vệ sinh cảnh.
- Câu mở đầu: “Chúng ta có thể tạo nguồn thu mà vẫn kiểm soát được tác động không?”

Bản đầu có mục tiêu thắng chung, không có người thắng riêng, phản diện hoặc nhiệm vụ phá nhóm. Ưu tiên của nhân vật là gợi ý nhập vai, không phải điều kiện bí mật bắt buộc phải đạt. Mọi người được chia sẻ toàn bộ thông tin mình biết.

## 3. Điểm và điều kiện thắng

Ban đầu: ngân sách **100 đơn vị**, sinh cảnh **50/100**, sinh kế **50/100**.

Sau ba vòng và khi đã áp dụng toàn bộ tác động cuối mùa, nhóm thắng nếu đồng thời:

- Sinh cảnh ít nhất **60/100**.
- Sinh kế ít nhất **60/100**.
- Ngân sách còn ít nhất **10 đơn vị**.

Không cộng ba chỉ số thành một tổng: tiền dư không bù được sinh cảnh hoặc sinh kế dưới ngưỡng. Sinh cảnh và sinh kế được giới hạn trong khoảng 0–100 sau từng bước; ngân sách không có trần 100. Không được chọn hành động nếu không đủ tiền trả chi phí trước khi nhận doanh thu.

Ký hiệu trong phần luật: B = ngân sách, H = sinh cảnh, L = sinh kế.

## 4. Vòng 1 — Mở tham quan như thế nào?

Tình huống chung: “Mùa khô sắp đến. Khu Bãi Sậy cần vừa bảo vệ sinh cảnh vừa tạo nguồn thu. Hội đồng phải quyết định phạm vi tham quan.”

Ba lựa chọn công khai:

- **A. Đóng khu lõi, chỉ hoạt động ở vùng đệm.** Trả 20 B; H +20; L −15. Đánh dấu `coreClosed`.
- **B. Mở tuyến ngắn, giới hạn khách.** Trả 35 B; H +10; L +10. Đánh dấu `limitedRoute`.
- **C. Mở rộng phạm vi tham quan.** Không trả phí; nhận ngay 25 B; H −10; L +15. Đánh dấu `expandedRoute`.

Thông tin riêng của bốn vai, hiển thị trước khi thảo luận:

- **Linh:** “Phương án C gây thêm áp lực đến cuối mùa: H −15. Nếu vòng 3 chọn phục hồi sinh cảnh, khoản giảm thêm này được tránh. H −10 ban đầu vẫn giữ nguyên.”
- **Hòa:** “Nếu chọn A, người dân mất cơ hội làm việc. Nếu vòng 2 ký hợp đồng hướng dẫn viên cộng đồng, cuối mùa L được cộng lại 10.”
- **Minh:** “Phương án B cần người vận hành. Vòng 2 phải chọn tăng tuần tra hoặc hướng dẫn viên cộng đồng; nếu không, cuối mùa H −15.”
- **An:** “A hoặc B vẫn có thể tạo doanh thu cuối mùa: nếu vòng 2 có hướng dẫn viên cộng đồng, cuối mùa nhận thêm 15 B. C chỉ có khoản 25 B ngay lúc mở.”

Câu hỏi điều phối: “Nếu chọn phương án này, nhóm phải dành nguồn lực cho điều gì ở vòng sau?”

## 5. Vòng 2 — Dùng nguồn lực cho ai?

Tình huống chung: “Kế hoạch đã được thông qua. Nhóm cần bố trí người thực hiện trong thời gian ngân sách còn hạn chế.”

Ba lựa chọn công khai:

- **A. Tăng tuần tra.** Trả 30 B; H +20; L −5. Đánh dấu `patrol`.
- **B. Thuê và đào tạo hướng dẫn viên cộng đồng.** Trả 20 B; H +10; L +15. Đánh dấu `communityGuides`.
- **C. Tổ chức phiên chợ ở vùng đệm.** Trả 10 B, sau đó nhận 25 B; H không đổi; L +20. Đánh dấu `communityMarket`. Hoạt động diễn ra ngoài khu lõi, nhưng không bổ sung người vận hành tuyến tham quan.

Thông tin riêng:

- **Linh:** “Tuần tra tăng H nhiều hơn hướng dẫn viên, nhưng không thay thế khoản phục hồi cần ở vòng 3 nếu đã chọn mở rộng tuyến. Phục hồi sẽ cần 35 B trả trước.”
- **Hòa:** “Hướng dẫn viên tăng L 15; nếu đã đóng khu lõi còn giúp cộng lại 10 L cuối mùa. Phiên chợ tăng L 20 ngay nhưng không có khoản bù này. Tuần tra làm L giảm 5.”
- **Minh:** “Tuần tra hoặc hướng dẫn viên đều đáp ứng yêu cầu vận hành tuyến ngắn của vòng 1. Phiên chợ không đáp ứng yêu cầu đó.”
- **An:** “Phiên chợ trả 10 B rồi thu 25 B ngay. Hướng dẫn viên tạo thêm 15 B cuối mùa chỉ khi vòng 1 chọn A/B. Phiên chợ giúp tiền và sinh kế, nhưng không tăng H.”

Câu hỏi điều phối: “Chúng ta đang giải quyết điều kiện còn thiếu hay chỉ tăng một chỉ số trước mắt?”

## 6. Vòng 3 — Ứng phó cuối mùa khô

Tình huống chung: “Một đợt khô hạn làm điều kiện sống và thu nhập khó khăn hơn. Cuối vòng này, H và L đều giảm 10. Nhóm còn một quyết định cuối.”

Ba lựa chọn công khai:

- **A. Phục hồi sinh cảnh.** Trả 35 B; H +20; L không đổi. Đánh dấu `restoration`.
- **B. Hỗ trợ sinh kế khẩn cấp.** Trả 25 B; H không đổi; L +20. Đánh dấu `livelihoodSupport`.
- **C. Giữ ngân sách dự phòng.** Không trả phí; H/L không đổi. Đánh dấu `reserve`.

Thông tin riêng:

- **Linh:** “Phục hồi cộng H 20 và tránh khoản H −15 phát sinh từ mở rộng tuyến. Nó không hoàn lại H −10 ban đầu và không xóa H −10 của đợt khô hạn.”
- **Hòa:** “Đợt khô hạn vẫn làm L giảm 10 dù chọn phương án nào. Nếu đã đóng khu lõi và có hướng dẫn viên, cuối mùa nhóm còn được cộng lại 10 L.”
- **Minh:** “Nhóm phải còn ít nhất 10 B sau tất cả tác động để thắng. Chi phí phải trả trước; doanh thu cuối mùa không được dùng để mua một hành động hiện chưa đủ tiền.”
- **An:** “Nếu đã chọn A/B ở vòng 1 và hướng dẫn viên ở vòng 2, nhóm nhận 15 B sau hành động cuối. Giữ dự phòng không tự tăng H hoặc L.”

Câu hỏi điều phối: “Chỉ số nào có nguy cơ không đạt ngưỡng sau khi tính toàn bộ hậu quả?”

Thứ tự tính cuối mùa:

1. Trả phí và áp dụng tác động trực tiếp của lựa chọn vòng 3.
2. Khô hạn: H −10, L −10.
3. Nếu `expandedRoute` và không `restoration`: H −15.
4. Nếu `limitedRoute` và không `patrol`/`communityGuides`: H −15.
5. Nếu `coreClosed` và `communityGuides`: L +10.
6. Nếu `coreClosed`/`limitedRoute` và `communityGuides`: B +15.
7. Kiểm tra ba điều kiện thắng; giải thích từng khoản trong lịch sử.

Đây là các quan hệ do người thiết kế đặt ra cho kịch bản hư cấu. Việc phục hồi tránh một khoản phạt trong game không hàm ý mọi tác động lên sinh cảnh thật đều đảo ngược được.

## 7. Một lượt thắng minh họa

Nhóm chọn **A vòng 1 → B vòng 2 → B vòng 3**:

- Ban đầu: B 100, H 50, L 50.
- Sau đóng khu lõi: B 80, H 70, L 35.
- Sau hướng dẫn viên: B 60, H 80, L 50.
- Sau hỗ trợ sinh kế: B 35, H 80, L 70.
- Sau khô hạn: B 35, H 70, L 60.
- Sau bù sinh kế: B 35, H 70, L 70.
- Sau doanh thu cuối mùa: **B 50, H 70, L 70**. Nhóm thắng.

Ví dụ thắng khác: **B → B → A** kết thúc B 25, H 80, L 65. **A → C → B** kết thúc B 70, H 60, L 65: đóng khu lõi, tổ chức phiên chợ, hỗ trợ sinh kế. **B → B → C** cũng thắng với B 60, H 60, L 65: tuyến ngắn đã có người vận hành, đủ điều kiện để giữ tiền dự phòng. Ví dụ không thắng: **B → C → C** kết thúc B 80, H 35, L 70; còn tiền nhưng tuyến ngắn thiếu người vận hành và sinh cảnh không đạt. Có nhiều phương án đạt mục tiêu, không yêu cầu một chuỗi đáp án duy nhất. Kiểm tra luật mẫu trên cả 27 chuỗi lựa chọn A/B/C cho thấy bảy chuỗi thắng; mỗi lựa chọn của mỗi vòng xuất hiện trong ít nhất một chuỗi thắng.

## 8. Thảo luận, bỏ phiếu và bất đồng

- Mỗi vòng bắt đầu bằng đọc thông tin riêng. Người điều phối cho mỗi vai một lượt nói ngắn trước khi thảo luận tự do.
- Mỗi người chọn một trong ba phương án còn đủ tiền. Một thành viên chỉ có một phiếu, có thể sửa phiếu khi bỏ phiếu chưa đóng.
- Người điều phối chỉ đóng lượt khi đã có đủ bốn phiếu. Kết quả cần ít nhất **3/4 phiếu cho cùng một phương án**.
- Nếu chưa có ba phiếu, mở thêm một lượt thảo luận khoảng một phút và bỏ phiếu lại trên cùng ba phương án.
- Nếu lần thứ hai vẫn không có ba phiếu, kết quả là **Không thống nhất**: không tốn B, H −10, L −10, không tạo cờ hành động. Vòng 3 vẫn áp dụng hậu quả cuối mùa.
- Nếu tất cả lựa chọn có phí đều không đủ tiền và không còn lựa chọn hợp lệ, dùng **Không thể hành động** với cùng tác động. Vòng 1 có C, vòng 3 có C miễn phí nên trường hợp này chủ yếu liên quan vòng 2.
- Mất mạng hoặc thiếu phiếu không được tính là phản đối hoặc tự động thất bại. Người điều phối tạm dừng, chờ kết nối; nếu phải kết thúc sớm thì phiên là chưa hoàn thành.
- Đồng hồ là hướng dẫn điều phối, không tự phát lệnh chuyển vòng từ điện thoại người chơi. Kết quả mỗi vòng chỉ được áp dụng một lần.

Người điều phối không được sửa phiếu hoặc tự chọn phương án thay nhóm.

## 9. NFC thực sự làm gì?

Mỗi thẻ có một URL HTTPS ổn định, ví dụ `/nfc/council/linh`, và QR trỏ cùng URL. Thẻ chỉ chứa mã/thông tin nhận diện công khai, không chứa dữ liệu bí mật, thông tin người chơi, mã phòng cụ thể hoặc kết quả trận.

Luồng:

1. Người điều phối đăng nhập bằng tài khoản Google sẵn có và tạo phòng.
2. Người chơi chạm thẻ, mở liên kết, nhập mã phòng và tên hiển thị.
3. Hệ thống đề xuất vai trò của thẻ. Người điều phối duyệt người nhận; máy chủ giữ vai trò cho đúng một thành viên.
4. Điện thoại chỉ nhận thông tin hiện tại của vai đã được duyệt trong phòng này.
5. Sang vòng mới, nội dung tự cập nhật. Không cần chạm lại; chạm lại chỉ mở lại trang cùng vai/phòng nếu thiết bị còn phiên đăng nhập.
6. Thẻ được dùng lại cho nhóm tiếp theo. Điện thoại không hỗ trợ NFC tham gia bằng QR.

NFC ở đây phục vụ nhận vai bằng vật thể thật. Hệ thống phòng chơi mới quyết định quyền của vai; một URL NFC công khai không phải mật khẩu và không chứng minh người cầm thẻ là thành viên được phép xem thông tin.

Không cần đầu đọc rời, app native hoặc thẻ NFC có mật mã cho phạm vi demo này. Cần thử cách mở liên kết trên các điện thoại thật được dùng tại sự kiện. Ví dụ đường dẫn là đề xuất, chưa tồn tại trong ứng dụng.

## 10. Khả thi trong Eneden hiện tại

Đã xác minh từ code ngày 2026-10-07:

- Có Next.js, next-intl, TanStack Query, Zustand, Firebase web SDK và Firebase Admin trong `package.json`.
- `src/components/providers/auth-provider.tsx` có đăng nhập Google. Chưa có đăng nhập khách ẩn danh trong luồng này.
- `src/lib/firebase-admin.ts` có kết nối Admin Firestore; cần bổ sung xác minh danh tính cho các API phòng chơi.
- `src/lib/user-progress-sync.ts` và API visitors có transaction để tham khảo cách ghi nguyên tử.
- `src/components/features/games/GameRouter.tsx` có cơ chế game theo loài. Hội đồng là game nhóm về hệ sinh thái, nên đề xuất route riêng, không gắn bắt buộc vào một con vật.
- `firestore.rules` hiện chưa có collection/phân quyền cho phòng Hội đồng. Không tìm thấy listener `onSnapshot` hoặc luồng multiplayer hiện tại trong `src/`.

Phần cần thêm:

1. **Nội dung:** kịch bản Việt/Anh, vai, thông tin từng vòng, lựa chọn và luật. Quản lý qua FireCMS/Firestore; không dùng tài liệu/bản thử làm dữ liệu catalog ứng dụng.
2. **Luật:** hàm tính kết quả độc lập, kiểm tra chi phí, áp dụng hậu quả theo thứ tự, kiểm tra thắng. Luật được kiểm thử trước khi nối UI.
3. **Phòng chơi:** tạo/tham gia, nhận vai được duyệt, trạng thái vòng và lịch sử, bỏ phiếu, xử lý kết nối lại.
4. **UI:** màn hình chung của người điều phối; điện thoại của thành viên; tổng kết giải thích kết quả; bản dịch Việt/Anh.
5. **NFC:** route liên kết ổn định, bốn thẻ và QR; thử mở URL và giữ đúng phiên/phòng trên thiết bị thật.

Gợi ý tổ chức dữ liệu:

- `councilScenarios/{id}`: nội dung quản lý bởi CMS, toàn bộ luật/thông tin riêng chỉ admin hoặc máy chủ đọc. API trả danh sách kịch bản và dữ liệu công khai đã lọc.
- `councilRooms/{id}`: phiên bản kịch bản cố định cho phiên, chủ phòng, vòng, phase, chỉ số và lịch sử công khai cho thành viên.
- `councilRooms/{id}/members/{uid}`: vai được duyệt, chỉ người đó và chủ phòng đọc theo nhu cầu quản lý.
- `councilRooms/{id}/briefings/{uid}`: thông tin của vai tại vòng hiện tại, chỉ UID tương ứng đọc. Không gửi toàn bộ vai hoặc vòng tương lai xuống trình duyệt.
- `councilRooms/{id}/rounds/{roundId}/votes/{uid}`: phiếu của thành viên; phiếu cá nhân chỉ người đó và máy chủ đọc trước khi đóng; tổng hợp mới được công bố.
- Mã phòng là mã mời, không phải quyền đọc/ghi dữ liệu. UID được xác thực và membership/role/phase phải được kiểm tra ở máy chủ.

Các hành động tạo phòng, duyệt vai, bỏ phiếu và chốt vòng đi qua API xác thực. Máy chủ kiểm tra actor, membership, role, roundId, phase và chi phí; client không gửi H/L/B để được chấp nhận làm kết quả.

Chốt vòng dùng transaction và khóa kết quả theo roundId/ballotAttempt để retry hoặc hai tab không áp dụng hậu quả hai lần. Firestore listener đọc trạng thái công khai/thông tin đúng vai; truy vấn catalog vẫn theo TanStack Query. Phải hủy listener khi rời phòng.

Để tránh bắt khách triển lãm đăng nhập Google, đề xuất bổ sung Firebase Anonymous Auth cho người chơi, với luồng và quyền riêng của game; chủ phòng dùng đăng nhập Google hiện có. Phải kiểm tra/bật provider trong Firebase trước khi tích hợp, không giả định đã bật. Mất phiên hoặc chuyển trình duyệt có thể tạo UID mới; cho chủ phòng gán lại vai và vô hiệu membership cũ.

Không cần thêm hệ thống socket riêng cho nhịp game bỏ phiếu này. Firebase có realtime listener và transaction, nhưng việc nối và kiểm thử trong Eneden vẫn là công việc mới.

## 11. Tiêu chí chấp nhận bản demo

- Bốn người nhận bốn vai khác nhau; người thứ năm không chiếm chỗ nếu chủ phòng chưa duyệt.
- Quét thẻ của người khác không đổi vai đã được gán hoặc đọc thông tin của họ.
- Mỗi điện thoại chỉ nhận briefing hiện tại đúng vai; mở DevTools cũng không tải được briefing khác hoặc luật/thông tin vòng sau.
- Bốn phiếu cùng tham chiếu một roundId/ballotAttempt; phiếu cũ bị từ chối sau khi đóng lượt.
- Sửa phiếu trước khi đóng thay thế phiếu cũ, không tăng số người bỏ phiếu.
- Lượt đủ 3/4 phiếu được áp dụng đúng một lần, kể cả retry hoặc mở hai tab chủ phòng.
- Lượt không đồng thuận đi qua lần bỏ phiếu thứ hai rồi xử lý đúng quy tắc.
- Không thể chọn hành động chưa đủ tiền trả trước.
- Kết nối lại phục hồi đúng vai, vòng, trạng thái phiếu; không bỏ qua vòng tự động.
- A → B → B kết thúc B 50/H 70/L 70; B → B → A kết thúc B 25/H 80/L 65; B → B → C thắng; B → C → C không thắng.
- Chơi thử tối thiểu ba nhóm bốn người; đo thời gian và quan sát xem mỗi vai có cung cấp thông tin ảnh hưởng đến quyết định hay không. Cân bằng điểm và độ dài trước khi coi game đã hấp dẫn.
- Thử thẻ thật trên ít nhất một iPhone hỗ trợ đọc NFC nền và một Android có NFC; thử QR, màn hình nhỏ, cả hai ngôn ngữ và mất/kết nối lại mạng.

## 12. Giới hạn bản đầu

Một kịch bản cố định, bốn vai, ba vòng, ba lựa chọn mỗi vòng và một quy tắc bất đồng. Không thêm bản đồ 3D, chat, quyền năng đặc biệt, tự sinh kịch bản, phần thưởng có giá trị hoặc bảng xếp hạng trong MVP. Các phần này không cần để chứng minh việc nhập vai, thảo luận và bỏ phiếu có hấp dẫn. Kịch bản cố định phù hợp nhóm khách mới tại triển lãm; để cùng một nhóm chơi lại lâu dài cần thêm các kịch bản được biên tập, không chỉ đổi điểm số.

Thuật toán điểm nhỏ và hữu hạn. Khối lượng chính nằm ở đồng bộ nhiều thiết bị, quyền xem thông tin riêng, nội dung dễ hiểu và thử với người thật. Khả thi về mặt kiến trúc; chưa xác minh Firebase provider/quyền deployed, mạng sự kiện, thiết bị NFC hoặc mức hấp dẫn của trò chơi.

## Nguồn kỹ thuật

- [Apple — Background NFC tag reading](https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading)
- [Firebase — Realtime listeners](https://firebase.google.com/docs/firestore/query-data/listen)
- [Firebase — Transactions](https://firebase.google.com/docs/firestore/manage-data/transactions)

Tài liệu gốc được kiểm tra khi chuẩn bị đề xuất; khả năng nền tảng không thay thế kiểm thử tích hợp hoặc thiết bị thật.
