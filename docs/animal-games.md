# Animal games — thêm và vận hành trò chơi

## Cách tổ chức

Firestore là nguồn nội dung duy nhất. `Animal.games` được kiểm tra lúc đọc và khi lưu trong FireCMS. Không import `scripts/` hoặc dữ liệu test vào ứng dụng.

- `/vi/animal/seu-dau-do/game/sarus-migration` và `/vi/animal/rai-ca-long-mui/game/otter-forest-guardian`: đường dẫn ổn định của hai game chiến lược. Thay `/vi/` bằng `/en/` để đổi ngôn ngữ. Một game bật thì `/game` mở trực tiếp, nhiều game thì hiện danh sách.
- `GameRouter.tsx`: registry tải module khi cần; giao diện nhận `animal`, `game`, `locale`, `onComplete`.
- `animal-games.ts`: kiểm tra dữ liệu/CMS, chuyển đổi `miniGame` cũ, bỏ qua loại game đã ngừng (`RETIRED_GAME_TYPES`).
- `migration-journey.ts`, `forest-guardian.ts`: luật chơi thuần, có seed, không phụ thuộc DOM hoặc tài khoản. `game-knowledge-check.ts` chấm phần kiểm tra kiến thức.
- `src/components/features/games/strategy/`: khung game, bản đồ SVG truy cập được bằng bàn phím, hộp kiến thức có nguồn, kiểm tra kiến thức, báo cáo cuối.
- `src/data/sarus-migration-game.ts`, `src/data/otter-guardian-game.ts`: nội dung phát hành (fact có nguồn, câu hỏi, hành động thực tế). Chỉ script phát hành và test đọc các file này.

Chưa có `games` (hoặc null) thì dùng `miniGame` cũ; `games: []` nghĩa là không có game. Không xóa `miniGame` khi triển khai.

`photo-safari` (Sếu) và `river-runner` (Rái cá) đã bị gỡ. Entry cũ còn trong Firestore được bỏ qua thay vì làm hỏng cả danh sách; script phát hành xoá chúng. Thành tích `animal-game:...` người chơi đã đạt vẫn được giữ.

## Game chiến lược: mục tiêu giáo dục

Cả hai game theo cùng vòng lặp: **ra quyết định → thấy hệ quả → đọc kiến thức có nguồn**. Kết thúc thắng thì có kiểm tra kiến thức (câu hỏi dạng quiz, mỗi câu có giải thích), sau đó gọi `onComplete()` một lần. Báo cáo cuối liệt kê kiến thức đã gặp và các hành động người chơi có thể làm ngoài đời. Thua thì xem lại nhật ký và chơi lại; không ghi Passport.

Mọi fact phải có nguồn HTTPS và chỉ nêu điều nguồn ghi. Không bịa số liệu; khi chưa xác minh thì viết định tính. Không dùng tên tỉnh dễ lỗi thời sau sáp nhập; dùng tên địa danh, vườn quốc gia.

### `migration-journey` — Hành trình di cư (Sếu đầu đỏ)

- Bản đồ gồm điểm dừng (`stops`, toạ độ 0–100) và tuyến bay hai chiều (`routes`, số ngày). Đàn (`flockSize`) đi từ `startId` tới `goalId` trong `days` ngày và phải còn ít nhất `minSurvivors` con.
- Mỗi điểm dừng có `food`, `water` (0–3), `threatIds`, `factId`. Mối nguy (`threats`) có `risk` (0–1) và `loss` (số chim mất tối đa), mỗi mối nguy trỏ tới một fact.
- Người chơi khảo sát điểm kề (tốn 1 ngày) để thấy mối nguy, rồi chọn cách nghỉ: kiếm ăn (hồi nhiều, rủi ro ×1), canh gác (rủi ro ×0,45, thêm 1 ngày), ghé nhanh (không hồi, rủi ro ×0,3). Bay tốn 15 năng lượng/ngày; tới nơi khi cạn năng lượng mất 2 con.
- Validator chặn: điểm không tới được đích, đích ngoài tầm số ngày, tham chiếu sai, fact thiếu nguồn.

### `forest-guardian` — Người giữ rừng U Minh (Rái cá lông mũi)

- Các khu (`zones`) có sinh cảnh, nguy cơ cháy, áp lực săn bắt (0–100), số bẫy (0–5), số rái cá. `turns` mùa theo chu kỳ `seasons` (`dry`/`wet`), mỗi mùa `actionPoints` điểm.
- `actions` phải có đúng năm hành động: `patrol` (gỡ 2 bẫy), `water` (giảm 30 nguy cơ cháy), `outreach` (giảm 20 áp lực), `camera` (lộ số rái cá trong khu), `restore` (tăng 15 sinh cảnh); mỗi hành động có chi phí và fact hiện ở lần dùng đầu.
- Cuối mùa: mùa khô có thể cháy than bùn, bẫy mới xuất hiện theo áp lực, rái cá có thể mắc bẫy hoặc bị bắt buôn bán, sinh cảnh tốt và không bẫy thì rái cá sinh sản.
- Thắng khi sau mùa cuối còn ít nhất `targetOtters` cá thể và sinh cảnh trung bình ≥ `targetHabitat`.

Độ khó được kiểm tra bằng mô phỏng trong test: chơi cẩn thận thường thắng, bỏ mặc luôn thua. Khi đổi thông số trong CMS, chạy lại `npm test` với nội dung tương ứng trong `src/data/` hoặc tự chơi thử trước khi bật.

## Phát hành hai game chiến lược

Ứng dụng cũ từ chối loại game chưa biết khi parse `games`. **Deploy mã Next.js mới trước**, rồi mới ghi Firestore. Chạy từ root với Node 22+ và `.env.local` hiện có:

