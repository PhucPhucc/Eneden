# Animal games — thêm và vận hành trò chơi

## Cách tổ chức

Firestore là nguồn nội dung duy nhất. `Animal.games` được kiểm tra lúc đọc và khi lưu trong FireCMS. Không import `scripts/` hoặc dữ liệu test vào ứng dụng.

- `/vi/animal/seu-dau-do/game/sarus-migration` và `/vi/animal/rai-ca-long-mui/game/otter-forest-guardian`: đường dẫn ổn định của hai game nhập vai (Sếu, Rái cá). Thay `/vi/` bằng `/en/` để đổi ngôn ngữ. Một game bật thì `/game` mở trực tiếp, nhiều game thì hiện danh sách.
- `GameRouter.tsx`: registry tải module khi cần; giao diện nhận `animal`, `game`, `locale`, `onComplete`.
- `animal-games.ts`: kiểm tra dữ liệu/CMS, chuyển đổi `miniGame` cũ, bỏ qua loại game đã ngừng (`RETIRED_GAME_TYPES`).
- `crane-flight.ts`, `otter-river.ts`: luật chơi thuần, có seed (sinh chặng, va chạm, sự kiện), không phụ thuộc DOM hoặc tài khoản.
- `src/components/features/games/crane-flight/`, `otter-river/`: vẽ cảnh bằng Canvas 2D (parallax, hoạt ảnh con vật) và điều khiển chuột, phím, cảm ứng. `adventure/` chứa phần dùng chung: vòng lặp canvas (`use-game-canvas`), máy trạng thái và hàng đợi thẻ kiến thức (`use-adventure`), khung HUD/overlay (`AdventureFrame`), sổ tay cuối màn, nút giữ.
- `ecosystem-arcade.ts` (lib) chứa luật chơi và mô phỏng của arcade cá sấu; `ecosystem-arcade/` có renderer canvas (`ecosystem-renderer.ts`) và các panel (`ArcadeParts.tsx`).
- `src/data/sarus-migration-game.ts`, `src/data/otter-guardian-game.ts`, `src/data/mekong-croc-game.ts`: nội dung phát hành (chặng, thẻ kiến thức có nguồn, hành động thực tế). Chỉ script phát hành và test đọc các file này.

Chưa có `games` (hoặc null) thì dùng `miniGame` cũ; `games: []` nghĩa là không có game. Không xóa `miniGame` khi triển khai.

`photo-safari` (Sếu) và `river-runner` (Rái cá) đã bị gỡ. Entry cũ còn trong Firestore được bỏ qua thay vì làm hỏng cả danh sách; script phát hành xoá chúng.

## Game nhập vai: học qua trải nghiệm

Người chơi điều khiển trực tiếp con vật. Kiến thức hiện ra **đúng lúc chuyện xảy ra**, dưới dạng một thẻ ngắn (một câu, tối đa 200 ký tự) không làm dừng game; game chạy chậm lại khoảng 1,4 giây để kịp đọc, các thẻ đến cùng lúc thì hiện lần lượt. Cuối game, "Sổ tay thiên nhiên" gom các thẻ đã mở kèm nguồn, các thẻ chưa mở bị khoá để khuyến khích chơi lại, và có danh sách việc người chơi có thể làm ngoài đời. Về đích thì gọi `onComplete()` một lần.

Mọi thẻ phải có nguồn HTTPS và chỉ nêu điều nguồn ghi. Không bịa số liệu. Không dùng tên tỉnh dễ lỗi thời sau sáp nhập.

Mỗi thẻ gắn với một `trigger` (khoảnh khắc trong game) hoặc được một chặng tham chiếu qua `cardId` (hiện khi bắt đầu chặng). Mỗi trigger chỉ có một thẻ.

### `migration-journey` — Sếu bay di cư

