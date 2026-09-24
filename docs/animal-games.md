# Animal games — thêm và vận hành trò chơi

## Cách tổ chức

Firestore là nguồn nội dung duy nhất. `Animal.games` được kiểm tra lúc đọc và khi lưu trong FireCMS. Không import `scripts/content/` hoặc dữ liệu test vào ứng dụng.

- `/vi/animal/seu-dau-do/game`: một game bật thì mở trực tiếp, nhiều game thì hiện danh sách.
- `/vi/animal/seu-dau-do/game/sarus-photo-safari`: đường dẫn ổn định của game Sếu. Thay `/vi/` bằng `/en/` để đổi ngôn ngữ.
- `GameRouter.tsx`: registry tải module khi cần; giao diện nhận `animal`, `game`, `locale`, `onComplete`.
- `animal-games.ts`: kiểm tra dữ liệu/CMS và chuyển đổi `miniGame` cũ.
- `photo-safari.ts`: luật chụp, tọa độ và hành vi; không phụ thuộc DOM hoặc tài khoản.
- `safari-canvas.ts`: vẽ, camera, chuột, touch, bàn phím, cắt ảnh. Trạng thái từng frame không ghi vào Zustand/Firestore.
- `PhotoSafariGame.tsx`: hướng dẫn, album, fact, kết quả. Hoàn thành được gửi về store qua callback chung.

Chưa có `games` (hoặc null) thì dùng `miniGame` cũ; `games: []` nghĩa là không có game. Không xóa `miniGame` khi triển khai. Với Sếu, danh sách mới chỉ bật game chụp ảnh; cấu hình quiz cũ được giữ nguyên trong document để có thể khôi phục.

## Thêm màn chơi cùng cơ chế

1. Mở animal trong FireCMS, vào **Games — danh sách trò chơi**.
2. Tạo ID chữ thường, số, dấu gạch ngang, ví dụ `wetland-observation`. ID phải giữ ổn định sau khi phát hành vì dùng để ghi nhận thành tích.
3. Chọn `photo-safari`, version `1`, điền tên/mô tả tiếng Việt và tiếng Anh.
4. Upload ảnh nền và sprite atlas lên Cloudinary. Nền chứa cảnh vật; không vẽ sẵn cá thể cần tìm vào nền. Atlas phải có alpha; khai báo 4 hình chữ nhật pixel ảnh gốc theo thứ tự đứng, đi, ăn, cảnh giác. Mỗi khung chứa toàn bộ cá thể, hướng đầu lên trên.
5. Nhập kích thước bản đồ và kích thước cá thể trong hệ tọa độ bản đồ. Các vùng là hình chữ nhật, tọa độ bắt đầu từ góc trên trái. Dùng ảnh nền tương ứng để chọn vị trí; bản đầu chưa có trình kéo thả.
6. Mỗi cá thể có ID riêng, `zoneId`, `factId`, ít nhất hai điểm đường đi trong vùng. Để khoảng trống tối thiểu bằng nửa đường chéo sprite giữa đường đi và mép vùng. Số cá thể cấu hình là mục tiêu hoàn thành, không cố định trong engine.
7. Mỗi fact có ID, nội dung VI/EN và nguồn HTTPS. Bản đầu hỗ trợ 1–30 cá thể.
8. Điền ngưỡng: `minRatio=0.2`, `maxRatio=0.55`, `scareDelay=0.6`, `calmDelay=3`; tốc độ đi/né tính bằng đơn vị bản đồ/giây. Tỷ lệ xét theo độ dài sprite trước khi xoay chia chiều cao khung, tránh đổi trạng thái khoảng cách chỉ vì chim đổi hướng.
9. Lưu, mở URL trực tiếp trên desktop và mobile, xác nhận mỗi cá thể đều chụp được rồi bật `enabled`. Các trường không thuộc loại game có thể để trống; cấu hình không hợp lệ bị chặn khi lưu.

Nội dung trong `animals` vốn được đọc công khai. `enabled=false` chỉ tắt trải nghiệm trong UI, không phải cơ chế bảo mật bản nháp.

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

