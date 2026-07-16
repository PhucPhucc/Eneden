# Phương án chiến lược Eneden × Vườn quốc gia Tràm Chim

Tài liệu tổng hợp từ buổi phân tích phỏng vấn Tràm Chim và các trao đổi định hướng sản phẩm.  
**Mục đích:** chốt hướng đi — không phải spec kỹ thuật chi tiết để code ngay.

---

## 1. Bối cảnh từ phỏng vấn

### 1.1 Quy trình & công cụ hiện có tại vườn

- Tiếp cận dữ liệu nghiên cứu: cần giấy giới thiệu, cam kết mục đích & thời gian; vườn sẵn sàng hỗ trợ nếu đủ thủ tục.
- Cán bộ dùng **SMART** trên điện thoại để tuần tra, ghi tọa độ sự kiện lên bản đồ số.
- Trước đây: bản đồ giấy + la bàn → Excel. Hiện tại: **MapInfo**, SMART, tích hợp hệ thống tỉnh.
- Ưu tiên lưu ảnh/hội nghị trên **cloud**, không để máy cá nhân.
- Công tác cộng đồng: truyền thông, sinh kế (lúa sinh thái) gắn bảo vệ đa dạng sinh học.

### 1.2 Nhiệm vụ & thực trạng giám sát

- Ưu tiên: **bảo tồn ĐDSH gắn PCCC**; giám sát loài hàng năm, phục hồi hệ sinh thái, quản lý thủy văn.
- Chim nước: kiểm tra **ngày 15 hàng tháng** tại **22 điểm** quan trắc.
- Chất lượng / mực nước: báo cáo **hàng ngày** (mùa khô) hoặc **hàng tuần**.

### 1.3 Thách thức

- Biến đổi khí hậu / chế độ thủy văn Mê Công → ảnh hưởng thức ăn chim (cá >80%) và quần xã Năng kim (thức ăn Sếu).
- Sensor đo nước dễ hỏng do môi trường phèn, chi phí bảo trì cao.
- Năng lực IT cán bộ còn hạn chế; làm việc chủ yếu theo kinh nghiệm thực địa.

### 1.4 Đề xuất từ phía vườn

- Bản đồ số tương tác với lớp dữ liệu rừng/sinh cảnh (tràm, sen, súng, lúa ma…) và phân bố loài.
- **Hai giao diện:** nhà nghiên cứu (chi tiết) vs du khách (trực quan).
- Tương tác: 3D, minigame, QR tại vườn — thay báo cáo văn bản khô.
- **Bảo mật:** nguồn gen (lúa ma) tối mật; loài quý như Sếu có thể công bố để tuyên truyền.

---

## 2. Định vị Eneden

**Eneden = lớp hiển thị + giáo dục + huy động nguồn lực**, không phải phần mềm thay SMART/MapInfo.

| Lớp                                                   | Vai trò                                                         | Eneden làm?               |
| ----------------------------------------------------- | --------------------------------------------------------------- | ------------------------- |
| Nội bộ vườn (SMART, MapInfo, Excel, tuần tra)         | Vận hành bảo tồn                                                | **Không thay thế**        |
| Trang quản lý dữ liệu đối tác                         | Nhập / duyệt bản tóm tắt định kỳ → phục vụ minh bạch & giáo dục | **Có — ưu tiên**          |
| Mặt công chúng (map loài, quiz, chatbot, sponsorship) | Giáo dục, tuyên truyền, hành động                               | **Có — trụ cột hiện tại** |

Nguyên tắc: không cạnh tranh công cụ cán bộ đã quen; chỉ nhận **dữ liệu curated định kỳ** (tháng / đợt giám sát).

---

## 3. Các quyết định đã chốt trong trao đổi

### 3.1 Không xây bản đồ GIS chi tiết

Vườn đã có SMART + MapInfo + Excel. Bản đồ chi tiết chồng lên hệ thống đó:

