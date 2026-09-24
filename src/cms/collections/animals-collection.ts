import { buildCollection } from "@firecms/core";

import { parseGames, validateGameConfig } from "@/lib/animal-games";

import { animalGamesProperty } from "./animal-games-property";

const redListStatus = {
  EX: "Extinct",
  EW: "Extinct in Wild",
  CR: "Critically Endangered",
  EN: "Endangered",
  VU: "Vulnerable",
  NT: "Near Threatened",
  LC: "Least Concern",
};

export const animalsCollection = buildCollection({
  id: "animals",
  path: "animals",
  name: "Animals",
  singularName: "Animal",
  group: "Content",
  description:
    "Wildlife catalog — bilingual animal entries. Media: paste Cloudinary URLs (không upload Firebase Storage).",
  textSearchEnabled: true,
  customId: true,
  callbacks: {
    onPreSave: ({ values }) => {
      if (values.games !== undefined && values.games !== null) {
        for (const game of parseGames(values.games)) validateGameConfig(game);
      }
      if (values.gameDrafts !== undefined && values.gameDrafts !== null) {
        for (const game of parseGames(values.gameDrafts))
          validateGameConfig(game);
      }
      return values;
    },
  },
  properties: {
    games: animalGamesProperty,
    gameDrafts: {
      ...animalGamesProperty,
      name: "Game drafts — chưa đưa vào ứng dụng",
      description:
        "Nội dung chờ phiên bản ứng dụng hỗ trợ. Bật enabled ở đây không phát hành; chỉ chuyển vào Games sau khi deploy module tương ứng.",
    },
    slug: {
      dataType: "string",
      name: "Slug",
      description: "Dùng cùng giá trị làm Document ID khi tạo mới",
      validation: { required: true },
    },
    nameVi: {
      dataType: "string",
      name: "Name (VI)",
      validation: { required: true },
    },
    nameEn: {
      dataType: "string",
      name: "Name (EN)",
      validation: { required: true },
    },
    scientificName: {
      dataType: "string",
      name: "Scientific name",
      validation: { required: true },
    },
    redListStatus: {
      dataType: "string",
      name: "IUCN status",
      enumValues: redListStatus,
      validation: { required: true },
    },
    heroImage: {
      dataType: "string",
      name: "Hero image",
      description:
        "Kéo thả hoặc chọn ảnh — tự động upload lên Cloudinary folder eneden/animals/{slug}",
      storage: {
        // storagePath dưới đây được dùng làm `folder` khi gọis lên Cloudinary
        storagePath: (context: { values: Record<string, unknown> }) =>
          `eneden/animals/${(context.values.slug as string) || "new"}`,
        acceptedFiles: ["image/*"],
        metadata: { contentType: "image/*" },
      },
      validation: { required: true },
    },
    model3dUrl: {
      dataType: "string",
      name: "3D model URL (.glb)",
      description: "Cloudinary raw URL",
      url: true,
    },
    soundscapeUrl: {
      dataType: "string",
      name: "Soundscape audio URL",
      description: "Cloudinary URL",
      url: true,
    },
    galleryImages: {
      dataType: "array",
      name: "Gallery images",
      description:
        "Kéo thả nhiều ảnh cùng lúc — mỗi ảnh tự upload lên Cloudinary",
      of: {
        dataType: "string",
        storage: {
          storagePath: (context: { values: Record<string, unknown> }) =>
            `eneden/animals/${(context.values.slug as string) || "new"}/gallery`,
          acceptedFiles: ["image/*"],
        },
      },
    },
    descriptionVi: {
      dataType: "string",
      name: "Description (VI)",
      markdown: true,
      validation: { required: true },
    },
    descriptionEn: {
      dataType: "string",
      name: "Description (EN)",
      markdown: true,
      validation: { required: true },
    },
    storyVi: {
      dataType: "string",
      name: "Story (VI)",
      markdown: true,
    },
    storyEn: {
      dataType: "string",
      name: "Story (EN)",
      markdown: true,
    },
    threats: {
      dataType: "array",
      name: "Threats",
      of: { dataType: "string" },
    },
    facts: {
      dataType: "array",
      name: "Facts",
      of: {
        dataType: "map",
        properties: {
          titleVi: { dataType: "string", name: "Title VI" },
          titleEn: { dataType: "string", name: "Title EN" },
          contentVi: { dataType: "string", name: "Content VI", markdown: true },
          contentEn: { dataType: "string", name: "Content EN", markdown: true },
        },
      },
    },
    regionSlugs: {
      dataType: "array",
      name: "Region slugs",
      of: { dataType: "string" },
    },
    greenEnergyScore: {
      dataType: "number",
      name: "Green energy score",
    },
    population: { dataType: "string", name: "Population" },
    conservationTrend: { dataType: "string", name: "Conservation trend" },
    miniGame: {
      dataType: "map",
      name: "Mini game config",
      properties: {
        type: {
          dataType: "string",
          name: "Game type",
          enumValues: {
            quiz: "Quiz (câu hỏi trắc nghiệm)",
            matching: "Matching (ghép đôi)",
            puzzle: "Puzzle (ghép mảnh)",
            sort: "Sort (sắp xếp thứ tự)",
          },
        },
        config: {
          dataType: "map",
          name: "Game config",
          description:
            "Quiz: điền vào 'questions'. Matching: điền vào 'pairs'. Chỉ điền phần tương ứng với type đã chọn ở trên.",
          properties: {
            // ── Quiz ──────────────────────────────────────────────────────────
            questions: {
              dataType: "array",
              name: "Quiz — danh sách câu hỏi",
              of: {
                dataType: "map",
                name: "Question",
                properties: {
                  questionVi: {
                    dataType: "string",
                    name: "Câu hỏi (Tiếng Việt)",
                    validation: { required: true },
                  },
                  questionEn: {
                    dataType: "string",
                    name: "Question (English)",
                    validation: { required: true },
                  },
                  factRevealVi: {
                    dataType: "string",
                    name: "Fact reveal sau khi trả lời (VI)",
                    description:
                      "Kiến thức thú vị hiển thị sau khi chọn đáp án",
                    markdown: true,
                  },
                  factRevealEn: {
                    dataType: "string",
                    name: "Fact reveal after answering (EN)",
                    markdown: true,
                  },
                  options: {
                    dataType: "array",
                    name: "Options — các đáp án (2–4 lựa chọn)",
                    of: {
                      dataType: "map",
                      name: "Option",
                      properties: {
                        textVi: {
                          dataType: "string",
                          name: "Đáp án (Tiếng Việt)",
                          validation: { required: true },
                        },
                        textEn: {
                          dataType: "string",
                          name: "Option text (English)",
                          validation: { required: true },
                        },
                        correct: {
                          dataType: "boolean",
                          name: "Đây là đáp án đúng?",
                          defaultValue: false,
                        },
                      },
                    },
                  },
                },
              },
            },
            // ── Matching ──────────────────────────────────────────────────────
            pairs: {
              dataType: "array",
              name: "Matching — danh sách cặp ghép đôi",
              of: {
                dataType: "map",
                name: "Pair",
                properties: {
                  leftVi: {
                    dataType: "string",
                    name: "Thẻ trái — đặc điểm (Tiếng Việt)",
                    description:
                      "Từ khóa ngắn gọn, ví dụ: 'Lông hồng trên cánh'",
                    validation: { required: true },
                  },
                  leftEn: {
                    dataType: "string",
                    name: "Left card — trait (English)",
                    validation: { required: true },
                  },
                  rightVi: {
                    dataType: "string",
                    name: "Thẻ phải — giải thích (Tiếng Việt)",
                    description: "Mô tả tương ứng với đặc điểm ở thẻ trái",
                    validation: { required: true },
                  },
                  rightEn: {
                    dataType: "string",
                    name: "Right card — description (English)",
                    validation: { required: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
});
