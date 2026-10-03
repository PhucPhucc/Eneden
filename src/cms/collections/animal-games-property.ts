import type { Property } from "@firecms/core";

const string = (name: string): Property => ({ dataType: "string", name });
const numeric = (name: string): Property => ({ dataType: "number", name });
const pointProperties = {
  x: numeric("X trên bản đồ (0–100, trái → phải)"),
  y: numeric("Y trên bản đồ (0–100, trên → dưới)"),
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
    "Chưa có trường này: dùng miniGame cũ. Danh sách rỗng: không có game. ID phải ổn định; đổi ID tạo thành tích mới. Tọa độ bản đồ chiến lược dùng thang 0–100.",
  of: {
    dataType: "map",
    properties: {
      id: { ...string("Game ID"), validation: { required: true } },
      type: {
        dataType: "string",
        name: "Game type",
        enumValues: {
          "migration-journey": "Migration journey — hành trình di cư theo lượt",
          "forest-guardian": "Forest guardian — bảo vệ rừng theo mùa",
          "ecosystem-arcade": "Ecosystem arcade — cân bằng sinh thái",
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
          "Migration journey dùng điểm dừng, tuyến bay, mối nguy. Forest guardian dùng khu rừng, hành động, mùa. Cả hai dùng facts, questions (kiểm tra kiến thức) và takeaways. Ecosystem arcade dùng sân chơi, atlas, loài và mục tiêu. Quiz dùng questions. Matching dùng pairs.",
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
          startId: string("Di cư — ID điểm xuất phát"),
          goalId: string("Di cư — ID điểm đích"),
          flockSize: numeric("Di cư — số sếu ban đầu (2–50)"),
          minSurvivors: numeric("Di cư — số sếu tối thiểu khi về đích"),
          days: numeric("Di cư — số ngày của mùa (1–60)"),
          stops: array("Di cư — điểm dừng", {
            id: string("Stop ID"),
            nameVi: string("Tên VI"),
            nameEn: string("Name EN"),
            ...pointProperties,
            food: numeric("Thức ăn (0–3)"),
            water: numeric("Nước (0–3)"),
            threatIds: {
              dataType: "array",
              name: "ID các mối nguy tại điểm này",
              of: { dataType: "string" },
            },
            factId: string("Fact ID về nơi này"),
          }),
          routes: array("Di cư — tuyến bay (hai chiều)", {
            from: string("Từ stop ID"),
            to: string("Đến stop ID"),
            days: numeric("Số ngày bay (1–20)"),
          }),
          threats: array("Di cư — mối nguy", {
            id: string("Threat ID"),
            nameVi: string("Tên VI"),
            nameEn: string("Name EN"),
            risk: numeric("Xác suất xảy ra khi kiếm ăn (0–1)"),
            loss: numeric("Số sếu mất tối đa"),
            factId: string("Fact ID giải thích"),
          }),
          turns: numeric("Rừng — số mùa (2–20)"),
          actionPoints: numeric("Rừng — điểm hành động mỗi mùa (1–10)"),
          seasons: {
            dataType: "array",
            name: "Rừng — chu kỳ mùa, lặp lại theo thứ tự",
            of: {
              dataType: "string",
              enumValues: { dry: "Mùa khô", wet: "Mùa mưa" },
            },
          },
          targetOtters: numeric("Rừng — số rái cá tối thiểu khi kết thúc"),
          targetHabitat: numeric(
            "Rừng — sinh cảnh trung bình tối thiểu (0–100)",
          ),
          zones: array("Rừng — các khu", {
            id: string("Zone ID"),
            nameVi: string("Tên VI"),
            nameEn: string("Name EN"),
            ...pointProperties,
            habitat: numeric("Sinh cảnh ban đầu (0–100)"),
            fireRisk: numeric("Nguy cơ cháy ban đầu (0–100)"),
            pressure: numeric("Áp lực săn bắt ban đầu (0–100)"),
            snares: numeric("Số bẫy ban đầu (0–5)"),
            otters: numeric("Số rái cá ban đầu (0–20)"),
            factId: string("Fact ID về khu này"),
          }),
          actions: array("Rừng — hành động (mỗi loại đúng một lần)", {
            id: {
              dataType: "string",
              name: "Hành động",
              enumValues: {
                patrol: "Tuần tra gỡ bẫy",
                water: "Giữ nước chống cháy",
                outreach: "Vận động cộng đồng",
                camera: "Đặt bẫy ảnh",
                restore: "Trồng phục hồi",
              },
            },
            cost: numeric("Chi phí (điểm)"),
            factId: string("Fact ID giải thích"),
          }),
          facts: array("Kiến thức (có nguồn HTTPS)", {
            id: string("Fact ID"),
            textVi: string("Nội dung VI"),
            textEn: string("Content EN"),
            sourceUrl: { dataType: "string", name: "Nguồn HTTPS", url: true },
          }),
          takeaways: array("Hành động thực tế cho người chơi", {
            id: string("Takeaway ID"),
            textVi: string("Nội dung VI"),
            textEn: string("Content EN"),
          }),
          questions: array("Quiz questions / câu hỏi kiểm tra kiến thức", {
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