- Trùng việc vận hành hiện có.
- Khó onboard khi IT hạn chế.
- Không phải thế mạnh / sứ mệnh chính của Eneden.

Nếu còn lớp bản đồ phía công chúng: chỉ **tối giản** (kể chuyện khu vực/loài), không phải công cụ quản lý GIS.

### 3.2 Cần trang quản lý dữ liệu vườn

Đối tác nhập / sửa / duyệt số liệu mà Eneden dùng để minh bạch, giáo dục, sponsorship.

- Không thay SMART.
- Không nhập tuần tra realtime.
- Chỉ bản tóm tắt theo chu kỳ họ đã quen (Excel / báo cáo tháng).

Nền tảng sẵn có trong repo (tham khảo): `Park`, `ParkAnimalRecord`, `SightingLog`, FireCMS + claim `partnerParkSlug`. Schema hiện tại là **giả thuyết team** — chưa khớp Excel thật của vườn.

### 3.3 Blocker thật: chưa biết vườn lưu những trường nào

Không đoán hết field rồi build. Phải **xin artifact** trước:

1. 1–2 file **Excel mẫu** (ưu tiên giám sát chim nước ngày 15 / 22 điểm; mực nước / chất lượng nước).
2. 1 **biểu mẫu / checklist** thực địa (nếu có).
3. Cột **bắt buộc** vs tùy chọn; dữ liệu **công bố** vs **nội bộ / tối mật**.

### 3.4 Mô hình kinh doanh / scale: Pilot → Playbook → Multi-park

Không chọn cực đoan:

| Phương án                                                                 | Kết luận                                               |
| ------------------------------------------------------------------------- | ------------------------------------------------------ |
| Chỉ chuyển giao công nghệ one-off cho Tràm Chim                           | **Không** — dễ thành IT phụ thuộc 1 đối tác, khó scale |
| Cho nhiều vườn thuê SaaS ngay                                             | **Không** — chưa có schema/quy trình đã validate       |
| **Pilot Tràm Chim → đóng gói quy trình → cho thuê / cấp phép nhiều vườn** | **Có — đường đã chọn**                                 |

**Nguyên tắc build:** mọi thứ làm cho Tràm Chim phải trả lời được: _“Vườn khác dùng lại được không?”_ Nếu không → đừng làm (đặc biệt GIS riêng, tích hợp SMART sâu).

Hai lớp sản phẩm tách được:

1. **Mặt công chúng Eneden** — map, loài, quiz, sponsorship (brand, traffic, giáo dục).
2. **Lớp quản lý dữ liệu vườn** — module / playbook cho thuê; Tràm Chim = khách hàng design-partner đầu tiên, không phải chủ sở hữu công nghệ.

---

## 4. Giả thuyết schema (chờ xác nhận bằng Excel)

Chỉ dùng làm giả thuyết làm việc — xác nhận với vườn trước khi implement.

| Nhóm                       | Gợi ý trường (từ phỏng vấn)                                  | Trạng thái trong Eneden                                                                                      |
| -------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Danh mục loài              | Tên khoa học, tên Việt, đặc điểm sinh thái, màu sắc, phân bố | Có ở catalog `Animal` (toàn cục)                                                                             |
| Giám sát chim nước         | Ngày quan trắc, điểm (trong 22 điểm), số lượng, ghi chú      | Có một phần (`populationCount`, `populationHistory`, `SightingLog`); thiếu `monitoringPointId`, lịch ngày 15 |
| Thủy văn / môi trường      | Mực nước, chất lượng nước, tần suất ngày/tuần                | **Chưa có**                                                                                                  |
| Sức khỏe / đe dọa tại vườn | Tình trạng, ghi chú, đe dọa cục bộ                           | Đã có (`healthStatus`, `localThreats`)                                                                       |
| PCCC / sự cố               | Sự kiện cháy, mức độ, khu vực                                | **Chưa có**                                                                                                  |
| Media                      | Ảnh cloud                                                    | Hướng Cloudinary / `photoUrl`                                                                                |
| Bảo mật                    | Public vs tối mật (nguồn gen, lúa ma)                        | **Chưa có** classification                                                                                   |

