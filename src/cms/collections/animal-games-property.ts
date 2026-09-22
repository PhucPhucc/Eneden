import { buildProperty, type Property } from "@firecms/core";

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

export const animalGamesProperty = buildProperty({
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
          "Photo safari dùng bản đồ/vùng/Sếu/fact và ngưỡng. Quiz dùng questions. Matching dùng pairs. Các ngưỡng thời gian tính bằng giây; tốc độ là đơn vị bản đồ/giây.",
        properties: {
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
        },
      },
    },
  },
});