- Game cuộn ngang. Đàn `flockSize` con bay qua các `stages` (cảnh vật: `forest`, `floodplain`, `river`, `grassland`) và phải về đích với ít nhất `minSurvivors` con. Người chơi chỉnh độ cao bằng chuột, kéo cảm ứng, phím ↑ ↓ hoặc nút trên điện thoại.
- Mật độ chướng ngại mỗi chặng (0–1): `powerLines` (va chạm mất một con), `poisonFields` (đáp xuống mất một con), `dryWetlands` (đáp xuống không có thức ăn), `sedgeFields` (đáp xuống đào củ năng, hồi năng lượng). Engine luôn đặt đồng cỏ năng đủ dày để có thể hồi sức. Hết năng lượng thì mất một con.
- Trigger: `intro`, `sedge`, `power-line`, `poison`, `dry-wetland`, `arrival`.

### `forest-guardian` — Rái cá bơi kênh rạch U Minh

- Game cuộn ngang dưới nước. Mỗi chặng có `season` (`dry` thì mực nước thấp), `fishGoal`, mật độ `traps` (bẫy kẹp ở vùng nước nông), `poachers` (ghe săn có đèn rọi: ở trong vùng sáng quá lâu thì mất mạng) và `smoke` (khói cháy than bùn: ngoi lên thở trong khói thì mất mạng). Có `hearts` mạng.
- Rái cá phải ngoi lên thở. Tới hang mà chưa đủ cá thì mất một mạng và chơi lại chặng đó. Mỗi chặng có một bẫy ảnh, đi qua gần mặt nước thì được "chụp hình".
- Trigger: `intro`, `fish`, `trap`, `poacher`, `fire`, `camera`, `den`.

Độ khó được kiểm tra trong test bằng bot mô phỏng: người chơi chú ý thường thắng, chơi thụ động thì thua. Khi đổi thông số trong CMS, chạy lại `npm test` với nội dung tương ứng trong `src/data/` hoặc tự chơi thử trước khi bật.

## Phát hành hai game

Cấu hình trong Firestore phải khớp với mã đang chạy: bản web cũ không đọc được cấu hình mới và ngược lại. **Deploy mã Next.js mới trước, rồi chạy `--publish` ngay**; trong khoảng giữa hai bước, trang game sẽ báo nội dung chưa sẵn sàng. Chạy từ root với Node 22+ và `.env.local` hiện có:

```sh
node --import tsx --env-file=.env.local scripts/publish-adventure-games.ts --inspect
node --import tsx --env-file=.env.local scripts/publish-adventure-games.ts --publish
```

`--publish` với `animals/seu-dau-do` và `animals/rai-ca-long-mui`: xoá entry `photo-safari`/`river-runner` khỏi `games` (và `gameDrafts` nếu có), thêm game mới (`enabled=true`) hoặc thay cấu hình của game cùng ID (giữ nguyên trạng thái bật/tắt), giữ `legacy-quiz` và `miniGame`. Script sao lưu, ghi trong transaction có kiểm tra thời điểm cập nhật và đọc lại để xác minh. Để quay lui, ưu tiên tắt game trong CMS; nếu cần khôi phục chính xác:

```sh
node --import tsx --env-file=.env.local scripts/publish-adventure-games.ts --restore .cache/adventure-games/backup-<slug>-<timestamp>.json
```

Restore từ chối nếu các trường đã bị sửa sau khi phát hành. Không cần thay Firebase rules/indexes.

Game cá sấu (`ecosystem-arcade`, tài liệu `Crocodylus porosus`) dùng script riêng với cùng ba chế độ `--inspect`, `--publish`, `--restore`:

```sh
node --import tsx --env-file=.env.local scripts/publish-mekong-croc-game.ts --inspect
```

## Cấu hình Ecosystem arcade trong CMS

Chọn `ecosystem-arcade`, version `1`. Các trường có nhãn **Arcade** cho phép chỉnh thời gian, kích thước thế giới, ảnh sân chơi/atlas, số hàng/cột atlas, ba sprite nhân vật, hai ngưỡng trưởng thành, số mồi sau trưởng thành, số loài cần nhận biết và cân bằng tối thiểu. Khai báo từng loài cùng vai trò, sprite, năng lượng, điểm, tác động cân bằng và kiến thức VI/EN có nguồn.