**Kết luận thực dụng:** schema hiện tại đủ hướng “hồ sơ loài tại vườn”, chưa đủ thủy văn & PCCC, và chưa biết Excel thật có bao nhiêu cột.

---

## 5. Việc nên hỏi vườn (5 câu)

1. Gửi giúp 1 file Excel giám sát chim nước gần nhất (có thể che số nhạy cảm).
2. Các cột nào bắt buộc để báo cáo nội bộ / tỉnh?
3. Ngoài chim nước, hàng tháng còn nhập số liệu nào vào Excel (nước, thực vật, cháy)?
4. Dữ liệu nào được đăng web công khai, dữ liệu nào chỉ nội bộ?
5. Ai sẽ là người nhập lên hệ thống (1–2 cán bộ)? — quyết định UI quản lý đơn giản hay phức tạp.

---

## 6. Lộ trình đề xuất

### P0 — Trước khi code nhiều

- Xin Excel / biểu mẫu; chốt schema tối thiểu **dùng chung** nhiều vườn.
- Thiết kế phân lớp dữ liệu: `public` (Sếu, tuyên truyền) vs `partner_only` / `restricted` (nguồn gen, lúa ma…).
- Hạ / bỏ hướng bản đồ GIS chi tiết và IoT sensor sớm (phèn, bảo trì, IT hạn chế). Giữ ghi nhận thủ công nếu cần minh bạch.

### P1 — Pilot Tràm Chim

- Trang quản lý dữ liệu vườn (nhập theo schema đã xác nhận).
- Chạy **một chu kỳ giám sát thật** (ví dụ một đợt ngày 15).
- (Tuỳ chọn sau khi có data) gắn minh bạch loài lên mặt công chúng / sponsorship — không chặn bước schema.

### P2 — Đóng gói playbook

- SOP nhập liệu, template module tái dùng, onboarding checklist.
- Mọi custom “chỉ Tràm Chim” phải được từ chối hoặc tách config, không hard-code logic.

### P3 — Multi-park

- Onboard vườn ĐBSCL khác trên cùng quy trình.
- Mô hình thuê / cấp phép lớp quản lý; mặt Eneden công chúng có thể gắn hoặc tách theo hợp đồng.

---

## 7. Việc nên trì hoãn / không làm

- Bản đồ GIS chi tiết / parity MapInfo.
- Tích hợp SMART realtime.
- IoT cảm biến mực nước / camera AI giai hút (schema sighting thủ công đủ giai đoạn đầu).
- One-off transfer công nghệ chỉ phục vụ một vườn.
- SaaS bán nhiều vườn trước khi có Excel + 1 chu kỳ pilot thành công.

---

## 8. Verdict một câu

**Tràm Chim là design partner để đóng gói bộ quy trình quản lý dữ liệu bảo tồn dùng lại được; Eneden giữ lớp giáo dục–minh bạch–huy động nguồn lực; không thay SMART; không scale thuê nhiều vườn cho đến khi schema và quy trình nhập liệu đã chạy thật.**

---

## Phụ lục — Liên kết trong repo (hiện trạng kỹ thuật)

- Định hướng sản phẩm tổng: [`AGENTS.md`](../AGENTS.md), [`BACKLOG.md`](../BACKLOG.md)
- Types: [`src/types/park.ts`](../src/types/park.ts), [`src/types/parkAnimalRecord.ts`](../src/types/parkAnimalRecord.ts)
- Seed pilot: [`src/data/seed-parks.ts`](../src/data/seed-parks.ts)
- Trang công chúng: `/[locale]/park/[slug]`
- CMS đối tác: FireCMS collections `parks`, `parkAnimalRecords` + claim `partnerParkSlug`
