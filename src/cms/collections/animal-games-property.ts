import type { NumberProperty, Property } from "@firecms/core";

const string = (name: string): Property => ({ dataType: "string", name });
const numeric = (name: string): NumberProperty => ({
  dataType: "number",
  name,
});
/** Uploads straight to Cloudinary; Firestore keeps only the HTTPS URL. */
const typingSound = (name: string, description: string): Property => ({
  dataType: "string",
  name,
  description,
  storage: {
    storagePath: "eneden/games/typing",
    acceptedFiles: ["audio/*"],
  },
});
const array = (
  name: string,
  properties: Record<string, Property>,
): Property => ({
  dataType: "array",
  name,
  of: { dataType: "map", properties },
});

export const animalGamesProperty = {
  dataType: "array",
  name: "Games — danh sách trò chơi",
  description:
    "Mọi game của loài nằm ở đây. Danh sách rỗng: không có game. Tắt enabled để ẩn một game mà không xóa. ID phải ổn định; đổi ID tạo thành tích mới.",
  of: {
    dataType: "map",
    properties: {
      id: { ...string("Game ID"), validation: { required: true } },
      type: {
        dataType: "string",
        name: "Game type",
        enumValues: {
          "migration-journey": "Migration journey — sếu bay di cư",
          "forest-guardian": "Forest guardian — rái cá bơi kênh rạch U Minh",
          "ecosystem-arcade": "Ecosystem arcade — cân bằng sinh thái",
          "path-home": "Đường nhỏ về nhà (khung thử nghiệm)",
          "habitat-builder": "Một góc nhà xanh (khung thử nghiệm)",
          typing: "Typing — gõ chữ cùng cò ốc",
          quiz: "Quiz",
          matching: "Matching",
          puzzle: "Puzzle (chưa hỗ trợ)",
          sort: "Sort (chưa hỗ trợ)",
        },
      },
      version: { dataType: "number", name: "Config version", defaultValue: 1 },
      enabled: {
        dataType: "boolean",
        name: "Bật trò chơi",
        defaultValue: false,
      },
      titleVi: string("Tên (VI)"),
      titleEn: string("Title (EN)"),
      descriptionVi: string("Mô tả (VI)"),
      descriptionEn: string("Description (EN)"),
      config: {
        dataType: "map",
        name: "Cấu hình theo loại trò chơi",
        description:
          "Migration journey và forest guardian dùng stages, cards (thẻ kiến thức 1 câu) và takeaways. Ecosystem arcade dùng sân chơi, atlas, loài và mục tiêu. Typing dùng thời gian, điểm mục tiêu, danh sách từ đúng/sai và âm thanh. Quiz dùng questions. Matching dùng pairs.",
        properties: {
          fallSpeed: {
            ...numeric("Cò ốc — tốc độ rơi (% chiều cao/giây)"),
            description: "1–20. Mặc định 5; số càng lớn chữ rơi càng nhanh.",
            validation: { min: 1, max: 20, integer: true },
          },
          spawnIntervalMs: {
            ...numeric("Cò ốc — khoảng cách xuất hiện từ (mili giây)"),
            description:
              "500–10000. Mặc định 2400 (2,4 giây); tối đa 3 thẻ cùng lúc.",
            validation: { min: 500, max: 10000, integer: true },
          },
          durationSeconds: {
            ...numeric("Arcade/Typing — thời gian chơi (giây)"),
            description:
              "Typing: 15–300 giây, mặc định 60. Hết giờ mà chưa đủ điểm mục tiêu thì người chơi phải chơi lại.",
          },
          targetScore: {
            ...numeric("Typing — điểm mục tiêu"),
            description:
              "Mặc định 50. Đúng +10, chọn sai −5; không nhân điểm theo combo.",
          },
          companionImageUrl: {
            ...string("Typing — ảnh con vật (tuỳ chọn)"),
            description:
              "URL HTTPS Cloudinary, PNG/WebP nền trong suốt; chưa có ảnh sẽ dùng sticker dấu chân.",
          },
          correctSoundUrl: typingSound(
            "Typing — âm thanh khi nhập đúng (tuỳ chọn)",
            "Phát khi người chơi gõ trúng từ đúng. Kéo thả file MP3/WAV/OGG ngắn (dưới 2 giây); để trống sẽ dùng tiếng “ting” mặc định.",
          ),
          incorrectSoundUrl: typingSound(
            "Typing — âm thanh khi nhập sai (tuỳ chọn)",
            "Phát khi người chơi gõ từ sai hoặc gõ không khớp thẻ nào. Kéo thả file MP3/WAV/OGG ngắn; để trống sẽ dùng tiếng “bụp” mặc định.",
          ),
          typingWords: array("Typing — từ đúng/sai và kiến thức (1–100 từ)", {
            id: string("ID từ (tuỳ chọn)"),
            word: string("Từ VI (tối đa 40 ký tự)"),
            wordEn: string("Word EN (max 40 characters)"),
            category: {
              dataType: "string",
              name: "Nhóm",
              enumValues: {
                habitat: "Nơi sống",
                food: "Thức ăn",
                behavior: "Tập tính",
                threat: "Mối đe doạ",
                misc: "Khác",
              },
            },
            isValidForAnimal: {
              dataType: "boolean",
              name: "Từ đúng với con vật",
              description:
                "Bật = từ đúng (+10 điểm). Tắt = từ sai (−5 điểm). Phải có ít nhất một từ đúng.",
              validation: { required: true },
            },
            factVi: string("Giải thích VI (bắt buộc, kể cả từ sai)"),
            factEn: string("Explanation EN (required, including distractors)"),
            sourceUrl: {
              dataType: "string",
              name: "Nguồn HTTPS (tuỳ chọn)",
              url: true,
            },
          }),
          worldWidth: numeric("Arcade — chiều rộng thế giới"),
          worldHeight: numeric("Arcade — chiều cao thế giới"),
          arenaImageUrl: {
            ...string("Arcade — URL ảnh sân chơi Cloudinary"),
            description:
              "Dán URL HTTPS Cloudinary. Hỗ trợ đường dẫn /images/ của game đã phát hành.",
          },
          atlasImageUrl: {
            ...string("Arcade — URL sprite atlas Cloudinary"),
            description:
              "Dán URL HTTPS Cloudinary của atlas có nền trong suốt.",
          },
          atlasColumns: numeric("Arcade — số cột atlas"),
          atlasRows: numeric("Arcade — số hàng atlas"),
          playerSpriteIndices: {
            dataType: "array",
            name: "Arcade — 3 chỉ số sprite theo thứ tự giai đoạn 1, 2, 3",
            of: { dataType: "number" },
          },
          stageThresholds: {
            dataType: "array",
            name: "Arcade — 2 ngưỡng năng lượng để đạt giai đoạn 2 và 3",
            of: { dataType: "number" },
          },
          adultPreyTarget: numeric("Arcade — số mồi cần săn sau trưởng thành"),
          targetDiscoveries: numeric("Arcade — số loài cần nhận biết"),
          minimumBalance: numeric("Arcade — cân bằng tối thiểu (0–100)"),
          species: array("Arcade — các loài trong sân chơi", {
            id: string("Species ID"),
            nameVi: string("Tên VI"),
            nameEn: string("Name EN"),
            scientificName: string("Tên khoa học"),
            role: {
              dataType: "string",
              name: "Vai trò",
              enumValues: {
                prey: "Con mồi",
                observe: "Quan sát",
                rival: "Đối thủ",
                hazard: "Mối nguy",
              },
            },
            spriteIndex: numeric("Chỉ số sprite (bắt đầu từ 0)"),
            minimumStage: {
              dataType: "number",
              name: "Giai đoạn tối thiểu để săn",
              enumValues: { 1: "1", 2: "2", 3: "3" },
            },
            energy: numeric("Năng lượng"),
            points: numeric("Điểm"),
            balanceImpact: numeric("Thay đổi cân bằng (có thể âm)"),
            factVi: string("Kiến thức VI"),
            factEn: string("Fact EN"),
            sourceUrl: { dataType: "string", name: "Nguồn HTTPS", url: true },
          }),
          flockSize: numeric("Sếu — số sếu trong đàn (2–20)"),
          minSurvivors: numeric("Sếu — số sếu tối thiểu khi về đích"),
          hearts: numeric("Rái cá — số mạng (1–9)"),
          stages: array("Các chặng (theo thứ tự chơi)", {
            id: string("Stage ID"),
            nameVi: string("Tên VI"),
            nameEn: string("Name EN"),
            seconds: numeric("Độ dài chặng (15–120 giây)"),
            cardId: string("Card ID hiện khi bắt đầu chặng (tuỳ chọn)"),
            scenery: {
              dataType: "string",
              name: "Sếu — cảnh vật",
              enumValues: {
                forest: "Rừng khộp, cây thốt nốt",
                floodplain: "Vùng ngập",
                river: "Sông Mekong",
                grassland: "Đồng cỏ, núi đá vôi",
              },
            },
            powerLines: numeric("Sếu — mật độ dây điện (0–1)"),
            poisonFields: numeric("Sếu — mật độ ruộng phun thuốc (0–1)"),
            dryWetlands: numeric("Sếu — mật độ đất khô nứt (0–1)"),
            sedgeFields: numeric("Sếu — mật độ đồng cỏ năng (0.1–1)"),
            season: {
              dataType: "string",
              name: "Rái cá — mùa",
              enumValues: { wet: "Mùa mưa", dry: "Mùa khô (nước thấp)" },
            },
            fishGoal: numeric("Rái cá — số cá cần bắt (1–30)"),
            traps: numeric("Rái cá — mật độ bẫy kẹp (0–1)"),
            poachers: numeric("Rái cá — mật độ ghe săn (0–1)"),
            smoke: numeric("Rái cá — mật độ khói cháy (0–1)"),
          }),
          cards: array("Thẻ kiến thức (1 câu ngắn, tối đa 200 ký tự)", {
            id: string("Card ID"),
            trigger: {
              dataType: "string",
              name: "Hiện khi (để trống nếu là thẻ của chặng)",
              enumValues: {
                intro: "Bắt đầu game",
                sedge: "Sếu — đáp xuống đồng cỏ năng",
                "power-line": "Sếu — va dây điện",
                poison: "Sếu — đáp xuống ruộng phun thuốc",
                "dry-wetland": "Sếu — đáp xuống đất khô",
                arrival: "Sếu — về đích",
                fish: "Rái cá — bắt cá đầu tiên",
                trap: "Rái cá — mắc bẫy",
                poacher: "Rái cá — bị đèn ghe săn rọi",
                fire: "Rái cá — ngạt khói cháy",
                camera: "Rái cá — đi qua bẫy ảnh",
                den: "Rái cá — về tới hang",
              },
            },
            titleVi: string("Tiêu đề VI"),
            titleEn: string("Title EN"),
            textVi: string("Nội dung VI (1 câu)"),
            textEn: string("Content EN (1 sentence)"),
            sourceUrl: { dataType: "string", name: "Nguồn HTTPS", url: true },
          }),
          takeaways: array("Hành động thực tế cho người chơi", {
            id: string("Takeaway ID"),
            textVi: string("Nội dung VI"),
            textEn: string("Content EN"),
          }),
          questions: array("Quiz questions", {
            questionVi: string("Câu hỏi VI"),
            questionEn: string("Question EN"),
            factRevealVi: string("Fact VI"),
            factRevealEn: string("Fact EN"),
            options: array("Options (2–4)", {
              textVi: string("Đáp án VI"),
              textEn: string("Answer EN"),
              correct: { dataType: "boolean", name: "Correct" },
            }),
          }),
          pairs: array("Matching pairs", {
            leftVi: string("Trái VI"),
            leftEn: string("Left EN"),
            rightVi: string("Phải VI"),
            rightEn: string("Right EN"),
          }),
        },
      },
    },
  },
} satisfies Property;
