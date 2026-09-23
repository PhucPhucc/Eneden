import type { Property } from "@firecms/core";

const string = (name: string): Property => ({ dataType: "string", name });
const numeric = (name: string): Property => ({ dataType: "number", name });
const pointProperties = { x: numeric("X"), y: numeric("Y") };
const rectProperties = {
  ...pointProperties,
  width: numeric("Width"),
  height: numeric("Height"),
};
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
    "Chưa có trường này: dùng miniGame cũ. Danh sách rỗng: không có game. ID phải ổn định; đổi ID tạo thành tích mới. Tọa độ theo kích thước bản đồ, không theo màn hình.",
  of: {
    dataType: "map",
    properties: {
      id: { ...string("Game ID"), validation: { required: true } },
      type: {
        dataType: "string",
        name: "Game type",
        enumValues: {
          "photo-safari": "Photo safari — tìm và chụp ảnh",
          "ecosystem-arcade": "Ecosystem arcade — cân bằng sinh thái",
          typing: "Typing game — gõ từ bảo vệ loài",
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
          "Photo safari dùng bản đồ/vùng/cá thể/fact. Ecosystem arcade dùng sân chơi, atlas, loài và mục tiêu. Quiz dùng questions. Matching dùng pairs. Thời gian tính bằng giây; tốc độ là đơn vị bản đồ/giây.",
        properties: {
          durationSeconds: numeric("Arcade — thời gian lượt chơi (1–300 giây)"),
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
          width: numeric("Map width"),
          height: numeric("Map height"),
          backgroundUrl: {
            dataType: "string",
            name: "Ảnh nền Cloudinary",
            url: true,
            storage: {
              storagePath: "eneden/games",
              acceptedFiles: ["image/*"],
            },
          },
          spriteUrl: {
            dataType: "string",
            name: "Sprite atlas Cloudinary (PNG alpha)",
            url: true,
            storage: {
              storagePath: "eneden/games",
              acceptedFiles: ["image/png"],
            },
          },
          frames: array(
            "4 khung atlas: đứng, đi, ăn, cảnh giác (pixel ảnh gốc)",
            rectProperties,
          ),
          birdWidth: numeric("Độ rộng cá thể trên bản đồ"),
          birdHeight: numeric("Độ dài cá thể trên bản đồ"),
          zones: array("Vùng sinh thái (hình chữ nhật)", {
            id: string("Zone ID"),
            nameVi: string("Tên VI"),
            nameEn: string("Name EN"),
            ...rectProperties,
          }),
          birds: array("Các cá thể cần chụp", {
            id: string("Bird ID"),
            zoneId: string("Zone ID"),
            factId: string("Fact ID"),
            path: array(
              "Đường đi (ít nhất 2 điểm trong vùng)",
              pointProperties,
            ),
          }),
          facts: array("Kiến thức sau khi chụp", {
            id: string("Fact ID"),
            textVi: string("Nội dung VI"),
            textEn: string("Content EN"),
            sourceUrl: { dataType: "string", name: "Nguồn HTTPS", url: true },
          }),
          minRatio: numeric("Tỷ lệ tối thiểu (0.20)"),
          maxRatio: numeric("Tỷ lệ tối đa (0.55)"),
          scareDelay: numeric("Thời gian trước khi sợ (0.6s)"),
          calmDelay: numeric("Thời gian bình tĩnh (3s)"),
          walkSpeed: numeric("Tốc độ đi"),
          fleeSpeed: numeric("Tốc độ né"),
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
          targetScore: numeric("Typing — điểm mục tiêu hoàn thành"),
          typingWords: array("Typing — danh sách từ vựng", {
            word: string("Từ (VI)"),
            wordEn: string("Word (EN)"),
            category: {
              dataType: "string",
              name: "Nhóm từ",
              enumValues: {
                habitat: "Môi trường (Habitat)",
                food: "Thức ăn (Food)",
                behavior: "Tập tính (Behavior)",
                threat: "Mối đe dọa (Threat)",
                misc: "Khác (Misc)",
              },
            },
            isValidForAnimal: {
              dataType: "boolean",
              name: "Đúng đặc điểm loài",
            },
            factVi: string("Kiến thức giải thích (VI)"),
            factEn: string("Fact explain (EN)"),
            sourceUrl: { dataType: "string", name: "Nguồn HTTPS", url: true },
          }),
        },
      },
    },
  },
} satisfies Property;