## Tài nguyên và phát hành Sếu

Tài nguyên gốc và prompt: `assets/games/sarus/`. Dữ liệu soạn sẵn dành riêng cho triển khai: `scripts/content/sarus-game.ts`.

Chạy từ root với Node 22+, cấu hình `.env.local` hiện có; không đưa thông tin đăng nhập vào dòng lệnh hoặc commit.

```sh
node --import tsx --env-file=.env.local scripts/publish-sarus-game.ts --inspect
node --import tsx --env-file=.env.local scripts/publish-sarus-game.ts --prepare
node --import tsx --env-file=.env.local scripts/publish-sarus-game.ts --publish
```

`--inspect` chỉ đọc `animals/seu-dau-do`. `--prepare` upload ảnh với tên mới, tạo `.cache/sarus-game/manifest.json`, chưa sửa Firestore. `--publish` kiểm tra config, sao lưu trường games, rồi ghi trong transaction có kiểm tra thời điểm cập nhật để không ghi đè sửa đổi đồng thời. Game đã tồn tại thì script dừng; sửa nội dung bằng CMS. Cấu hình Firebase rules hiện có đã cho phép đọc animal và giới hạn viết theo admin; không cần mở thêm quyền.

Để quay lui, ưu tiên tắt game trong CMS. Nếu cần quay về chính xác trường games trước phát hành, dùng đường dẫn backup thật do script trả về:

```sh
node --import tsx --env-file=.env.local scripts/publish-sarus-game.ts --restore .cache/sarus-game/backup-<timestamp>.json
```

Script restore từ chối nếu các game khác đã được sửa. Không xóa tài nguyên Cloudinary hoặc các trường animal khác. Giữ backup ở nơi bền vững trước khi dọn cache.

## Xác nhận trước phát hành

Chạy `npm test`, `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`. Kiểm tra game cũ, URL sai/game tắt, ảnh lỗi có thử lại, CORS cho ảnh chụp, VI/EN và điện thoại dọc/ngang.

Một lượt hoàn chỉnh phải có đủ sáu ảnh khác nhau, fact tương ứng, popup hoàn thành, chơi lại 0/6 và thành tích không trùng. Kéo không chụp nhầm; pinch không chụp; quá gần thì né, lùi xa thì bình tĩnh; mở popup/album và ẩn tab tạm dừng. Tải lại trang không giữ lượt dở hoặc album; thành tích đã hoàn thành được lưu theo cơ chế Passport hiện có.

Việc cập nhật nội dung Firestore không triển khai mã Next.js lên website. Chỉ công bố URL website sau khi bản ứng dụng đã được deploy qua quy trình hiện có.

## River runner — rái cá lông mũi

Module `river-runner`, version `1`, game ID `otter-river-runner`, animal thật
`rai-ca-long-mui` (Lutra sumatrana). Canvas 2D vẽ phối cảnh giả 3D bằng code,
không có asset cần upload. Engine và lưu kỷ lục ở `src/lib/river-runner.ts`;
UI, renderer nằm trong `src/components/features/games/river-runner/`.

- Ba làn, tự bơi vô tận. Trái/phải đổi một làn, lên nhảy; giữ phím không lặp,
  không nhảy kép, được đổi làn trên không. Mobile có vuốt và ba nút.
- Mỗi cá bằng một điểm. Cá mặt nước cần bơi tới, cá trên cao cần nhảy.
  Gỗ/chai nhỏ có thể nhảy; cụm rác có lốp xe phải đổi làn. Một va chạm kết thúc lượt.
- Mỗi hàng vật cản có một làn trống; giới hạn cấu hình đảm bảo đủ thời gian
  phản ứng và chuyển hai làn giữa các hàng. Tốc độ mặc định tăng 12 → 24 trong 90 giây.
