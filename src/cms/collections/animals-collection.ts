import { buildCollection } from "@firecms/core";

import { parseGames, validateGameConfig } from "@/lib/animal-games";
import { validateQuickQuiz } from "@/lib/animal-journal";
import { validateAnimalResearch } from "@/lib/animal-research";

import { animalGamesProperty } from "./animal-games-property";

const infoRow = (name: string, description: string) => ({
  dataType: "array" as const,
  name,
  description,
  of: {
    dataType: "map" as const,
    properties: {
      labelVi: {
        dataType: "string" as const,
        name: "Nhãn (VI)",
        validation: { required: true },
      },
      labelEn: {
        dataType: "string" as const,
        name: "Label (EN)",
        validation: { required: true },
      },
      valueVi: {
        dataType: "string" as const,
        name: "Nội dung (VI)",
        validation: { required: true },
      },
      valueEn: {
        dataType: "string" as const,
        name: "Content (EN)",
        validation: { required: true },
      },
    },
  },
});

const taxon = (name: string) => ({
  dataType: "map" as const,
  name,
  properties: {
    scientific: { dataType: "string" as const, name: "Tên khoa học" },
    vi: { dataType: "string" as const, name: "Tên (VI)" },
    en: { dataType: "string" as const, name: "Name (EN)" },
  },
});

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
      validateQuickQuiz(values.quickQuiz);
      validateAnimalResearch(values);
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
    taglineVi: {
      dataType: "string",
      name: "Tagline (VI)",
      description:
        "Một câu giới thiệu vui, ngắn (ví dụ: 'Vũ công cao nhất đồng cỏ Tràm Chim').",
    },
    taglineEn: {
      dataType: "string",
      name: "Tagline (EN)",
    },
    redListStatus: {
      dataType: "string",
      name: "IUCN status (toàn cầu)",
      description:
        "Phân hạng IUCN toàn cầu mới nhất. Phân hạng Sách Đỏ Việt Nam nhập ở Protection → Sách Đỏ VN.",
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
      description:
        "Danh sách ngắn (dùng cho chatbot). Trang chi tiết ưu tiên Threat cards bên dưới nếu có.",
      of: { dataType: "string" },
    },
    threatCards: {
      dataType: "array",
      name: "Threat cards — mối nguy & hành động",
      description:
        "Mỗi thẻ: mối nguy (song ngữ) và một việc nhỏ người xem có thể làm để giúp.",
      of: {
        dataType: "map",
        properties: {
          kind: {
            dataType: "string",
            name: "Loại",
            enumValues: {
              "habitat-loss": "Mất môi trường sống",
              hunting: "Săn bắt",
              pollution: "Ô nhiễm",
              climate: "Biến đổi khí hậu",
              trade: "Buôn bán",
              other: "Khác",
            },
          },
          titleVi: {
            dataType: "string",
            name: "Tiêu đề (VI)",
            validation: { required: true },
          },
          titleEn: {
            dataType: "string",
            name: "Title (EN)",
            validation: { required: true },
          },
          descriptionVi: { dataType: "string", name: "Mô tả (VI)" },
          descriptionEn: { dataType: "string", name: "Description (EN)" },
          actionVi: { dataType: "string", name: "Bạn có thể làm gì (VI)" },
          actionEn: { dataType: "string", name: "What you can do (EN)" },
        },
      },
    },
    profile: {
      dataType: "map",
      name: "Profile — hồ sơ loài",
      description:
        "Tất cả đều tùy chọn. Ô nào trống sẽ không hiển thị trên trang chi tiết.",
      properties: {
        lengthCm: {
          dataType: "number",
          name: "Chiều dài / chiều cao (cm)",
          description: "Dùng cho phần so sánh kích thước",
          validation: { positive: true },
        },
        weightKg: {
          dataType: "number",
          name: "Cân nặng (kg)",
          validation: { positive: true },
        },
        lifespanYears: {
          dataType: "number",
          name: "Tuổi thọ (năm)",
          validation: { positive: true },
        },
        dietType: {
          dataType: "string",
          name: "Nhóm thức ăn",
          enumValues: {
            carnivore: "Ăn thịt",
            herbivore: "Ăn thực vật",
            omnivore: "Ăn tạp",
            piscivore: "Ăn cá",
            insectivore: "Ăn côn trùng",
          },
        },
        dietVi: { dataType: "string", name: "Món ăn chính (VI)" },
        dietEn: { dataType: "string", name: "Main food (EN)" },
        activity: {
          dataType: "string",
          name: "Giờ hoạt động",
          enumValues: {
            diurnal: "Ban ngày",
            nocturnal: "Ban đêm",
            crepuscular: "Lúc chạng vạng",
            cathemeral: "Cả ngày lẫn đêm",
          },
        },
        habitatVi: { dataType: "string", name: "Nơi ở (VI)" },
        habitatEn: { dataType: "string", name: "Habitat (EN)" },
      },
    },
    taxonomy: {
      dataType: "map",
      name: "Phân loại",
      properties: {
        class: taxon("Lớp"),
        order: taxon("Bộ"),
        family: taxon("Họ"),
      },
    },
    subspecies: {
      dataType: "map",
      name: "Phân loài tại Việt Nam",
      properties: {
        scientific: { dataType: "string", name: "Tên khoa học" },
        nameVi: { dataType: "string", name: "Tên (VI)" },
        nameEn: { dataType: "string", name: "Name (EN)" },
      },
    },
    identification: infoRow(
      "Đặc điểm nhận dạng",
      "Mỗi dòng: đặc điểm (ví dụ 'Mỏ') → mô tả.",
    ),
    dietDetails: infoRow("Chúng ăn gì?", "Mỗi dòng: nhóm thức ăn → chi tiết."),
    habitatDetails: infoRow(
      "Chúng sống ở đâu?",
      "Mỗi dòng: môi trường sống → mô tả.",
    ),
    reproduction: infoRow(
      "Chúng sinh sản như thế nào?",
      "Mỗi dòng: đặc điểm → thông tin.",
    ),
    worldDistribution: infoRow(
      "Phân bố trên thế giới",
      "Mỗi dòng: khu vực → quốc gia.",
    ),
    mekongDistribution: {
      dataType: "array",
      name: "Phân bố tại ĐBSCL",
      description:
        "Địa điểm cụ thể theo tỉnh (chỉ để hiển thị). Region slug phải trùng một document trong regions. Danh sách này KHÔNG tự cập nhật Region slugs: thêm tỉnh ở Region slugs và ở animalSlugs của region tương ứng.",
      of: {
        dataType: "map",
        properties: {
          regionSlug: { dataType: "string", name: "Region slug" },
          provinceVi: {
            dataType: "string",
            name: "Tỉnh (VI)",
            validation: { required: true },
          },
          provinceEn: {
            dataType: "string",
            name: "Province (EN)",
            validation: { required: true },
          },
          siteVi: {
            dataType: "string",
            name: "Khu vực (VI)",
            validation: { required: true },
          },
          siteEn: {
            dataType: "string",
            name: "Site (EN)",
            validation: { required: true },
          },
        },
      },
    },
    ecologicalRoles: infoRow(
      "Vai trò trong hệ sinh thái",
      "Mỗi dòng: vai trò → ý nghĩa.",
    ),
    protection: {
      dataType: "map",
      name: "Protection — tình trạng tại Việt Nam",
      properties: {
        iucnYear: {
          dataType: "number",
          name: "Năm đánh giá IUCN",
          validation: { positive: true },
        },
        vnRedBook: {
          dataType: "string",
          name: "Sách Đỏ VN",
          enumValues: redListStatus,
        },
        vnRedBookEdition: {
          dataType: "number",
          name: "Ấn bản Sách Đỏ (năm)",
          validation: { positive: true },
        },
        decreeGroup: {
          dataType: "string",
          name: "Nhóm theo NĐ 06/2019 & 84/2021",
          enumValues: { IB: "Nhóm IB", IIB: "Nhóm IIB" },
        },
        cites: {
          dataType: "string",
          name: "Phụ lục CITES",
          enumValues: { I: "Phụ lục I", II: "Phụ lục II", III: "Phụ lục III" },
        },
        noteVi: { dataType: "string", name: "Ghi chú (VI)" },
        noteEn: { dataType: "string", name: "Note (EN)" },
      },
    },
    sources: {
      dataType: "array",
      name: "Nguồn tham khảo",
      of: {
        dataType: "map",
        properties: {
          label: {
            dataType: "string",
            name: "Tên nguồn",
            validation: { required: true },
          },
          url: {
            dataType: "string",
            name: "URL (https)",
            url: true,
            validation: { required: true },
          },
        },
      },
    },
    imageCredits: {
      dataType: "array",
      name: "Credit ảnh",
      description:
        "Để trống Image URL nếu credit áp dụng cho cả bộ ảnh. Image URL phải trùng URL trong Hero image / Gallery.",
      of: {
        dataType: "map",
        properties: {
          imageUrl: { dataType: "string", name: "Image URL", url: true },
          author: {
            dataType: "string",
            name: "Tác giả",
            validation: { required: true },
          },
          sourceUrl: { dataType: "string", name: "Nguồn ảnh", url: true },
          license: { dataType: "string", name: "Giấy phép" },
        },
      },
    },
    quickQuiz: {
      dataType: "array",
      name: "Quick quiz — thử tài nhanh trên trang",
      description:
        "1–3 câu hỏi hiển thị ngay trên trang chi tiết. Để trống thì trang lấy câu hỏi từ game quiz.",
      of: {
        dataType: "map",
        name: "Question",
        properties: {
          questionVi: {
            dataType: "string",
            name: "Câu hỏi (VI)",
            validation: { required: true },
          },
          questionEn: {
            dataType: "string",
            name: "Question (EN)",
            validation: { required: true },
          },
          options: {
            dataType: "array",
            name: "Đáp án (2–4, đúng 1 đáp án đúng)",
            of: {
              dataType: "map",
              properties: {
                textVi: {
                  dataType: "string",
                  name: "Đáp án (VI)",
                  validation: { required: true },
                },
                textEn: {
                  dataType: "string",
                  name: "Option (EN)",
                  validation: { required: true },
                },
                correct: {
                  dataType: "boolean",
                  name: "Đáp án đúng?",
                  defaultValue: false,
                },
              },
            },
          },
          explanationVi: { dataType: "string", name: "Giải thích (VI)" },
          explanationEn: { dataType: "string", name: "Explanation (EN)" },
        },
      },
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