```sh
node --import tsx --env-file=.env.local scripts/publish-strategy-games.ts --inspect
node --import tsx --env-file=.env.local scripts/publish-strategy-games.ts --publish
```

`--publish` với `animals/seu-dau-do` và `animals/rai-ca-long-mui`: xoá entry `photo-safari`/`river-runner` khỏi `games` (và `gameDrafts` nếu có), thêm game mới (`enabled=true`), giữ `legacy-quiz` và `miniGame`. Script sao lưu, ghi trong transaction có kiểm tra thời điểm cập nhật, đọc lại để xác minh và bỏ qua nếu ID game đã tồn tại. Để quay lui, ưu tiên tắt game trong CMS; nếu cần khôi phục chính xác:

```sh
node --import tsx --env-file=.env.local scripts/publish-strategy-games.ts --restore .cache/strategy-games/backup-<slug>-<timestamp>.json
```

Restore từ chối nếu các trường đã bị sửa sau khi phát hành. Không cần thay Firebase rules/indexes.

## Cấu hình Ecosystem arcade trong CMS

Chọn `ecosystem-arcade`, version `1`. Các trường có nhãn **Arcade** cho phép chỉnh thời gian, kích thước thế giới, ảnh sân chơi/atlas, số hàng/cột atlas, ba sprite nhân vật, hai ngưỡng trưởng thành, số mồi sau trưởng thành, số loài cần nhận biết và cân bằng tối thiểu. Khai báo từng loài cùng vai trò, sprite, năng lượng, điểm, tác động cân bằng và kiến thức VI/EN có nguồn.

Upload tài nguyên mới lên Cloudinary rồi dán URL HTTPS vào CMS. Đường dẫn `/images/` của game cá sấu đã phát hành vẫn được hỗ trợ. Mọi mục tiêu hoàn thành phải cùng được đáp ứng; `onPreSave` kiểm tra cấu hình trước khi lưu. Game hiện vẫn dùng lời hướng dẫn về cá sấu/Mũi Cà Mau, nên đổi nhân vật hoặc bối cảnh cần cập nhật nội dung giao diện tương ứng.

Điều khiển cảm ứng nằm dưới canvas và hiện trên thiết bị có con trỏ cảm ứng, kể cả tablet và điện thoại ngang. Bàn phím chỉ điều khiển khi canvas có focus; bắt đầu lượt chơi tự đưa focus vào canvas. Chuyển focus, chuyển ứng dụng hoặc ẩn tab sẽ xóa trạng thái phím đang giữ.

## Thêm một loại game mới

1. Bổ sung `GameType` và giá trị tương ứng trong `GAME_TYPES`/enum CMS.
2. Định nghĩa config, viết validator và thêm trường CMS. Không dùng `any` hay chỉ ép kiểu dữ liệu từ Firestore.
3. Tạo component theo `GameModuleProps`; gọi `onComplete()` khi người chơi thực sự hoàn thành. Không tự tạo tem quiz hay ghi user progress từ engine.
4. Đăng ký module trong `gameModules`, chọn `content` hoặc `immersive`, dùng dynamic import và validator. Cập nhật danh sách loại hỗ trợ trong `hasPlayableGames` để catalog/bản đồ nhận biết game mới.
5. Thêm bản dịch VI/EN và test hành vi; đăng ký test mới trong `package.json`.

Game mới dùng ID thành tích `animal-game:<animalSlug>:<gameId>`, nên hai game cùng loại vẫn độc lập. Chơi lại không cộng trùng. Adapter cũ giữ `quiz_<slug>` và `matching_<slug>` cùng các stamp đã có. Loại mới tự tham gia thành tích `completed_games`; thêm huy hiệu riêng là thay đổi độc lập.

## Thêm một loại game mới

1. Bổ sung `GameType` và giá trị tương ứng trong `GAME_TYPES`/enum CMS.
2. Định nghĩa config, viết validator và thêm trường CMS. Không dùng `any` hay chỉ ép kiểu dữ liệu từ Firestore.
3. Tạo component theo `GameModuleProps`; gọi `onComplete()` khi người chơi thực sự hoàn thành. Không tự tạo tem quiz hay ghi user progress từ engine.
4. Đăng ký module trong `gameModules`, chọn `content` hoặc `immersive`, dùng dynamic import và validator. Cập nhật danh sách loại hỗ trợ trong `hasPlayableGames` để catalog/bản đồ nhận biết game mới.
5. Thêm bản dịch VI/EN và test hành vi; đăng ký test mới trong `package.json`.

Game mới dùng ID thành tích `animal-game:<animalSlug>:<gameId>`, nên hai game cùng loại vẫn độc lập. Chơi lại không cộng trùng. Adapter cũ giữ `quiz_<slug>` và `matching_<slug>` cùng các stamp đã có. Loại mới tự tham gia thành tích `completed_games`; thêm huy hiệu riêng là thay đổi độc lập.

## Xác nhận trước phát hành

Chạy `npm test`, `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`. Chơi thử cả thắng và thua ở VI/EN, trên điện thoại dọc và bằng bàn phím (Tab tới điểm trên bản đồ, Enter để chọn). Xác nhận Passport ghi `animal-game:<slug>:<gameId>` một lần sau kiểm tra kiến thức, và chơi lại không cộng trùng.

## Kiểm tra với giới hạn tài nguyên

`npm test` chạy từng file (`--test-concurrency=1`); Next build dùng 2 worker.
Chạy lần lượt test → lint → typecheck → format → build, không chạy song song
với Chromium. Có thể đặt `NODE_OPTIONS=--max-old-space-size=1024` cho kiểm tra
mã nguồn và `--max-old-space-size=1536` cho build.
