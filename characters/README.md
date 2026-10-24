# Ảnh gốc nhân vật

Ảnh gốc (thường do AI tạo, đội duyệt rồi mới dùng). Game không đọc thẳng thư mục này: ảnh được cắt bằng `npm run sprites` rồi xuất WebP sang `public/`.

## Thư mục

- `eneden-deer/`: bảng linh vật nai Eneden (Edi), dùng cho chatbot và game.
- `game/`: ảnh gốc cho game "Sổ Tay Của Ngoại".
- `game/background/`: tile mặt đất (`nen_*.png`, làm liền mép bằng `npm run textures`) và các tấm đạo cụ bối cảnh.
- `game/boxes/`: khung cắt (`boxes.json`) cho những tấm phải cắt tay, đặt tên trùng tấm ảnh gốc.
- `game/_bo/`: tấm không dùng (sai màu, sai hình thái…), giữ lại để so sánh khi tạo lại. Không commit.

## Đặt tên

`<nhân-vật>_<nội-dung>.png`, chữ thường, không dấu, các từ nối bằng gạch ngang. Tên nhân vật trùng với tên sprite trong game và với slug loài trên Firestore.

| Nhân vật      | Tiền tố         | Ví dụ                                                    |
| ------------- | --------------- | -------------------------------------------------------- |
| Út            | `ut`            | `ut_bang-thiet-ke.png`                                   |
| Ông ngoại     | `ong-ngoai`     | `ong-ngoai_bang-thiet-ke.png`, `ong-ngoai_chan-dung.png` |
| Cô Ba         | `co-ba`         | `co-ba_bang-thiet-ke.png`                                |
| Chú Tư        | `chu-tu`        | `chu-tu_chan-dung.png`                                   |
| Chị Mai       | `chi-mai`       | `chi-mai_chan-dung.png`                                  |
| Loài động vật | slug loài       | `seu-dau-do_tu-the.png`, `co-oc_tu-the.png`              |
| Đạo cụ, nền   | `dao-cu`, `nen` | `dao-cu_luoi-bay-chim.png`, `nen_dong-nang.png`          |

Nội dung thường gặp: `bang-thiet-ke` (bảng nhân vật: các góc nhìn, biểu cảm), `chan-dung` (biểu cảm cho hội thoại), `tu-the` (các tư thế), `mua`, `bay`, `bi-thuong`… Tấm thứ hai cùng nội dung thì thêm số: `seu-dau-do_tu-the-2.png`.

Sprite sau khi cắt (trong `public/images/games/so-tay/`) dùng cùng tiền tố, thêm tên tư thế hoặc biểu cảm: `seu-dau-do_dung.webp`, `ong-ngoai_cuoi.webp`, `ut-gai_truoc.webp` (Út có hai kiểu ngoại hình: `ut-gai`, `ut-trai`). Biểu cảm dùng đúng tên trong `src/types/so-tay.ts` (`cuoi`, `nghen`, `tram-ngam`…).

Cách cắt: xem mục "Cắt tấm hình thành từng sprite" trong `docs/so-tay-cua-ngoai-chuong-1.md`.