Upload tài nguyên mới lên Cloudinary rồi dán URL HTTPS vào CMS. Đường dẫn `/images/` của game cá sấu đã phát hành vẫn được hỗ trợ. Mọi mục tiêu hoàn thành phải cùng được đáp ứng; `onPreSave` kiểm tra cấu hình trước khi lưu. Game hiện vẫn dùng lời hướng dẫn về cá sấu/Mũi Cà Mau, nên đổi nhân vật hoặc bối cảnh cần cập nhật nội dung giao diện tương ứng.

Điều khiển cảm ứng nằm dưới canvas và hiện trên thiết bị có con trỏ cảm ứng, kể cả tablet và điện thoại ngang. Bàn phím chỉ điều khiển khi canvas có focus; bắt đầu lượt chơi tự đưa focus vào canvas. Chuyển focus, chuyển ứng dụng hoặc ẩn tab sẽ xóa trạng thái phím đang giữ.

## Cấu hình Typing trong CMS

Chọn `typing`, version `1`. Các trường có nhãn **Typing** / **Cò ốc** cho phép chỉnh:

- **Thời gian chơi** (`durationSeconds`, 15–300 giây, mặc định 60) và **điểm mục tiêu** (`targetScore`, mặc định 50; đúng +10, sai −5).
- **Tốc độ rơi** (`fallSpeed`, 1–20) và **khoảng cách xuất hiện** (`spawnIntervalMs`, 500–10000 ms).
- **Danh sách từ** (`typingWords`, 1–100 từ): bật _Từ đúng với con vật_ cho từ đúng, tắt cho từ sai (từ gây nhiễu). Mỗi từ cần chữ VI/EN không trùng và giải thích VI/EN; phải có ít nhất một từ đúng.
- **Âm thanh** (`correctSoundUrl`, `incorrectSoundUrl`): kéo thả file âm thanh ngắn, CMS tự upload lên Cloudinary (`eneden/games/typing`). Âm đúng phát khi gõ trúng từ đúng; âm sai phát khi gõ từ sai hoặc gõ không khớp thẻ nào. Để trống sẽ dùng tiếng mặc định; người chơi có nút tắt/bật âm thanh.

## Thêm một loại game mới

1. Bổ sung `GameType` và giá trị tương ứng trong `GAME_TYPES`/enum CMS.
2. Định nghĩa config, viết validator và thêm trường CMS. Không dùng `any` hay chỉ ép kiểu dữ liệu từ Firestore.
3. Tạo component theo `GameModuleProps`; gọi `onComplete()` khi người chơi thực sự hoàn thành. Không tự tạo tem quiz hay ghi user progress từ engine.
4. Đăng ký module trong `gameModules`, chọn `content` hoặc `immersive`, dùng dynamic import và validator. Thêm loại mới vào `PLAYABLE_GAME_TYPES` (`animal-games.ts`) để catalog/bản đồ nhận biết game mới.
5. Thêm bản dịch VI/EN và test hành vi; đăng ký test mới trong `package.json`.

Khi thắng, `GameRouter` ghi sự kiện Passport `game:<animalSlug>:<gameId>` (adapter cũ dùng `gameId` là `legacy-quiz`/`legacy-matching`), nên hai game cùng loại vẫn độc lập và chơi lại không cộng trùng. Mọi game của một loài cùng đóng một tem Game trên trang hộ chiếu của loài đó, và đều được tính vào thành tựu `first-game`/`game-ranger`.

## Xác nhận trước phát hành

Chạy `npm test`, `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`. Chơi thử cả thắng và thua ở VI/EN, bằng chuột, bàn phím (focus vào canvas) và trên điện thoại dọc. Xác nhận Passport ghi `game:<slug>:<gameId>` một lần khi về đích, và chơi lại không cộng trùng.

## Kiểm tra với giới hạn tài nguyên

`npm test` chạy từng file (`--test-concurrency=1`); Next build dùng 2 worker.
Chạy lần lượt test → lint → typecheck → format → build, không chạy song song
với Chromium. Có thể đặt `NODE_OPTIONS=--max-old-space-size=1024` cho kiểm tra
mã nguồn và `--max-old-space-size=1536` cho build.