- CMS chỉnh `initialSpeed`, `maximumSpeed`, `accelerationSeconds`,
  `spawnIntervalSeconds`, `laneChangeSeconds`, `jumpSeconds`.
  Validator chặn cấu hình ngoài giới hạn gameplay; không thay đổi ba làn/một mạng.
- Ẩn tab, mất focus hoặc bấm tạm dừng sẽ ngừng mô phỏng, tiếp tục bằng nút.
  Kỷ lục localStorage dùng khóa `eneden-river-runner-v1:<animalSlug>:<gameId>`;
  dùng chung VI/EN, không đồng bộ tài khoản. Chơi lại/reload xóa lượt dở.
  Module không gọi `onComplete` và không cấp tem Passport.

### Phát hành an toàn với ứng dụng cũ

Ứng dụng cũ từ chối loại game chưa biết ngay khi parse `games`, kể cả
`enabled=false`. Vì vậy, trước khi deploy code mới, chỉ lưu vào `gameDrafts`:

```sh
node --import tsx --env-file=.env.local scripts/publish-otter-game.ts --inspect
node --import tsx --env-file=.env.local scripts/publish-otter-game.ts --stage
```

`gameDrafts` là vùng soạn nội dung trong FireCMS, không được catalog/runtime đọc;
`enabled=true` tại đây cũng không phát hành. Dữ liệu animal vẫn công khai, nên
đây không phải vùng chứa nội dung bí mật. Script sao lưu trường bị sửa và đọc lại
để xác minh; dừng nếu ID đã tồn tại hoặc document bị sửa đồng thời.

Sau khi deploy và xác minh ứng dụng/CMS hỗ trợ `river-runner`, chạy:

```sh
node --import tsx --env-file=.env.local scripts/publish-otter-game.ts --publish --app-ready
```

`--app-ready` là xác nhận của người vận hành, không phải kiểm tra deployment tự động.
Script lấy cấu hình đã sửa trong `gameDrafts` (nếu có), thêm vào `games` với
`enabled=false`. Quiz legacy được đưa vào danh sách với ID `legacy-quiz` và giữ
định danh thành tích cũ. Với ID dành riêng `legacy-quiz`/`legacy-matching`, nội dung
vẫn đọc từ `miniGame`; sửa quiz này tại `miniGame`, không sửa bản sao config trong Games.
Không xóa `miniGame`. Sau đó bật riêng runner trong Games ở CMS và kiểm tra:

- `/vi/animal/rai-ca-long-mui/game/otter-river-runner` và đường dẫn `/en/` tương ứng.
- Danh sách `/animal/rai-ca-long-mui/game` có quiz cũ và runner.
- Trang animal/bản đồ dẫn được đến game; điểm, pause, replay, kỷ lục, mobile hoạt động.

Ưu tiên tắt runner trong CMS khi rollback. Nếu chưa có sửa đổi khác, khôi phục đúng
trường `games` hoặc `gameDrafts` bằng backup do script in ra:

```sh
node --import tsx --env-file=.env.local scripts/publish-otter-game.ts --restore .cache/otter-game/backup-<timestamp>.json
```

Giữ backup ngoài cache trước khi dọn máy. Không cần thay Firebase rules/indexes.

### Kiểm tra với giới hạn tài nguyên

`npm test` chạy từng file (`--test-concurrency=1`); Next build dùng 2 worker.
Chạy lần lượt test → lint → typecheck → format → build, không chạy song song
với Chromium. Có thể đặt `NODE_OPTIONS=--max-old-space-size=1024` cho kiểm tra
mã nguồn và `--max-old-space-size=1536` cho build.

Runner không giữ vật thể đã trôi qua, không sao chép/sắp xếp mảng mỗi frame;
canvas giới hạn DPR 1.5 và ngừng requestAnimationFrame ở menu/pause/game over.
Test mô phỏng 10 phút kiểm tra mảng vật thể được tái sử dụng và không vượt 80 mục.
Browser QA chỉ chạy một browser/tab, có thời hạn và đóng browser/server trong
`finally`; không dùng deep equality trên buffer ảnh (diff lớn có thể làm đầy RAM).
